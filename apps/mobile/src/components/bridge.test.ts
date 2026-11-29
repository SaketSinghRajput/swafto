/**
 * THE PROFIT BRIDGE (WP-S4, NAV-02/04/07): Sales, Purchases, Expenses,
 * Adjustment and Left unexplained, ending at "= Estimated profit", with the
 * owner's withdrawal beside it and outside it (D3).
 *
 * The test does not trust the bridge's own arithmetic. It reaches the same
 * figure a second way - the engine's `profitAfterCashDifference`, or
 * `estimatedProfit` on a day never counted - and requires the two to agree, and
 * it adds the rows itself to prove they reach the figure printed under them.
 */
import { describe, it, expect } from 'vitest';
import {
  add,
  addDays,
  estimatedProfit,
  expectedCashBalance,
  profitAfterCashDifference,
  subtract,
  sum,
  totalCashPaid,
  type DayInput,
  type Entry,
} from '@swafto/formula-engine';
import {
  adversarialInput,
  canonicalInput,
  closedAdversarialWithDifference,
  closedCanonical,
  CANONICAL_DATE,
} from '@swafto/fixtures';
import { profitBridge, periodRange, CUSTOM_MAX_DAYS } from './bridge.ts';

const engineProfit = (i: DayInput) => profitAfterCashDifference(i)?.value ?? estimatedProfit(i).value;

const rowsAddUp = (b: ReturnType<typeof profitBridge>) =>
  add(subtract(subtract(b.sales, b.purchases), b.expenses), add(b.adjustment, b.unexplained));

const withdrawal = (input: DayInput, amount: number): DayInput => ({
  ...input,
  entries: [
    ...input.entries,
    {
      id: 'w-extra',
      dayId: input.day.date,
      section: 'withdrawal',
      amount,
      mode: 'cash',
      source: 'manual',
      createdAt: input.day.date + 'T19:30:00.000Z',
    } as Entry,
  ],
});

describe('profitBridge - the period ends where the engine does', () => {
  const inputs = [closedCanonical(), closedAdversarialWithDifference(), canonicalInput()];

  it('Estimated profit is the sum of the engine figure, day by day', () => {
    expect(profitBridge(inputs).profit).toBe(sum(inputs.map(engineProfit)));
  });

  it('the rows a shopkeeper reads add up to the figure under them', () => {
    const b = profitBridge(inputs);
    expect(rowsAddUp(b)).toBe(b.profit);
  });

  it('Left unexplained is counted minus book on a counted day, and nothing on a day never counted', () => {
    const short = closedAdversarialWithDifference(25000);
    expect(profitBridge([short]).unexplained).toBe(subtract(0, 25000));
    expect(profitBridge([closedCanonical()]).unexplained).toBe(0);
    const open = canonicalInput();
    expect(open.day.countedCash).toBeNull();
    expect(profitBridge([open]).unexplained).toBe(0);
  });

  it('D3: money he took is beside the profit, never in it', () => {
    const open = canonicalInput();
    const more = withdrawal(open, 50000);
    expect(profitBridge([more]).profit).toBe(profitBridge([open]).profit);
    expect(profitBridge([more]).took).toBe(add(profitBridge([open]).took, 50000));
  });

  it('Money out is the engine cash paid, less the withdrawal, over the period', () => {
    const b = profitBridge(inputs);
    const cashOut = sum(inputs.map((i) => totalCashPaid(i).value));
    const cashTook = sum(
      inputs.flatMap((i) => i.entries.filter((e) => e.section === 'withdrawal' && e.mode === 'cash').map((e) => e.amount)),
    );
    expect(cashTook).toBeGreaterThan(0);
    expect(add(b.moneyOut.total, cashTook)).toBe(cashOut);
    expect(sum(b.moneyOut.parts.map((p) => p.amount))).toBe(b.moneyOut.total);
  });

  it('counts only what it was given, and an empty period is all zero', () => {
    expect(profitBridge(inputs).days).toBe(3);
    const none = profitBridge([]);
    expect([none.days, none.sales, none.profit, none.took, none.moneyOut.total]).toEqual([0, 0, 0, 0, 0]);
  });

  it('the adversarial day bridges too - lakh-scale figures, a short drawer', () => {
    const one = [closedAdversarialWithDifference(), adversarialInput()];
    expect(profitBridge(one).profit).toBe(sum(one.map(engineProfit)));
    expect(expectedCashBalance(one[0]!).value).toBeGreaterThan(0);
  });
});

describe('periodRange - the dates each choice covers', () => {
  const today = '2026-11-21';

  it('This week is the seven days ending today', () => {
    expect(periodRange({ kind: 'week' }, today)).toEqual({ from: '2026-11-15', to: today });
  });

  it('This month runs from the first to today', () => {
    expect(periodRange({ kind: 'month' }, today)).toEqual({ from: '2026-11-01', to: today });
  });

  it('Day is the one day chosen, and today when none is', () => {
    expect(periodRange({ kind: 'day', day: '2026-11-14' }, today)).toEqual({ from: '2026-11-14', to: '2026-11-14' });
    expect(periodRange({ kind: 'day' }, today)).toEqual({ from: today, to: today });
  });

  it('Custom is put in order, and held to the stated maximum', () => {
    expect(periodRange({ kind: 'custom', from: '2026-11-10', to: '2026-11-01' }, today)).toEqual({
      from: '2026-11-01',
      to: '2026-11-10',
    });
    const long = periodRange({ kind: 'custom', from: '2024-01-01', to: today }, today);
    expect(long).toEqual({ from: addDays(today, 1 - CUSTOM_MAX_DAYS), to: today });
    expect(periodRange({ kind: 'custom' }, CANONICAL_DATE)).toEqual({ from: CANONICAL_DATE, to: CANONICAL_DATE });
  });
});
