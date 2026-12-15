/**
 * T15 - DAY DETAIL: ONE CLOSED DAY, READ-ONLY (WP-S4; NAV-04/07/08/09).
 *
 * Reached from a Past days row on Reports and from Today's "Yesterday" link
 * (NAV-03). It shows what the day closed on, every figure from the engine over
 * that day's own entries (`store.dayInput`) - the cash check (book, count,
 * difference and its reason), the UPI check, the adjustments, the profit bridge,
 * money out with its parts, what he took, and the corrections made to it since.
 *
 * THE BOOK FIGURE IS THE ENGINE'S `expectedCashBalance`, the one the close was
 * judged against - cash adjustments included. A second "book before
 * adjustments" figure would be a second answer to "what should the drawer
 * have held", and the day's difference is measured against one of them only.
 *
 * NOTHING HERE WRITES (D1, D7). A closed day is frozen; a row's "Post a
 * correction" leaves as `onCorrect`, and the correction lands on the open
 * business day (O-10), which T16 says before it is posted. A correction of this
 * day is listed here with the day it landed on, so the day explains itself.
 *
 * ROWS OF ONE SECTION ARE TOLD APART by party, mode and time (`entryLine`): two
 * "Cash sales ₹500.00" lines he cannot tell apart are two lines he cannot check.
 */
import { formatPaise, isEventSection, expectedCashBalance } from '@swafto/formula-engine';
import { Shell, Card, Row, type LoadStatus } from '../components/Shell.tsx';
import { Note, partyName } from '../components/ReportParts.tsx';
import { UpiCheckCard, AdjustmentsCard } from '../components/DayFacts.tsx';
import { ProfitBridgeCard } from '../components/PeriodReport.tsx';
import { profitBridge } from '../components/bridge.ts';
import { cashOutcome, differenceTail } from '../components/cashOutcome.ts';
import { entryLine } from '../components/EntryForm.tsx';
import { dateLine, fill } from '../components/DayParts.tsx';
import type { Mode as DisplayMode } from '../theme/tokens.ts';
import { strings, type RenderLanguage, type StringKey } from '../i18n/strings.ts';
import type { Store } from '../store/index.ts';

export interface PastDayProps {
  readonly store: Store;
  /** The date being read. Null, or a date this phone does not hold, renders the empty state. */
  readonly date?: string | null;
  readonly status?: LoadStatus;
  readonly language?: RenderLanguage;
  readonly display?: DisplayMode;
  readonly onRetry?: () => void;
  readonly onBack?: (() => void) | undefined;
  /** "Post a correction" for one entry. Absent, the rows only list. */
  readonly onCorrect?: ((entryId: string) => void) | undefined;
}

export function PastDay({
  store,
  date = null,
  status = 'ready',
  language = 'en',
  display = 'comfort',
  onRetry = () => {},
  onBack,
  onCorrect,
}: PastDayProps) {
  const s = strings(language);
  const input = date === null ? null : store.dayInput(date);
  const rows = input?.entries ?? [];
  const nameOf = (id: string) => partyName(store, id);
  const correctable = (e: (typeof rows)[number]) => !isEventSection(e.section) && e.correctsDayId === undefined;
  const counted = input?.day.countedCash ?? null;
  const outcome = input === null ? null : cashOutcome(input);
  const corrections = date === null ? [] : store.correctionsOf(date);

  return (
    <Shell
      id="t15"
      s={s}
      display={display}
      status={status}
      titleKey="t15.title"
      {...(date === null ? {} : { subtitle: dateLine(date, s) })}
      empty={input === null || rows.length === 0}
      emptyKey="common.empty"
      onBack={onBack}
      onRetry={onRetry}
    >
      {input === null ? null : (
        <>
          <Card testID="t15-read-only" display={display}>
            <Note testID="t15-read-only-note" text={s('s4.readOnly')} display={display} />
            {corrections.map((c) => {
              const original = c.refersToEntryId === undefined ? undefined : store.findEntry(c.refersToEntryId);
              return (
                <Note
                  key={c.id}
                  testID={'t15-corr-' + c.id}
                  text={fill(s('s4.corrPosted'), {
                    p: dateLine(c.dayId, s),
                    x: formatPaise(c.amount, { withSign: false }),
                    w: original === undefined ? s(('section.' + c.section) as StringKey) : entryLine(original, s, nameOf),
                  })}
                  display={display}
                />
              );
            })}
          </Card>

          <Card testID="t15-cash" title={s('t14.cashCheck')} display={display}>
            {outcome === null ? (
              <>
                <Row testID="t15-book" label={s('j8.book')} amount={expectedCashBalance(input).value} display={display} />
                <Note testID="t15-not-counted" text={s('s4.notCounted')} display={display} />
              </>
            ) : (
              <>
                <Row testID="t15-book" label={s('j8.book')} amount={outcome.book} display={display} />
                <Row testID="t15-counted" label={s('j8.usedForClose')} amount={counted ?? 0} display={display} />
                <Row
                  testID="t15-difference"
                  label={
                    s('t12.difference') +
                    (outcome.difference === 0
                      ? ' · ' + s('s4.matched')
                      : differenceTail(outcome, input.day.differenceReason, s))
                  }
                  amount={outcome.difference}
                  directional
                  display={display}
                />
              </>
            )}
          </Card>

          <UpiCheckCard testID="t15-upi" store={{ input }} s={s} display={display} />
          <AdjustmentsCard testID="t15-adjust" store={{ input }} s={s} display={display} />
          <ProfitBridgeCard testID="t15-bridge" bridge={profitBridge([input])} s={s} display={display} />

          <Card testID="t15-entries" title={s('s4.entries')} display={display}>
            {rows.map((e) => (
              <Row
                key={e.id}
                testID={'t15-row-' + e.id}
                label={entryLine(e, s, nameOf) + (e.correctsDayId === undefined ? '' : ' · ' + s('s4.corrTag'))}
                amount={e.amount}
                display={display}
                {...(onCorrect !== undefined && correctable(e)
                  ? { onPress: () => onCorrect(e.id), accessibleLabel: s('t3.correction') + ': ' + entryLine(e, s, nameOf) }
                  : {})}
              />
            ))}
            {onCorrect === undefined ? null : <Note testID="t15-tap-note" text={s('s4.tapToCorrect')} display={display} />}
          </Card>
        </>
      )}
    </Shell>
  );
}
