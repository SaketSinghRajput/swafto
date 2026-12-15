/**
 * THE PROFIT BRIDGE AND THE REPORT PERIODS (WP-S4: NAV-02/04/05/06/07).
 *
 * WHY A BRIDGE AND NOT ONE FIGURE. "Estimated profit ₹6,550.00" alone is a
 * verdict he cannot check. The bridge is the same figure as the arithmetic he
 * would do on paper: sales, less purchases, less expenses, the typed
 * adjustments, and whatever the cash count left unexplained. The rows add up
 * to the figure under them - bridge.test.ts adds them itself.
 *
 * THE FIGURE IS THE ENGINE'S, DAY BY DAY. On a counted day it is
 * `profitAfterCashDifference` (a short drawer is the day's loss, HT-23); on a
 * day never counted it is `estimatedProfit`, with nothing unexplained - an
 * uncounted day has no difference, and a zero is not invented for it. A period
 * is the sum of its days, through money.ts only.
 *
 * MONEY HE TOOK IS BESIDE IT, NEVER IN IT (D3). Every withdrawal, cash or UPI.
 *
 * PURE AND CLOCK-FREE. "Today" is passed in; nothing here is kept.
 */
import {
  add,
  addDays,
  adjustmentLines,
  daysBetween,
  expectedCashBalance,
  netPurchase,
  netSales,
  subtract,
  sum,
  totalCashPaid,
  totalExpenses,
  type DayInput,
  type IsoDate,
  type Paise,
} from '@swafto/formula-engine';
import { moneyOutPartsOf, type MoneyOutPart } from './DayReview.tsx';

export interface ProfitBridge {
  /** How many days went into it. A count, never money. */
  readonly days: number;
  readonly sales: Paise;
  readonly purchases: Paise;
  readonly expenses: Paise;
  /** The typed adjustments that move profit, signed. */
  readonly adjustment: Paise;
  /** Counted minus book on the counted days, signed. Short is negative. */
  readonly unexplained: Paise;
  /** "= Estimated profit": the rows above, added. */
  readonly profit: Paise;
  /** Money you took: every withdrawal, any mode. Not in profit (D3). */
  readonly took: Paise;
  /** What was paid to suppliers, any mode. It settles a debt; it is not in profit. */
  readonly supplierPaid: Paise;
  /** Money out with its parts, as DayReview names them. */
  readonly moneyOut: { readonly parts: readonly MoneyOutPart[]; readonly total: Paise };
}

const signed = (l: { readonly sign: '+' | '-'; readonly amount: Paise }): Paise =>
  l.sign === '-' ? subtract(0, l.amount) : l.amount;

const sectionSum = (input: DayInput, section: string): Paise =>
  sum(input.entries.filter((e) => e.section === section).map((e) => e.amount));

/** The day's Left unexplained: counted minus the engine's book. A day never counted has none. */
const unexplainedOf = (input: DayInput): Paise =>
  input.day.countedCash === null ? 0 : subtract(input.day.countedCash, expectedCashBalance(input).value);

/** The bridge over the days given. The caller chooses the days; this only adds them. */
export function profitBridge(inputs: readonly DayInput[]): ProfitBridge {
  const total = (f: (i: DayInput) => Paise): Paise => sum(inputs.map(f));
  const sales = total((i) => netSales(i).value);
  const purchases = total((i) => netPurchase(i).value);
  const expenses = total((i) => totalExpenses(i).value);
  const adjustment = total((i) => sum(adjustmentLines(i, 'profit').map(signed)));
  const unexplained = total(unexplainedOf);
  const byKey = new Map<MoneyOutPart['key'], Paise>();
  for (const i of inputs) {
    for (const p of moneyOutPartsOf(totalCashPaid(i)).parts) byKey.set(p.key, add(byKey.get(p.key) ?? 0, p.amount));
  }
  const parts = [...byKey].map(([key, amount]) => ({ key, amount }));
  return {
    days: inputs.length,
    sales,
    purchases,
    expenses,
    adjustment,
    unexplained,
    profit: add(subtract(subtract(sales, purchases), expenses), add(adjustment, unexplained)),
    took: total((i) => sectionSum(i, 'withdrawal')),
    supplierPaid: total((i) => sectionSum(i, 'party_payment')),
    moneyOut: { parts, total: sum(parts.map((p) => p.amount)) },
  };
}

/* ------------------------------------------------------------------ *
 * The period picker: Day / This week / This month / Custom
 * ------------------------------------------------------------------ */

export type PeriodKind = 'day' | 'week' | 'month' | 'custom';

export interface PeriodChoice {
  readonly kind: PeriodKind;
  /** Day: the one day chosen. */
  readonly day?: IsoDate;
  /** Custom: the two ends, in either order. */
  readonly from?: IsoDate;
  readonly to?: IsoDate;
}

/** "Up to 366 days" - the prototype's stated maximum for Custom (pMax). */
export const CUSTOM_MAX_DAYS = 366;

/** The first and last date a choice covers, oldest first. Today is passed in (ADR-012). */
export function periodRange(choice: PeriodChoice, today: IsoDate): { readonly from: IsoDate; readonly to: IsoDate } {
  switch (choice.kind) {
    case 'day':
      return { from: choice.day ?? today, to: choice.day ?? today };
    case 'week':
      return { from: addDays(today, -6), to: today };
    case 'month':
      return { from: today.slice(0, 8) + '01', to: today };
    case 'custom': {
      const a = choice.from ?? today;
      const b = choice.to ?? a;
      const [from, to] = a <= b ? [a, b] : [b, a];
      return daysBetween(from, to) < CUSTOM_MAX_DAYS ? { from, to } : { from: addDays(to, 1 - CUSTOM_MAX_DAYS), to };
    }
  }
}
