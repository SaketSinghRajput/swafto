import { describe, it, expect } from 'vitest';
import { expectedCashBalance, subtract, type DayInput } from '@swafto/formula-engine';
import { canonicalInput } from '@swafto/fixtures';
import { cashOutcome, differenceTail } from './cashOutcome.ts';
import { strings } from '../i18n/strings.ts';

const s = strings('en');
const fake = (dayId: string, amount: number) =>
  ({ id: 'a1', dayId, type: 'counterfeit_note', amount, createdAt: dayId + 'T20:00:00.000Z' }) as const;

/** A day counted at exactly what its entries and adjustments say - the drawer closed "balanced" only because of the adjustment. */
function adjustedDay(amount: number): DayInput {
  const base = canonicalInput();
  const withAdj: DayInput = { ...base, adjustments: [fake(base.day.date, amount)] };
  const booked = expectedCashBalance(withAdj).value;
  return { ...withAdj, day: { ...withAdj.day, countedCash: booked } };
}

describe('HT-05 - cashOutcome', () => {
  it('a count closed on a typed adjustment is short by it, and names its type', () => {
    const input = adjustedDay(10000);
    const o = cashOutcome(input)!;
    expect(o.unexplained).toBe(0);
    expect(o.difference).toBe(subtract(0, 10000));
    expect(o.adjustmentKeys).toEqual(['adjustment.counterfeit_note']);
    expect(differenceTail(o, undefined, s)).toBe(' \u00b7 ' + s('adjustment.counterfeit_note'));
  });

  it('with no adjustment the difference is the old one, and zero is still zero', () => {
    const base = canonicalInput();
    const matched = { ...base, day: { ...base.day, countedCash: expectedCashBalance(base).value } };
    const o = cashOutcome(matched)!;
    expect(o.difference).toBe(0);
    expect(o.adjustmentKeys).toEqual([]);
    expect(differenceTail(o, undefined, s)).toBe('');
  });

  it('never counted is null', () => {
    const base = canonicalInput();
    expect(cashOutcome({ ...base, day: { ...base.day, countedCash: null } })).toBeNull();
  });
});
