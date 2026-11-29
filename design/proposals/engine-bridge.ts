/**
 * ENGINE BRIDGE for the design prototype (design round 5, PLAN.md decision 18).
 *
 * A thin adapter: every money figure the prototype shows is computed here by the
 * real packages/formula-engine, never re-implemented. Bundled by build-prototype.mjs
 * (esbuild, IIFE) and exposed as `globalThis.SwaftoEngine`.
 *
 * Rules kept here:
 *  - No clock. "Today" comes from the story (ADR-012); nothing reads new Date().
 *  - Any arithmetic on money goes through money.ts (add, subtract, sum).
 *  - liveEntries is applied ONCE, where DayInput.entries is assembled (cancel.ts).
 *  - Opening cash after the first day is the previous day's COUNTED cash, through
 *    nextOpeningCash (D6, DFD 4.7). The story stores only the first day's.
 *  - A correction of a closed day is the engine's buildCorrection (HT-11): a new
 *    entry dated on the open day; the closed day is never touched (D7).
 *
 * SAMPLE DATA ONLY flows through here. Not app code: nothing under apps/ or
 * packages/ imports this file.
 */
import {
  ADJUSTMENT_EFFECT,
  ADJUSTMENT_TYPES,
  add,
  addDays,
  buildCancel,
  buildCorrection,
  cashCheckHistory,
  compareIsoDate,
  computePrimary,
  dailyCashHealth,
  dayInputs,
  daysBetween,
  duesByAge,
  ENTRY_PARSERS,
  isUpiReceipt,
  liveEntries,
  monthAtAGlance,
  monthOf,
  nextOpeningCash,
  parseAdjustment,
  parseIsoDate,
  parseUpiConfirmation,
  profitAfterCashDifference,
  subtract,
  sum,
  toEpochDay,
  upiCheck,
} from '../../packages/formula-engine/src/index.ts';
import type {
  Adjustment,
  Book,
  DayInput,
  DayRecord,
  Entry,
  EntrySection,
  IsoDate,
  Mode,
  Paise,
  PrimaryOutputs,
  UpiConfirmation,
  Working,
} from '../../packages/formula-engine/src/index.ts';

/* ------------------------------------------------------------------ *
 * Story shape (typed inputs only; see seed-story.json)
 * ------------------------------------------------------------------ */

interface StoryEntry {
  id: string;
  section: EntrySection;
  mode: Mode;
  amount: Paise;
  party?: string;
  dueDate?: IsoDate;
  label?: string;
  time: string;
}
interface StoryDay {
  date: IsoDate;
  open?: boolean;
  entries: StoryEntry[];
  adjustments?: { id: string; type: string; amount: Paise; time: string }[];
  upiConfirmations?: { entryId: string; time: string }[];
  counts?: { amount: Paise; time: string }[];
  differenceReason?: string;
  closedAt?: string;
}
export interface Story {
  shop: string;
  today: IsoDate;
  /** The story's wall clock (HH:MM) when a session starts: the only time source the prototype shows (ADR-012; the phone clock is never read). */
  now?: string;
  firstOpeningCash: Paise;
  parties: { id: string; kind: 'customer' | 'supplier'; name: string }[];
  days: StoryDay[];
  correction?: { id: string; originalId: string; amount: Paise; time: string };
  refused?: (StoryEntry & { dayId: IsoDate })[];
  todayClose?: {
    upiConfirm?: string[];
    firstCount: { amount: Paise; time: string };
    adjustment?: { type: string; amount: Paise; time: string };
    reason?: string;
    closedAt?: string;
  };
}

export interface Count {
  readonly counted: Paise;
  readonly time: string;
  /** What the book said at that moment, if it was snapshotted when the count was saved (a live count). */
  readonly book?: Paise;
}

export interface Loaded {
  readonly book: Book;
  /** Every count typed per day, first one first (the first is the one used for the close). */
  readonly counts: Record<IsoDate, Count[]>;
  /** Server-refused entries: NOT in the book. `madeOn` is the day they belong to. */
  readonly refused: { entry: Entry; madeOn: IsoDate }[];
  readonly parties: Story['parties'];
  readonly today: IsoDate;
  readonly shop: string;
}

const at = (date: IsoDate, time: string): string => `${date}T${time}`;

/** Build an Entry through the engine's own parser for its section (refuses bad input). */
export function makeEntry(d: {
  id: string;
  dayId: IsoDate;
  section: EntrySection;
  mode: Mode;
  amount: Paise;
  partyId?: string;
  dueDate?: IsoDate;
  label?: string;
  createdAt: string;
}): Entry {
  return ENTRY_PARSERS[d.section]({
    id: d.id,
    dayId: d.dayId,
    amount: d.amount,
    mode: d.mode,
    createdAt: d.createdAt,
    ...(d.partyId ? { partyId: d.partyId } : {}),
    ...(d.dueDate ? { dueDate: d.dueDate } : {}),
    ...(d.label ? { label: d.label } : {}),
  });
}

const fromStory = (dayId: IsoDate, s: StoryEntry): Entry =>
  makeEntry({
    id: s.id,
    dayId,
    section: s.section,
    mode: s.mode,
    amount: s.amount,
    createdAt: at(dayId, s.time),
    ...(s.party ? { partyId: s.party } : {}),
    ...(s.dueDate ? { dueDate: s.dueDate } : {}),
    ...(s.label ? { label: s.label } : {}),
  });

/**
 * THE STORY BECOMES A BOOK. Day records are made oldest first, and each day's
 * opening cash is nextOpeningCash() of the day before (the counted close).
 * `opts.withoutCorrection` exists only so a check can prove the closed day is
 * byte-identical with and without the correction posted on today.
 */
export function loadStory(story: Story, opts: { withoutCorrection?: boolean } = {}): Loaded {
  const days = [...story.days].sort((a, b) => compareIsoDate(a.date, b.date));
  const entries: Entry[] = [];
  const adjustments: Adjustment[] = [];
  const confirmations: UpiConfirmation[] = [];
  const counts: Record<IsoDate, Count[]> = {};
  const records: DayRecord[] = [];

  for (let i = 0; i < days.length; i += 1) {
    const sd = days[i]!;
    parseIsoDate(sd.date);
    if (i > 0 && daysBetween(days[i - 1]!.date, sd.date) !== 1) {
      throw new Error(`story days must be consecutive: ${days[i - 1]!.date} then ${sd.date}`);
    }
    const dayEntries = sd.entries.map((s) => fromStory(sd.date, s));
    const dayAdj = (sd.adjustments ?? []).map((a) =>
      parseAdjustment({ id: a.id, dayId: sd.date, type: a.type, amount: a.amount, createdAt: at(sd.date, a.time) }),
    );
    const dayConf = (sd.upiConfirmations ?? []).map((c, k) =>
      parseUpiConfirmation({ id: `u-${c.entryId}-${k}`, dayId: sd.date, entryId: c.entryId, confirmedAt: at(sd.date, c.time) }),
    );
    entries.push(...dayEntries);
    adjustments.push(...dayAdj);
    confirmations.push(...dayConf);
    counts[sd.date] = (sd.counts ?? []).map((c) => ({ counted: c.amount, time: c.time }));

    // Opening: the story's first-day figure, then the previous day's counted close.
    let openingCash: Paise | null;
    if (i === 0) openingCash = story.firstOpeningCash;
    else {
      const prev = records[i - 1]!;
      openingCash = nextOpeningCash({
        day: prev,
        entries: [],
        priorCreditOutstanding: 0,
        priorSupplierOutstanding: 0,
      });
    }
    const first = counts[sd.date]![0];
    const closed = !sd.open && first !== undefined;
    records.push({
      date: sd.date,
      state: closed ? 'closed' : 'open',
      openingCash,
      countedCash: closed ? first!.counted : null,
      ...(closed && sd.differenceReason ? { differenceReason: sd.differenceReason } : {}),
      ...(closed && sd.closedAt ? { closedAt: at(sd.date, sd.closedAt) } : {}),
      skippedSections: [],
    });
  }

  // HT-11: the correction, built by the engine, dated on today (the open day).
  if (story.correction && !opts.withoutCorrection) {
    const c = story.correction;
    const original = entries.find((e) => e.id === c.originalId);
    if (!original) throw new Error(`correction points at ${c.originalId}, which is not in the story`);
    entries.push(
      buildCorrection({ original, id: c.id, dayId: story.today, createdAt: at(story.today, c.time), amount: c.amount }),
    );
  }

  const refused = (story.refused ?? []).map((r) => ({ entry: fromStory(r.dayId, r), madeOn: r.dayId }));

  return {
    book: { days: records, entries, adjustments, upiConfirmations: confirmations },
    counts,
    refused,
    parties: story.parties,
    today: story.today,
    shop: story.shop,
  };
}

/* ------------------------------------------------------------------ *
 * Day inputs: liveEntries once, P7/P8 prior chained from the day before
 * ------------------------------------------------------------------ */

/**
 * One DayInput per day, oldest first. Cancelled pairs are dropped (liveEntries)
 * before anything is derived. dayInputs() leaves prior outstanding at 0; here it
 * is carried from the previous day's P7 and P8 so credit owed is the running
 * figure. Opening cash is taken from the day record as built (carry-forward).
 */
export function inputs(book: Book): DayInput[] {
  const live: Book = { ...book, entries: liveEntries(book.entries) };
  const out: DayInput[] = [];
  let priorCredit: Paise = 0;
  let priorSupplier: Paise = 0;
  for (const i of dayInputs(live)) {
    const input: DayInput = { ...i, priorCreditOutstanding: priorCredit, priorSupplierOutstanding: priorSupplier };
    const p = computePrimary(input);
    priorCredit = p.p7CreditOutstanding.value;
    priorSupplier = p.p8SupplierOutstanding.value;
    out.push(input);
  }
  return out;
}

export function inputOf(book: Book, date: IsoDate): DayInput | null {
  return inputs(book).find((i) => i.day.date === date) ?? null;
}

const line = (w: Working, key: string): Paise => sum(w.lines.filter((l) => l.key === key).map((l) => l.amount));
const linesExcept = (w: Working, key: string): Paise => sum(w.lines.filter((l) => l.key !== key).map((l) => l.amount));
/**
 * Round 7 item 4 (N28): the parts of "money out" (P2 without the withdrawal), read off P2's own working lines.
 * Cash only, as P2 defines it (D2): cash purchases, cash expenses, cash supplier payments. `other` is whatever else P2 holds
 * (a refund handed over in cash), so purchases + expenses + supplierPayments + other always equals moneyOut.
 */
export interface MoneyOutParts {
  readonly purchases: Paise;
  readonly expenses: Paise;
  readonly supplierPayments: Paise;
  readonly other: Paise;
}
const moneyOutParts = (w: Working): MoneyOutParts => {
  const purchases = line(w, 'working.cash_purchase');
  const expenses = line(w, 'working.cash_expenses');
  const supplierPayments = line(w, 'working.cash_party_payment');
  const other = subtract(linesExcept(w, 'working.withdrawal_cash'), sum([purchases, expenses, supplierPayments]));
  return { purchases, expenses, supplierPayments, other };
};
const sumParts = (xs: readonly MoneyOutParts[]): MoneyOutParts => ({
  purchases: sum(xs.map((x) => x.purchases)),
  expenses: sum(xs.map((x) => x.expenses)),
  supplierPayments: sum(xs.map((x) => x.supplierPayments)),
  other: sum(xs.map((x) => x.other)),
});
const signedLines = (w: Working, prefix: string): Paise =>
  w.lines
    .filter((l) => l.key.startsWith(prefix))
    .reduce((acc: Paise, l) => (l.sign === '+' ? add(acc, l.amount) : subtract(acc, l.amount)), 0);

/* ------------------------------------------------------------------ *
 * Round 6 item 2 (G7, N19): THE PROFIT BRIDGE
 * Lines the shopkeeper can add up on screen, each read off the engine's own working
 * lines (primary.ts estimatedProfit and profitAfterCashDifference), never recomputed:
 *   sales - purchases - expenses (+/-) profit-moving adjustments (+/-) cash left unexplained
 *   = the profit shown (profitShown). Money you took sits BESIDE it, outside the sum (D3).
 * bridgeTotal() re-adds the lines through money.ts and assertBridge() throws if they do not
 * reach the shown profit exactly, so a component the engine adds later cannot go missing.
 * ------------------------------------------------------------------ */
export interface ProfitBridge {
  readonly sales: Paise;
  /** Taken off (shown with a minus). */
  readonly purchases: Paise;
  /** Taken off (shown with a minus). */
  readonly expenses: Paise;
  /** Signed: the profit-moving adjustment lines of estimatedProfit. */
  readonly adjustments: Paise;
  /** Signed: profitAfterCashDifference's cash_short (-) / cash_excess (+) line; 0 when uncounted. */
  readonly unexplained: Paise;
  /** = profitAfterCashDifference for a counted day, else estimatedProfit (profitShown). */
  readonly profit: Paise;
  /** D3: money you took. NOT a term of the sum. */
  readonly took: Paise;
  /** Does the engine have such a component (even at zero)? A line may be hidden only when it is zero AND this is false. */
  readonly hasAdjustments: boolean;
  readonly hasUnexplained: boolean;
}

export function bridgeTotal(b: ProfitBridge): Paise {
  return add(add(subtract(subtract(b.sales, b.purchases), b.expenses), b.adjustments), b.unexplained);
}

function assertBridge(b: ProfitBridge, where: string): ProfitBridge {
  const t = bridgeTotal(b);
  if (t !== b.profit) throw new Error(`profit bridge for ${where} does not add up: lines ${t}, profit ${b.profit}`);
  return b;
}

/** One day's bridge from the engine's working lines. `input` is the input as checked (an open day's count applied). */
function dayBridge(input: DayInput): ProfitBridge {
  const p = computePrimary(input);
  const ep = p.estimatedProfit.working;
  const pacd = profitAfterCashDifference(input);
  return assertBridge(
    {
      sales: line(ep, 'working.net_sales'),
      purchases: line(ep, 'working.purchase_all_modes'),
      expenses: line(ep, 'working.expenses_all_modes'),
      adjustments: signedLines(ep, 'adjustment.'),
      unexplained: pacd ? signedLines(pacd.working, 'working.cash_') : 0,
      profit: pacd ? pacd.value : p.estimatedProfit.value,
      took: line(p.p2TotalCashPaid.working, 'working.withdrawal_cash'),
      hasAdjustments: ep.lines.some((l) => l.key.startsWith('adjustment.')),
      hasUnexplained: pacd !== null,
    },
    input.day.date,
  );
}

/** A period's bridge: every line is the sum (money.sum) of that line over the period's counted days. */
function sumBridges(bs: readonly ProfitBridge[], where: string): ProfitBridge {
  return assertBridge(
    {
      sales: sum(bs.map((b) => b.sales)),
      purchases: sum(bs.map((b) => b.purchases)),
      expenses: sum(bs.map((b) => b.expenses)),
      adjustments: sum(bs.map((b) => b.adjustments)),
      unexplained: sum(bs.map((b) => b.unexplained)),
      profit: sum(bs.map((b) => b.profit)),
      took: sum(bs.map((b) => b.took)),
      hasAdjustments: bs.some((b) => b.hasAdjustments),
      hasUnexplained: bs.some((b) => b.hasUnexplained),
    },
    where,
  );
}

/** The input as it stood at a wall-clock moment of its own day: entries and adjustments created by then. */
function inputAsOf(input: DayInput, moment: string): DayInput {
  return {
    ...input,
    entries: input.entries.filter((e) => e.createdAt <= moment),
    adjustments: (input.adjustments ?? []).filter((a) => a.createdAt <= moment),
  };
}

export interface DayFigures {
  readonly date: IsoDate;
  readonly state: DayRecord['state'];
  readonly opening: Paise | null;
  /** P1 cash in. */
  readonly cashIn: Paise;
  /** P2 without the withdrawal line: cash purchases, cash expenses, cash supplier payments. */
  readonly moneyOut: Paise;
  /** Round 7 item 4 (N28): moneyOut split into its P2 working lines (cash purchases, cash expenses, cash supplier payments). */
  readonly moneyOutParts: MoneyOutParts;
  /** D3: money you took (cash withdrawal line of P2). Outside profit. */
  readonly took: Paise;
  /** P3, every entry and adjustment of the day. */
  readonly expected: Paise;
  /** P3 at the moment of the first count (what "by your book" said then). Null until counted. */
  readonly bookAtCount: Paise | null;
  readonly sales: Paise;
  readonly cashSales: Paise;
  readonly upiSales: Paise;
  readonly udharSales: Paise;
  readonly purchases: Paise;
  readonly expenses: Paise;
  /** The engine's estimatedProfit (primary.ts), before any cash difference. */
  readonly profit: Paise;
  /**
   * The profit the screens show (CTO 2026-11-21, N7, PLAN.md decision 19): the engine's profitAfterCashDifference
   * when the day has a count (closed, or an open day checked against its count), else estimatedProfit (it returns
   * null for an uncounted day). Explaining a difference with an adjustment changes the reason, never this figure.
   */
  readonly profitShown: Paise;
  /** Decision 2 adjustments: what they move in profit and in expected cash (signed). */
  readonly adjustmentProfit: Paise;
  readonly adjustmentCash: Paise;
  /** P7 / P8 at the end of the day (running). */
  readonly owed: Paise;
  readonly supplierOwed: Paise;
  readonly collected: Paise;
  readonly supplierPaid: Paise;
  readonly counted: Paise | null;
  /** OP1: counted - P3 (after adjustments). The figure left unexplained. */
  readonly difference: Paise | null;
  /** counted - bookAtCount: the "Short by / Over by" the shopkeeper saw at the count. */
  readonly countDifference: Paise | null;
  readonly status: string;
  readonly reason?: string;
  readonly profitAfterCashDifference: Paise | null;
  readonly upi: { recorded: Paise; confirmed: Paise; unconfirmed: Paise; status: string; receipts: number; confirmedCount: number };
  /** Round 6 item 2: the profit bridge (lines that add up to profitShown; took beside it). */
  readonly bridge: ProfitBridge;
  /** Entries posted on this day that correct a closed day (HT-11). */
  readonly correctionsPosted: { id: string; correctsDayId: IsoDate; refersToEntryId?: string }[];
}

/** Every figure the prototype shows for one day, from the engine. */
export function dayFigures(book: Book, date: IsoDate, countsOfDay: readonly Count[] = []): DayFigures {
  const input = inputOf(book, date);
  if (!input) throw new Error(`no day ${date} in the book`);
  const p: PrimaryOutputs = computePrimary(input);
  const u = upiCheck(input);
  const first = countsOfDay[0];
  // A live count carries the book figure snapshotted at Save; a story count is re-derived at its own wall-clock time.
  const bookAtCount = first
    ? first.book ?? computePrimary(inputAsOf(input, `${date}T${first.time}`)).p3ExpectedCashBalance.value
    : null;
  const counted = input.day.countedCash ?? (first ? first.counted : null);
  // An open day that has been counted is checked as if that count were its close (OP1 and the profit after it).
  const checked: DayInput =
    input.day.countedCash === null && counted !== null ? { ...input, day: { ...input.day, countedCash: counted } } : input;
  const h = dailyCashHealth(checked);
  const pacd = profitAfterCashDifference(checked);
  return {
    date,
    state: input.day.state,
    opening: input.day.openingCash,
    cashIn: p.p1TotalCashReceived.value,
    moneyOut: linesExcept(p.p2TotalCashPaid.working, 'working.withdrawal_cash'),
    moneyOutParts: moneyOutParts(p.p2TotalCashPaid.working),
    took: line(p.p2TotalCashPaid.working, 'working.withdrawal_cash'),
    expected: p.p3ExpectedCashBalance.value,
    bookAtCount,
    sales: p.p4NetSales.value,
    cashSales: line(p.p4NetSales.working, 'working.cash_sales'),
    upiSales: line(p.p4NetSales.working, 'working.upi_sales'),
    udharSales: line(p.p4NetSales.working, 'working.udhar_sales'),
    purchases: p.p5NetPurchase.value,
    expenses: p.p6TotalExpenses.value,
    profit: p.estimatedProfit.value,
    profitShown: pacd ? pacd.value : p.estimatedProfit.value,
    adjustmentProfit: signedLines(p.estimatedProfit.working, 'adjustment.'),
    adjustmentCash: signedLines(p.p3ExpectedCashBalance.working, 'adjustment.'),
    owed: p.p7CreditOutstanding.value,
    supplierOwed: p.p8SupplierOutstanding.value,
    collected: line(p.p7CreditOutstanding.working, 'working.udhar_collection_all_modes'),
    supplierPaid: line(p.p8SupplierOutstanding.working, 'working.party_payment_all_modes'),
    counted,
    difference: h.difference,
    countDifference: counted !== null && bookAtCount !== null ? subtract(counted, bookAtCount) : null,
    status: h.status,
    ...(h.reason === undefined ? {} : { reason: h.reason }),
    profitAfterCashDifference: pacd ? pacd.value : null,
    upi: {
      recorded: u.expectedReceived,
      confirmed: u.confirmedReceived,
      unconfirmed: subtract(u.expectedReceived, u.confirmedReceived),
      status: u.status,
      receipts: u.receiptCount,
      confirmedCount: u.confirmedCount,
    },
    bridge: dayBridge(checked),
    correctionsPosted: input.entries
      .filter((e) => e.correctsDayId !== undefined)
      .map((e) => ({ id: e.id, correctsDayId: e.correctsDayId!, ...(e.refersToEntryId ? { refersToEntryId: e.refersToEntryId } : {}) })),
  };
}

/** P3 for a day if it were checked right now: what a live count snapshots as "by your book". */
export function expectedNow(book: Book, date: IsoDate): Paise {
  const input = inputOf(book, date);
  if (!input) throw new Error(`no day ${date} in the book`);
  return computePrimary(input).p3ExpectedCashBalance.value;
}

/* Round 6 item 3 (N9): the day figure an entry's section feeds, by section. */
const SECTION_FIGURE: Partial<Record<EntrySection, keyof DayFigures>> = {
  cash_sales: 'cashSales',
  upi_sales: 'upiSales',
  udhar_sales: 'udharSales',
  purchase: 'purchases',
  expense: 'expenses',
  udhar_collection: 'collected',
  party_payment: 'supplierPaid',
  withdrawal: 'took',
};

export interface CorrectionPreview {
  readonly originalId: string;
  readonly originalDay: IsoDate;
  /** The day the correction is posted on (a later day: buildCorrection refuses the same day). */
  readonly postDay: IsoDate;
  /** True when postDay has no day record yet and the preview opened it (O-10, as the prototype's openNextDay does). */
  readonly opensPostDay: boolean;
  readonly field: string;
  readonly added: Paise;
  /** The entry with its live corrections, before and after this one. */
  readonly entry: { readonly before: Paise; readonly after: Paise };
  /** dayFigures(postDay)[field] without and with the correction. */
  readonly day: { readonly before: Paise; readonly after: Paise };
  /** P3 of postDay (expectedNow) without and with the correction. */
  readonly cash: { readonly before: Paise; readonly after: Paise };
  /** D7: the corrected day's figures are byte-identical with and without the correction. */
  readonly originalDayUnchanged: boolean;
  /** The typed amount equals the entry's own amount (a full amount typed instead of what was missed). */
  readonly sameAsOriginal: boolean;
}

/**
 * Round 6 item 3 (N9): what a pending correction would do, read off the engine by loading the book WITHOUT and WITH it.
 * Nothing is written. The correction is built by the engine's buildCorrection (additive only, same section and mode).
 * If postDay has no record, it is added as an open day with the engine's opening for it (nextOpeningCash of the day
 * before), exactly as the prototype opens the next business day (O-10).
 */
export function correctionPreview(book: Book, originalId: string, amount: Paise, postDay: IsoDate): CorrectionPreview {
  const original = book.entries.find((e) => e.id === originalId);
  if (!original) throw new Error(`no entry ${originalId} in the book`);
  const field = SECTION_FIGURE[original.section];
  if (!field) throw new Error(`section ${original.section} has no day figure`);
  const has = book.days.some((d) => d.date === postDay);
  const prev = addDays(postDay, -1);
  const opening = has ? null : openingAfter(book, prev);
  const book0: Book = has
    ? book
    : { ...book, days: [...book.days, { date: postDay, state: 'open', openingCash: opening, countedCash: null, skippedSections: [] } as unknown as DayRecord] };
  const c = buildCorrection({ original, id: 'c-preview', dayId: postDay, createdAt: `${postDay}T00:00`, amount });
  const book1: Book = { ...book0, entries: [...book0.entries, c] };
  const live0 = liveEntries(book0.entries);
  const live1 = liveEntries(book1.entries);
  const entryTotal = (live: readonly Entry[]) => sum(live.filter((e) => e.id === original.id || e.refersToEntryId === original.id).map((e) => e.amount));
  const f0 = dayFigures(book0, postDay);
  const f1 = dayFigures(book1, postDay);
  return {
    originalId: original.id,
    originalDay: original.dayId,
    postDay,
    opensPostDay: !has,
    field,
    added: c.amount,
    entry: { before: entryTotal(live0), after: entryTotal(live1) },
    day: { before: f0[field] as Paise, after: f1[field] as Paise },
    cash: { before: expectedNow(book0, postDay), after: expectedNow(book1, postDay) },
    originalDayUnchanged: JSON.stringify(dayFigures(book0, original.dayId)) === JSON.stringify(dayFigures(book1, original.dayId)),
    sameAsOriginal: c.amount === original.amount,
  };
}

/** Totals per close-checklist step, from the engine's working lines (never summed by hand). */
export function stepTotals(book: Book, date: IsoDate): Record<string, Paise> {
  const input = inputOf(book, date);
  if (!input) throw new Error(`no day ${date} in the book`);
  const p = computePrimary(input);
  return {
    cashsale: line(p.p4NetSales.working, 'working.cash_sales'),
    upisale: line(p.p4NetSales.working, 'working.upi_sales'),
    udharsale: line(p.p4NetSales.working, 'working.udhar_sales'),
    // Round 6 (G7): the Purchases step of the close list, every mode (cash, UPI, on credit), as P5 counts it.
    purchase: p.p5NetPurchase.value,
    out: add(p.p6TotalExpenses.value, line(p.p8SupplierOutstanding.working, 'working.party_payment_all_modes')),
    collected: line(p.p7CreditOutstanding.working, 'working.udhar_collection_all_modes'),
    took: line(p.p2TotalCashPaid.working, 'working.withdrawal_cash'),
  };
}

/* ------------------------------------------------------------------ *
 * Periods: per-day engine results, summed with money.sum
 * ------------------------------------------------------------------ */

export interface PeriodTotals {
  readonly from: IsoDate;
  readonly to: IsoDate;
  readonly days: IsoDate[];
  readonly sales: Paise;
  readonly purchases: Paise;
  readonly expenses: Paise;
  /** Sum of the engine's estimatedProfit per day (agrees with monthAtAGlance). */
  readonly profit: Paise;
  /** Sum of each day's shown profit (profitAfterCashDifference for a counted day, else estimatedProfit), money.sum. */
  readonly profitShown: Paise;
  readonly took: Paise;
  readonly moneyOut: Paise;
  /** Round 7 item 4: each part summed over the period's days (money.sum). */
  readonly moneyOutParts: MoneyOutParts;
  readonly cashSales: Paise;
  readonly upiSales: Paise;
  readonly udharSales: Paise;
  /** Round 6 item 2: each bridge line summed over the period's counted days (money.sum). bridge.profit === profitShown. */
  readonly bridge: ProfitBridge;
}

export function periodTotals(book: Book, from: IsoDate, to: IsoDate, closedOnly = true): PeriodTotals {
  const ins = inputs(book).filter(
    (i) =>
      compareIsoDate(i.day.date, from) >= 0 &&
      compareIsoDate(i.day.date, to) <= 0 &&
      (!closedOnly || i.day.state === 'closed'),
  );
  const ps = ins.map(computePrimary);
  return {
    from,
    to,
    days: ins.map((i) => i.day.date),
    sales: sum(ps.map((p) => p.p4NetSales.value)),
    purchases: sum(ps.map((p) => p.p5NetPurchase.value)),
    expenses: sum(ps.map((p) => p.p6TotalExpenses.value)),
    profit: sum(ps.map((p) => p.estimatedProfit.value)),
    profitShown: sum(
      ins.map((i, k) => {
        const pacd = profitAfterCashDifference(i);
        return pacd ? pacd.value : ps[k]!.estimatedProfit.value;
      }),
    ),
    took: sum(ps.map((p) => line(p.p2TotalCashPaid.working, 'working.withdrawal_cash'))),
    moneyOut: sum(ps.map((p) => linesExcept(p.p2TotalCashPaid.working, 'working.withdrawal_cash'))),
    moneyOutParts: sumParts(ps.map((p) => moneyOutParts(p.p2TotalCashPaid.working))),
    cashSales: sum(ps.map((p) => line(p.p4NetSales.working, 'working.cash_sales'))),
    upiSales: sum(ps.map((p) => line(p.p4NetSales.working, 'working.upi_sales'))),
    udharSales: sum(ps.map((p) => line(p.p4NetSales.working, 'working.udhar_sales'))),
    bridge: sumBridges(ins.map(dayBridge), `${from}..${to}`),
  };
}

/** The engine's own month view, over the live entries (and optionally closed days only). */
export function month(book: Book, monthKey: string, closedOnly = false) {
  const live: Book = {
    ...book,
    entries: liveEntries(book.entries),
    days: closedOnly ? book.days.filter((d) => d.state === 'closed') : book.days,
  };
  return monthAtAGlance(live, monthKey);
}

/** Who owes me / whom I owe, by age (FIFO), as of `today`, over live entries up to today. */
export function dues(book: Book, kind: 'customer' | 'supplier', today: IsoDate) {
  const upTo = liveEntries(book.entries).filter((e) => compareIsoDate(e.dayId, today) <= 0);
  return duesByAge(upTo, kind, today);
}

/**
 * Round 7 item 2 (N11): what a supplier payment does to what is owed, read off the engine's own dues (duesByAge,
 * P8, FIFO). `owed` is what the shop owes that supplier before the payment, `settles` the part of the payment that
 * reduces it, `advance` only the excess. settles + advance === amount; advance is 0 unless the payment is above owed.
 */
export interface PaymentEffect {
  readonly partyId: string;
  readonly amount: Paise;
  readonly owed: Paise;
  readonly settles: Paise;
  readonly advance: Paise;
  readonly owedAfter: Paise;
}
const owedOf = (entries: readonly Entry[], partyId: string, day: IsoDate): Paise => {
  const d = duesByAge(entries, 'supplier', day);
  const p = d.parties.find((x) => x.partyId === partyId);
  return p ? p.amount : 0;
};
const effectOf = (before: readonly Entry[], withIt: readonly Entry[], partyId: string, amount: Paise, day: IsoDate): PaymentEffect => {
  const owed = owedOf(before, partyId, day);
  const owedAfter = owedOf(withIt, partyId, day);
  const settles = subtract(owed, owedAfter);
  return { partyId, amount, owed, settles, advance: subtract(amount, settles), owedAfter };
};
/** A payment about to be recorded (nothing is written): the supplier, the typed amount, the open day. */
export function supplierPaymentEffect(book: Book, partyId: string, amount: Paise, day: IsoDate): PaymentEffect {
  const before = liveEntries(book.entries).filter((e) => compareIsoDate(e.dayId, day) <= 0);
  const pending = makeEntry({ id: 'pending-pay', dayId: day, section: 'party_payment', mode: 'cash', amount, partyId, createdAt: `${day}T23:59` });
  return effectOf(before, liveEntries([...book.entries, pending]).filter((e) => compareIsoDate(e.dayId, day) <= 0), partyId, amount, day);
}
/** A payment already in the book: what it settled and what (if anything) it left as an advance, in book order. */
export function paymentEffectOf(book: Book, entryId: string): PaymentEffect | null {
  const i = book.entries.findIndex((e) => e.id === entryId);
  const e = book.entries[i];
  if (!e || e.section !== 'party_payment' || !e.partyId) return null;
  return effectOf(liveEntries(book.entries.slice(0, i)), liveEntries(book.entries.slice(0, i + 1)), e.partyId, e.amount, e.dayId);
}

export function cashChecks(book: Book, last = 366) {
  return cashCheckHistory({ ...book, entries: liveEntries(book.entries) }, last);
}

/** Tomorrow's opening cash from a closed day: its counted close (null if not closed). */
export function openingAfter(book: Book, date: IsoDate): Paise | null {
  const i = inputOf(book, date);
  return i ? nextOpeningCash(i) : null;
}

/** Corrections that point at a (closed) day, wherever they were posted. */
export function correctionsOf(book: Book, closedDate: IsoDate) {
  return book.entries
    .filter((e) => e.correctsDayId === closedDate)
    .map((e) => ({ id: e.id, postedOn: e.dayId, refersToEntryId: e.refersToEntryId }));
}

/* ------------------------------------------------------------------ *
 * Dates (dates.ts; no Date object)
 * ------------------------------------------------------------------ */

/** 0 = Sunday ... 6 = Saturday, from the civil-calendar epoch day (1970-01-01 was a Thursday). */
export function weekday(date: IsoDate): number {
  const z = toEpochDay(date);
  return (((z + 4) % 7) + 7) % 7;
}
export function dayOfMonth(date: IsoDate): number {
  return parseIsoDate(date).d;
}
export function monthIndex(date: IsoDate): number {
  return parseIsoDate(date).m - 1;
}
/** Every ISO date from `from` to `to`, inclusive. */
export function dateRange(from: IsoDate, to: IsoDate): IsoDate[] {
  const n = daysBetween(from, to);
  const out: IsoDate[] = [];
  for (let k = 0; k <= n; k += 1) out.push(addDays(from, k));
  return out;
}

const api = {
  // story and book
  loadStory,
  inputs,
  inputOf,
  makeEntry,
  dayFigures,
  expectedNow,
  stepTotals,
  periodTotals,
  bridgeTotal,
  month,
  dues,
  supplierPaymentEffect,
  paymentEffectOf,
  cashChecks,
  openingAfter,
  correctionsOf,
  correctionPreview,
  // engine rules used directly by the UI
  buildCancel,
  buildCorrection,
  liveEntries,
  parseAdjustment,
  parseUpiConfirmation,
  isUpiReceipt,
  ADJUSTMENT_EFFECT,
  ADJUSTMENT_TYPES,
  // money.ts (the only arithmetic the UI may do on money)
  add,
  subtract,
  sum,
  // dates.ts
  addDays,
  daysBetween,
  compareIsoDate,
  parseIsoDate,
  monthOf,
  weekday,
  dayOfMonth,
  monthIndex,
  dateRange,
};

export type SwaftoEngineApi = typeof api;
(globalThis as unknown as { SwaftoEngine: SwaftoEngineApi }).SwaftoEngine = api;
