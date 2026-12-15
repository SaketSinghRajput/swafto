/**
 * THE REVIEW PARTS OF CLOSING THE DAY (WP-S3): the Money out line and the
 * Details disclosure. Shared by the review on T12 and by Day closed (T14).
 *
 * MONEY OUT IS SHOWN WITH ITS PARTS, because one figure with no working is an
 * accusation he cannot check. It is the cash that left the drawer to pay for
 * things - cash purchases, cash expenses, cash supplier payments, and any other
 * cash paid (a refund handed over). The owner's own withdrawal is NOT in it: that
 * is "Money you took", a separate line, outside profit (D3).
 *
 * A PART THAT IS ZERO IS NOT SHOWN. "cash purchases ₹0.00" is a line he reads and
 * discounts every day until the one day it matters. Every part zero: no line.
 *
 * ALL OF IT IS ARITHMETIC ON THE ENGINE'S OWN FIGURE. `moneyOutParts` reads
 * `totalCashPaid`, subtracts the withdrawal, and shows any line it has no name
 * for as "Other" (money.ts helpers only), so it cannot disagree with the cash check.
 */
import { View, Text, Pressable } from '@swafto/ui';
import { totalCashPaid, add, sum, subtract, type DayInput, type Paise } from '@swafto/formula-engine';
import { Money } from './Money.tsx';
import { Icon } from '../ui/Icon.tsx';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';
import type { Strings, StringKey } from '../i18n/strings.ts';

/** The engine's working lines that are Money out, and the words for each. The withdrawal is absent on purpose. */
const MONEY_OUT_LINES: readonly { readonly line: string; readonly key: StringKey }[] = [
  { line: 'working.cash_purchase', key: 'j8.moPur' },
  { line: 'working.cash_expenses', key: 'j8.moExp' },
  { line: 'working.cash_party_payment', key: 'j8.moSup' },
  { line: 'working.refund_paid_cash', key: 'j8.moOth' },
];

/** The owner's own withdrawal: in the engine's cash-paid figure, but "Money you took", not Money out. */
const WITHDRAWAL_LINE = 'working.withdrawal_cash';

export interface MoneyOutPart {
  readonly key: StringKey;
  readonly amount: Paise;
}

/** What `moneyOutParts` needs of the engine's `totalCashPaid`: its total and its lines. */
export interface CashPaidFigure {
  readonly value: Paise;
  readonly working: { readonly lines: readonly { readonly key: string; readonly amount: Paise }[] };
}

/**
 * Money out from the engine's own figure: its non-zero parts, and their total.
 *
 * THE PARTS CANNOT DRIFT FROM THE ENGINE. The total is the engine's cash-paid
 * value minus the owner's withdrawal (D3), not the sum of the four lines named
 * above. Whatever the named lines do not account for - a line the engine adds or
 * renames - is shown as a visible "Other cash paid" part, so the rows always add
 * up to the figure and nothing vanishes silently.
 */
export function moneyOutPartsOf(figure: CashPaidFigure): { readonly parts: readonly MoneyOutPart[]; readonly total: Paise } {
  const lines = figure.working.lines;
  const amountOf = (key: string): Paise => lines.find((l) => l.key === key)?.amount ?? 0;
  const total = subtract(figure.value, amountOf(WITHDRAWAL_LINE));
  const named = MONEY_OUT_LINES.map(({ line, key }) => ({ key, amount: amountOf(line) }));
  const remainder = subtract(total, sum(named.map((p) => p.amount)));
  const all = named.map((p) => (p.key === 'j8.moOth' ? { ...p, amount: add(p.amount, remainder) } : p));
  return { parts: all.filter((p) => p.amount !== 0), total };
}

/**
 * What a day card reads: the engine's input for ONE day. Today's store is one
 * (`store.input`); so is an earlier closed day (`{ input: store.dayInput(date) }`).
 */
export interface DaySource {
  readonly input: DayInput;
}

/** Money out for one day. Pure, so a test can add the parts itself. */
export function moneyOutParts(store: DaySource): { readonly parts: readonly MoneyOutPart[]; readonly total: Paise } {
  return moneyOutPartsOf(totalCashPaid(store.input));
}

export interface MoneyOutLineProps {
  readonly testID: string;
  readonly store: DaySource;
  readonly s: Strings;
  readonly display?: DisplayMode;
}

/** "Money out = cash purchases ₹X + cash expenses ₹Y" for one day. Nothing when every part is zero. */
export function MoneyOutLine({ store, ...rest }: MoneyOutLineProps) {
  return <MoneyOutPartsLine parts={moneyOutParts(store).parts} {...rest} />;
}

/** The same line from parts already added - a report period's (WP-S4 bridge). */
export function MoneyOutPartsLine({
  testID,
  parts,
  s,
  display = 'comfort',
}: Omit<MoneyOutLineProps, 'store'> & { readonly parts: readonly MoneyOutPart[] }) {
  const t = tokens(display);
  if (parts.length === 0) return null;
  const word = {
    fontFamily: t.font.regular,
    fontSize: t.type.body,
    lineHeight: t.leadingUncapped(t.type.body),
    color: t.color.inkMuted,
  } as const;
  return (
    <View
      testID={testID}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        paddingHorizontal: t.space.md,
        paddingVertical: t.space.sm,
      }}
    >
      <Text {...t.bodyText} style={word}>
        {s('j8.moLead') + ' '}
      </Text>
      {parts.map((p, i) => (
        <View key={p.key} testID={testID + '-' + p.key} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', maxWidth: '100%' }}>
          <Text {...t.bodyText} style={[word, { flexShrink: 1 }]}>
            {(i === 0 ? '' : ' + ') + s(p.key) + ' '}
          </Text>
          <Money amount={p.amount} mode={display} size="body" />
        </View>
      ))}
    </View>
  );
}

export interface DifferenceSentenceProps {
  readonly testID: string;
  /** counted minus book. Negative is short, positive is over, zero draws nothing. */
  readonly difference: Paise;
  readonly s: Strings;
  readonly display?: DisplayMode;
}

/**
 * "Short by ₹50.00" - the difference as a SENTENCE, read-only. Shared by the count
 * result (T11) and the adjustment amount (T19), which show it above a field and
 * never inside one: the shopkeeper reads it and types the figure himself.
 */
export function DifferenceSentence({ testID, difference, s, display = 'comfort' }: DifferenceSentenceProps) {
  const t = tokens(display);
  if (difference === 0) return null;
  return (
    <View
      testID={testID}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        paddingHorizontal: t.space.md,
        paddingVertical: t.space.sm,
      }}
    >
      <Text
        {...t.bodyText}
        style={{
          fontFamily: t.font.medium,
          fontSize: t.type.body,
          lineHeight: t.leadingUncapped(t.type.body),
          color: t.color.ink,
        }}
      >
        {s(difference < 0 ? 'j8.shortBy' : 'j8.overBy') + ' '}
      </Text>
      <Money amount={difference < 0 ? subtract(0, difference) : difference} mode={display} size="body" />
    </View>
  );
}

export interface DetailsProps {
  readonly testID: string;
  readonly s: Strings;
  readonly display?: DisplayMode;
  readonly open: boolean;
  readonly onToggle: () => void;
  readonly children?: React.ReactNode;
}

/**
 * DETAILS: closed by default, an arrow that turns to say it is open. The arrow is
 * the `chevron` glyph turned a quarter, not a second glyph - the same mark
 * pointing on when closed and down when open. State is read from `open`, so the
 * screen is a pure function of its props like every other here.
 */
export function Details({ testID, s, display = 'comfort', open, onToggle, children }: DetailsProps) {
  const t = tokens(display);
  return (
    <View testID={testID}>
      <Pressable
        testID={testID + '-toggle'}
        accessibilityRole="button"
        accessibilityLabel={s('j8.details')}
        accessibilityState={{ expanded: open }}
        onPress={onToggle}
        android_ripple={{ color: t.color.border }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: t.touchTarget,
          minWidth: t.touchTarget,
          paddingHorizontal: t.space.md,
        }}
      >
        <Text
          maxFontSizeMultiplier={t.maxFontScale}
          style={{
            fontFamily: t.font.medium,
            fontSize: t.type.body,
            lineHeight: t.leading(t.type.body),
            color: t.color.ink,
          }}
        >
          {s('j8.details')}
        </Text>
        <View testID={testID + '-arrow'} style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>
          <Icon name="chevron" size="md" color="inkMuted" display={display} />
        </View>
      </Pressable>
      {open ? children : null}
    </View>
  );
}
