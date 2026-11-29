/**
 * WP-S4 · THE REPORT PERIOD, THE PROFIT BRIDGE AND THE PAST-DAY LINE.
 *
 * Shared by R1 (a period: Day / This week / This month / Custom) and T15 (one
 * closed day), so the two screens cannot drift into two answers to "what did
 * this period make" - both draw `profitBridge` over the engine's day inputs.
 *
 * NOTHING IS TYPED HERE. A period is chosen by tapping: the four segments, and
 * steppers that move between the days the book holds as closed. A date field
 * would be something typed into a reports screen, and a date that is not a
 * closed day has nothing to report.
 *
 * THE BRIDGE IS IN ONE CARD AND WHAT IS NOT PROFIT IS IN ANOTHER. Money he took
 * (D3) and the supplier note sit in their own card under it: a number placed
 * below a total, in the same card, reads as part of it (T14's lesson).
 */
import { View } from '@swafto/ui';
import { formatPaise, netSales, subtract, type DayInput, type IsoDate } from '@swafto/formula-engine';
import { Card, Row, Segmented, PrimaryButton } from './Shell.tsx';
import { Reading, Note } from './ReportParts.tsx';
import { cashOutcome, differenceTail } from './cashOutcome.ts';
import { MoneyOutPartsLine } from './DayReview.tsx';
import { fill, dateLine } from './DayParts.tsx';
import { profitBridge, periodRange, CUSTOM_MAX_DAYS, type PeriodChoice, type PeriodKind, type ProfitBridge } from './bridge.ts';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';
import type { StringKey, Strings } from '../i18n/strings.ts';
import type { Store } from '../store/index.ts';

/* ---- one day's cash line ------------------------------------------------ */

/**
 * How the day's count came out, in words: "Matched", "Short by ₹50.00 · Customer
 * credit", "Over by ₹20.00 · Left unexplained", or "Not counted". The book is
 * the engine's `expectedCashBalance`, the same figure the close used.
 * HT-49: only a difference has a reason; a difference with none is said to be
 * left unexplained rather than left blank.
 */
function countWords(input: DayInput, s: Strings): string {
  const o = cashOutcome(input);
  if (o === null) return s('s4.notCounted');
  // HT-05: "Matched" is a count that needed no typed adjustment - see cashOutcome.ts.
  if (o.difference === 0) return s('s4.matched');
  const size = formatPaise(o.difference < 0 ? subtract(0, o.difference) : o.difference, { withSign: false });
  return s(o.difference < 0 ? 'j8.shortBy' : 'j8.overBy') + ' ' + size + differenceTail(o, input.day.differenceReason, s);
}
/* The past-day row carries this in its label, not Row's `note`: the nested span
   ran past its container in check:layout ("· ହିସାବ ମିଳିଲା", scale 1 to 2). */

/* ---- the bridge --------------------------------------------------------- */

export interface ProfitBridgeCardProps {
  readonly testID: string;
  readonly bridge: ProfitBridge;
  readonly title?: string;
  readonly s: Strings;
  readonly display: DisplayMode;
}

/**
 * Sales, less purchases, less expenses, the typed adjustments, what the count
 * left unexplained, "= Estimated profit" - then, in a card of its own, money he
 * took (not in profit, D3), Money out with its parts, and the supplier note.
 * A zero adjustment or unexplained row is not drawn: a "₹0.00 Adjustment" line
 * would read as an adjustment that was made.
 */
export function ProfitBridgeCard({ testID, bridge: b, title, s, display }: ProfitBridgeCardProps) {
  return (
    <>
      <Card testID={testID} display={display} {...(title === undefined ? {} : { title })}>
        <Row testID={testID + '-sales'} label={s('rep.month.netSales')} amount={b.sales} display={display} />
        <Row testID={testID + '-purchases'} label={s('rep.month.purchases')} amount={b.purchases} out directional display={display} />
        <Row testID={testID + '-expenses'} label={s('rep.month.expenses')} amount={b.expenses} out directional display={display} />
        {b.adjustment === 0 ? null : (
          <Row testID={testID + '-adjustment'} label={s('act.adjustment')} amount={b.adjustment} directional display={display} />
        )}
        {b.unexplained === 0 ? null : (
          <Row testID={testID + '-unexplained'} label={s('j8.leftUnexplained')} amount={b.unexplained} directional display={display} />
        )}
        <Row testID={testID + '-profit'} label={s('s4.profit')} amount={b.profit} directional display={display} />
      </Card>
      <Card testID={testID + '-beside'} display={display}>
        <Row testID={testID + '-took'} label={s('s4.notInProfit')} amount={b.took} out directional display={display} />
        <Row testID={testID + '-money-out'} label={s('j8.moneyOut')} amount={b.moneyOut.total} out directional display={display} />
        <MoneyOutPartsLine testID={testID + '-money-out-line'} parts={b.moneyOut.parts} s={s} display={display} />
        {b.supplierPaid === 0 ? null : <Note testID={testID + '-sup-note'} text={s('s4.supNote')} display={display} />}
      </Card>
    </>
  );
}

/* ---- the period --------------------------------------------------------- */

const KINDS: readonly PeriodKind[] = ['day', 'week', 'month', 'custom'];

/** Before any day this book could hold: the lower end of "every closed day". */
const BEGINNING: IsoDate = '0000-01-01';

/** The closed day before / after `date` in the book, if there is one. Dates sort as strings. */
const neighbours = (dates: readonly IsoDate[], date: IsoDate) => ({
  earlier: [...dates].reverse().find((d) => d < date),
  later: dates.find((d) => d > date),
});

function DayStepper({
  testID,
  label,
  date,
  dates,
  onPick,
  s,
  display,
}: {
  readonly testID: string;
  readonly label: string;
  readonly date: IsoDate;
  readonly dates: readonly IsoDate[];
  readonly onPick: (date: IsoDate) => void;
  readonly s: Strings;
  readonly display: DisplayMode;
}) {
  const t = tokens(display);
  const { earlier, later } = neighbours(dates, date);
  const step = (key: 'earlier' | 'later', to: IsoDate | undefined) => (
    <View style={{ flexBasis: '45%', flexGrow: 1 }}>
      <PrimaryButton
        testID={testID + '-' + key}
        label={s(key === 'earlier' ? 's4.earlier' : 's4.later')}
        variant="tonal"
        size="md"
        display={display}
        disabled={to === undefined}
        onPress={() => (to === undefined ? undefined : onPick(to))}
      />
    </View>
  );
  return (
    <>
      <Reading testID={testID} label={label} value={dateLine(date, s)} display={display} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.sm, padding: t.space.md }}>
        {step('earlier', earlier)}
        {step('later', later)}
      </View>
    </>
  );
}

export interface ReportPeriodProps {
  readonly store: Store;
  readonly period: PeriodChoice;
  readonly onPeriod: (choice: PeriodChoice) => void;
  /** A past-day row opens that day's Day detail (T15). */
  readonly onOpenDay: (date: IsoDate) => void;
  readonly s: Strings;
  readonly display: DisplayMode;
}

/**
 * The picker, the bridge over the period's CLOSED days, and those days one line
 * each, newest first. An open day is not in a report: its figures are not final.
 */
export function ReportPeriod({ store, period, onPeriod, onOpenDay, s, display }: ReportPeriodProps) {
  const today = store.state.day.date;
  const closed = store.closedDayInputs(BEGINNING, today).map((i) => i.day.date);
  const latest = closed[closed.length - 1] ?? today;
  const { from, to } = periodRange(period.kind === 'day' ? { kind: 'day', day: period.day ?? latest } : period, today);
  const days = store.closedDayInputs(from, to);

  const choose = (kind: PeriodKind) => {
    const week = periodRange({ kind: 'week' }, today);
    onPeriod(kind === 'day' ? { kind, day: latest } : kind === 'custom' ? { kind, ...week } : { kind });
  };
  const named =
    period.kind === 'week' || period.kind === 'month'
      ? s(period.kind === 'week' ? 's4.period.week' : 's4.period.month')
      : from === to
        ? dateLine(from, s)
        : dateLine(from, s) + ' - ' + dateLine(to, s);

  return (
    <>
      <Card testID="r1-period" display={display}>
        <Segmented
          testID="r1-period-kind"
          options={KINDS.map((k) => ({ key: k, label: s(('s4.period.' + k) as StringKey) }))}
          value={period.kind}
          onChange={choose}
          columns={2}
          display={display}
        />
        {period.kind === 'day' ? (
          <DayStepper
            testID="r1-period-day"
            label={s('s4.period.day')}
            date={from}
            dates={closed}
            onPick={(day) => onPeriod({ kind: 'day', day })}
            s={s}
            display={display}
          />
        ) : null}
        {period.kind === 'custom' ? (
          <>
            <DayStepper
              testID="r1-period-from"
              label={s('s4.from')}
              date={from}
              dates={closed}
              onPick={(d) => onPeriod({ kind: 'custom', from: d, to })}
              s={s}
              display={display}
            />
            <DayStepper
              testID="r1-period-to"
              label={s('s4.to')}
              date={to}
              dates={closed}
              onPick={(d) => onPeriod({ kind: 'custom', from, to: d })}
              s={s}
              display={display}
            />
            <Note testID="r1-period-max" text={fill(s('s4.max'), { n: CUSTOM_MAX_DAYS })} display={display} />
          </>
        ) : null}
      </Card>

      {days.length === 0 ? (
        <Card testID="r1-period-none" display={display}>
          <Note testID="r1-period-none-note" text={s('s4.noClosed')} display={display} />
        </Card>
      ) : (
        <>
          <ProfitBridgeCard
            testID="r1-bridge"
            bridge={profitBridge(days)}
            title={named + ' · ' + fill(s('s4.closedDays'), { n: days.length })}
            s={s}
            display={display}
          />
          <Card testID="r1-past-days" title={s('s4.pastDays')} display={display}>
            {[...days].reverse().map((i) => (
              <Row
                key={i.day.date}
                testID={'r1-day-' + i.day.date}
                label={dateLine(i.day.date, s) + ' · ' + countWords(i, s)}
                amount={netSales(i).value}
                display={display}
                onPress={() => onOpenDay(i.day.date)}
              />
            ))}
          </Card>
        </>
      )}
    </>
  );
}
