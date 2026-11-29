/**
 * WHAT A COUNT SAID, AND WHAT EXPLAINED IT - derived from the day's entries, never stored.
 *
 * HT-05 (device test 2026-11-29): `expectedCashBalance` already carries the typed
 * cash adjustments (a fake note, chhutta), so a day that closed 100 short on a
 * typed "fake note" had a counted figure equal to its expected one, and every
 * summary said "Matched". The count did not match the book: a typed adjustment
 * closed the gap. The prototype draws it that way (J8-14, J8-16): Book is the
 * figure BEFORE adjustments, the line reads "Short by X - Fake note received",
 * and "Matched" is for a count that needed nothing.
 *
 * Decision 2 is why the type is named: a free-form adjustment could absorb any
 * gap, so the type is what keeps "Matched" meaning something.
 */
import {
  add,
  adjustmentLines,
  expectedCashBalance,
  subtract,
  type DayInput,
  type Paise,
} from '@swafto/formula-engine';
import type { StringKey, Strings } from '../i18n/strings.ts';
import { reasonText } from './ReportParts.tsx';

export interface CashOutcome {
  /** Book BEFORE the typed cash adjustments - what the entries alone say should be in the drawer. */
  readonly book: Paise;
  /** Counted minus that book, signed. Short is negative. Zero only when no adjustment was needed. */
  readonly difference: Paise;
  /** Counted minus the book that includes the adjustments: what is still unexplained. */
  readonly unexplained: Paise;
  /** The string keys (`adjustment.<type>`) of the typed adjustments that moved cash on this day. */
  readonly adjustmentKeys: readonly string[];
}

/** `null` when the day was never counted. */
export function cashOutcome(input: DayInput): CashOutcome | null {
  const counted = input.day.countedCash;
  if (counted === null) return null;
  const lines = adjustmentLines(input, 'cash');
  const effect = lines.reduce<Paise>(
    (sum, l) => (l.sign === '-' ? subtract(sum, l.amount) : add(sum, l.amount)),
    0,
  );
  const withAdjustments = expectedCashBalance(input).value;
  const book = subtract(withAdjustments, effect);
  return {
    book,
    difference: subtract(counted, book),
    unexplained: subtract(counted, withAdjustments),
    adjustmentKeys: lines.map((l) => l.key),
  };
}

/**
 * Why the count was not the book, as " - Fake note received" words: each typed
 * cash adjustment by name, then - only if something is STILL unexplained - the
 * stored reason, or "Left unexplained" (HT-49: a difference with no reason says so).
 * Empty when the count needed nothing.
 */
export function differenceTail(o: CashOutcome, reason: string | undefined, s: Strings): string {
  if (o.difference === 0) return '';
  const typed = o.adjustmentKeys.map((k) => ' · ' + s(k as StringKey)).join('');
  const rest = o.unexplained === 0 ? '' : reasonText(reason, s) || ' · ' + s('j8.leftUnexplained');
  return typed + rest;
}
