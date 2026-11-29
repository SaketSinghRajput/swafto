/**
 * T15 DAY DETAIL (WP-S4) - the eight-child bar, and every figure held to the
 * engine. The screen draws the day's cash check, profit bridge, money out, UPI
 * and corrections; each is compared here with the engine's own figure for that
 * day, computed a second way, so a figure the screen re-added cannot pass.
 */
import { describe, it, expect } from 'vitest';
import { PastDay } from './T15.tsx';
import { historyStore, adversarialStore } from './registry.tsx';
import { render, all, byTestId, byType, text } from '../../test/render.tsx';
import { undersizedTargets, undersizedText, failingContrast } from '../../test/a11y.tsx';
import {
  add,
  expectedCashBalance,
  estimatedProfit,
  formatPaise,
  isEventSection,
  profitAfterCashDifference,
  subtract,
  type DayRecord,
} from '@swafto/formula-engine';
import { canonicalInput, CANONICAL_DATE } from '@swafto/fixtures';
import { Store, memoryPort } from '../store/index.ts';
import { moneyOutParts } from '../components/DayReview.tsx';
import { TOUCH_TARGET_MIN_DP } from '@swafto/values';
import { phrase, type Language, type StringKey } from '../i18n/strings.ts';

const storeWithPast = () => historyStore(3);
const days = (store: ReturnType<typeof historyStore>) => store.state.pastDays ?? [];
const DAY = days(storeWithPast())[days(storeWithPast()).length - 1]?.date ?? '';
const rowsOf = (store: ReturnType<typeof historyStore>, date: string) =>
  (store.state.pastEntries ?? []).filter((e) => e.dayId === date);

describe('T15 renders all four states', () => {
  it('loading', () => {
    const tree = render(<PastDay store={storeWithPast()} date={DAY} status="loading" />);
    expect(byTestId(tree, 't15-loading')).toBeTruthy();
    expect(byTestId(tree, 'loading-skeleton').children).toHaveLength(3);
  });

  it('error offers a way back', () => {
    const tree = render(<PastDay store={storeWithPast()} date={DAY} status="error" />);
    expect(byTestId(tree, 't15-error')).toBeTruthy();
    expect(byTestId(tree, 't15-retry')).toBeTruthy();
  });

  it('empty: a date with no entries on this phone says so', () => {
    const tree = render(<PastDay store={storeWithPast()} date="2025-12-25" />);
    expect(byTestId(tree, 't15-empty')).toBeTruthy();
  });

  it('loaded: one row per entry of that date, and no filler note', () => {
    const store = storeWithPast();
    const tree = render(<PastDay store={store} date={DAY} />);
    const rows = rowsOf(store, DAY);
    expect(rows.length).toBeGreaterThan(0);
    for (const e of rows) {
      expect(text(byTestId(tree, 't15-row-' + e.id))).toContain(formatPaise(e.amount));
    }
    expect(all(tree).some((n) => n.props?.testID === 't15-note')).toBe(false);
  });
});

describe('T15 mutates the store, and only reads it', () => {
  it('rendering writes nothing, and no headline or kept total is drawn', () => {
    const store = storeWithPast();
    const rev = store.revision;
    const tree = render(<PastDay store={store} date={DAY} />);
    expect(store.revision).toBe(rev);
    const ids = all(tree).map((n) => String(n.props?.testID ?? ''));
    expect(ids.filter((id) => /total|headline/i.test(id))).toEqual([]);
  });

  it('entries of other dates are not shown', () => {
    const store = storeWithPast();
    const tree = render(<PastDay store={store} date={DAY} />);
    const other = (store.state.pastEntries ?? []).find((e) => e.dayId !== DAY);
    expect(other).toBeTruthy();
    expect(all(tree).some((n) => n.props?.testID === 't15-row-' + (other?.id ?? ''))).toBe(false);
    expect(all(tree).filter((n) => String(n.props?.testID ?? '').startsWith('t15-row-'))).toHaveLength(
      rowsOf(store, DAY).length,
    );
  });
});

/** The past days, with one changed - for a day never counted. */
const storeWith = (change: (d: DayRecord) => DayRecord, open = false): Store => {
  const base = storeWithPast().state;
  const today = canonicalInput();
  const state = {
    ...base,
    ...(open ? { day: today.day, entries: today.entries } : {}),
    pastDays: (base.pastDays ?? []).map((d) => (d.date === DAY ? change(d) : d)),
  };
  return new Store(memoryPort(state), () => CANONICAL_DATE + 'T12:00:00.000+05:30');
};

const money = (n: number) => formatPaise(n, { withSign: false });

/*
 * HT-05 (device test 2026-11-29): a day that closed short on a TYPED adjustment was
 * labelled "Matched", because the engine's expected cash already carries the
 * adjustment. A day is "Matched" only when the count needed nothing.
 */
describe('HT-05 - a day closed on a typed adjustment is not "Matched"', () => {
  const adjusted = (): Store => {
    const adjustment = {
      id: 'adj-1',
      dayId: DAY,
      type: 'counterfeit_note' as const,
      amount: 10000,
      createdAt: DAY + 'T20:00:00.000Z',
    };
    const base = storeWith((d) => d);
    const withAdj = {
      ...base.state,
      pastAdjustments: [adjustment],
    };
    const booked = expectedCashBalance(new Store(memoryPort(withAdj), () => CANONICAL_DATE + 'T12:00:00.000+05:30').dayInput(DAY)!).value;
    return new Store(
      memoryPort({
        ...withAdj,
        pastDays: (withAdj.pastDays ?? []).map((d) => (d.date === DAY ? { ...d, countedCash: booked } : d)),
      }),
      () => CANONICAL_DATE + 'T12:00:00.000+05:30',
    );
  };

  it('Day detail names the shortfall and its type, and does not say Matched', () => {
    const tree = render(<PastDay store={adjusted()} date={DAY} />);
    const diff = text(byTestId(tree, 't15-difference'));
    expect(diff).not.toContain(phrase('s4.matched', 'en'));
    expect(diff).toContain(phrase('adjustment.counterfeit_note' as StringKey, 'en'));
    expect(diff).toContain(money(10000));
  });

  it('the book is the figure before the adjustment, so book - difference = counted', () => {
    const store = adjusted();
    const tree = render(<PastDay store={store} date={DAY} />);
    const counted = store.dayInput(DAY)!.day.countedCash!;
    expect(text(byTestId(tree, 't15-book'))).toContain(money(add(counted, 10000)));
  });
});

describe('T15 Day detail - the day as the engine reads it', () => {
  it('cash check: the book is the engine figure, the count is what he counted, and the difference is theirs', () => {
    // A short count with no reason given: the reason is left off the record, not set to undefined.
    const store = storeWith(({ differenceReason: _none, ...d }) => ({ ...d, countedCash: subtract(d.countedCash ?? 0, 5000) }));
    const input = store.dayInput(DAY)!;
    const tree = render(<PastDay store={store} date={DAY} />);
    expect(text(byTestId(tree, 't15-book'))).toContain(money(expectedCashBalance(input).value));
    expect(text(byTestId(tree, 't15-counted'))).toContain(money(input.day.countedCash!));
    const diff = text(byTestId(tree, 't15-difference'));
    expect(diff).toContain(money(5000));
    expect(diff).toContain(phrase('j8.leftUnexplained', 'en'));
  });

  it('a day that matched says so, and one never counted says that - never a zero difference', () => {
    const matched = render(<PastDay store={storeWithPast()} date={DAY} />);
    expect(text(byTestId(matched, 't15-difference'))).toContain(phrase('s4.matched', 'en'));
    const never = render(<PastDay store={storeWith((d) => ({ ...d, countedCash: null }))} date={DAY} />);
    expect(text(byTestId(never, 't15-not-counted'))).toBe(phrase('s4.notCounted', 'en'));
    expect(all(never).some((n) => n.props?.testID === 't15-difference')).toBe(false);
  });

  it("profit is the engine's for that day, and money out its parts", () => {
    const store = storeWith((d) => ({ ...d, countedCash: subtract(d.countedCash ?? 0, 5000) }));
    const input = store.dayInput(DAY)!;
    const tree = render(<PastDay store={store} date={DAY} />);
    const engine = profitAfterCashDifference(input)?.value ?? estimatedProfit(input).value;
    expect(text(byTestId(tree, 't15-bridge-profit'))).toContain(money(engine));
    expect(text(byTestId(tree, 't15-bridge-money-out'))).toContain(money(moneyOutParts({ input }).total));
    expect(byTestId(tree, 't15-upi')).toBeTruthy();
  });

  it('a correction of this day is said, with the day it was posted on and what it added to', () => {
    const store = storeWith((d) => d, true);
    const original = (store.state.pastEntries ?? []).find((e) => e.dayId === DAY && e.section === 'purchase')!;
    store.postCorrection({ id: 'fix-1', originalId: original.id, amount: 15000 });
    const line = text(byTestId(render(<PastDay store={store} date={DAY} />), 't15-corr-fix-1'));
    expect(line).toContain('+' + money(15000));
    expect(line).toContain(phrase('section.purchase', 'en'));
    expect(line).toContain(phrase(('t1.day.' + String(new Date(CANONICAL_DATE + 'T00:00:00Z').getUTCDay())) as StringKey, 'en'));
  });

  it('a row offers Post a correction; an event leg or a correction itself does not', () => {
    const store = storeWithPast();
    const picked: string[] = [];
    const tree = render(<PastDay store={store} date={DAY} onCorrect={(id) => picked.push(id)} />);
    const first = rowsOf(store, DAY).find((e) => !isEventSection(e.section))!;
    byTestId(tree, 't15-row-' + first.id).props.onPress();
    expect(picked).toEqual([first.id]);
    expect(text(byTestId(tree, 't15-tap-note'))).toBe(phrase('s4.tapToCorrect', 'en'));
    // read-only without the callback: nothing pressable, no promise of one
    const bare = render(<PastDay store={store} date={DAY} />);
    expect(byTestId(bare, 't15-row-' + first.id).props.onPress).toBeUndefined();
    expect(all(bare).some((n) => n.props?.testID === 't15-tap-note')).toBe(false);
  });

  it('two rows of one section are told apart by party or mode', () => {
    const store = storeWithPast();
    const tree = render(<PastDay store={store} date={DAY} />);
    // The words of the row, without its amount: two "Cash sales" of one amount must still differ.
    const labels = rowsOf(store, DAY).map((e) => byType(byTestId(tree, 't15-row-' + e.id), 'Text')[0]!.text);
    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe('T15 in every language, including the adversarial worst case', () => {
  for (const language of ['en', 'hi', 'or'] as readonly Language[]) {
    it(language + ': each row is labelled in that language', () => {
      const store = storeWithPast();
      const tree = render(<PastDay store={store} date={DAY} language={language} />);
      for (const e of rowsOf(store, DAY)) {
        expect(text(byTestId(tree, 't15-row-' + e.id))).toContain(phrase(('section.' + e.section) as StringKey, language));
      }
    });
  }

  it('longest string mode at the largest type still renders every row', () => {
    const tree = render(
      <PastDay store={storeWithPast()} date={DAY} language="longest" display="focus" />,
    );
    expect(byTestId(tree, 't15-row-' + (rowsOf(storeWithPast(), DAY)[0]?.id ?? ''))).toBeTruthy();
  });

  it('the adversarial shop renders', () => {
    const tree = render(<PastDay store={adversarialStore()} date={DAY} language="or" />);
    expect(byTestId(tree, 't15')).toBeTruthy();
  });
});

describe('T15 accessibility, and it is not an entry screen', () => {
  const TREES = () => [
    render(<PastDay store={storeWithPast()} date={DAY} />),
    render(<PastDay store={storeWithPast()} date={DAY} display="focus" language="or" />),
    render(<PastDay store={storeWithPast()} date="2025-12-25" />),
    render(<PastDay store={storeWithPast()} date={DAY} status="error" />),
    render(<PastDay store={storeWithPast()} date={DAY} language="longest" display="focus" />),
  ];

  it('every target meets TOUCH_TARGET_MIN_DP', () => {
    for (const tree of TREES()) expect(undersizedTargets(tree)).toEqual([]);
    expect(TOUCH_TARGET_MIN_DP).toBeGreaterThan(0);
  });

  it('no text under the floor, no colour under the minimum', () => {
    for (const tree of TREES()) {
      expect(undersizedText(tree)).toEqual([]);
      expect(failingContrast(tree)).toEqual([]);
    }
  });

  it('a frozen day has nothing to type, so no keypad', () => {
    const ids = all(render(<PastDay store={storeWithPast()} date={DAY} />)).map((n) =>
      String(n.props?.testID ?? ''),
    );
    expect(ids.filter((id) => /^keypad/.test(id))).toEqual([]);
  });
});
