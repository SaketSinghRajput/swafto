/**
 * T11 - THE CASH CHECK. The most important screen in the product, in two phases.
 *
 * PHASE ONE IS BLIND (WP-S3, J8-02). He counts the drawer and types the figure;
 * the screen shows him NOTHING of the book - no expected balance, no working, not
 * a single line of it. A figure he can see before he counts is a figure he can
 * type back at us, and then the count is not a count. Nothing here is hidden by
 * styling: the working is not rendered at all until the count is saved.
 *
 * PHASE TWO IS THE RESULT (J8-06). Once saved, the count is LOCKED - the first
 * count is the one the close uses. There is no keypad and no recount here: with
 * the book on screen a second count is a way to type whatever makes the gap
 * disappear, which is exactly what phase one exists to prevent. The result is the
 * counted figure, the book figure, the difference as a sentence, where UPI
 * stands, and the working, line by line with its sign, because a shopkeeper who
 * is three hundred rupees short needs to see which line to doubt. A figure with
 * no working is an accusation he cannot check.
 *
 * THE UPI LINE NEVER SHOWS A FIGURE NOBODY CONFIRMED. Before the UPI step it says
 * "UPI not confirmed yet", not "UPI you confirmed today: ₹0.00" - a zero that
 * reads as a check that found nothing.
 *
 * IT HAS A KEYPAD in phase one only, because it has exactly one input: the count.
 */
import { View, Text, Pressable } from '@swafto/ui';
import { formatPaise, subtract, type Paise } from '@swafto/formula-engine';
import { Shell, Row, Card, PrimaryButton, type LoadStatus } from '../components/Shell.tsx';
import { Keypad, type KeypadKey } from '../components/Keypad.tsx';
import { Money } from '../components/Money.tsx';
import { DifferenceSentence } from '../components/DayReview.tsx';
import { fill } from '../components/DayParts.tsx';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';
import { strings, type RenderLanguage, type StringKey } from '../i18n/strings.ts';
import type { Store } from '../store/index.ts';

export interface CashCheckProps {
  readonly store: Store;
  readonly status?: LoadStatus;
  readonly language?: RenderLanguage;
  readonly display?: DisplayMode;
  /** What the keypad has built so far. Null until he starts typing. */
  readonly countedPaise?: Paise | null;
  /**
   * The count, once SAVED. Present, the screen is the result and the book is
   * shown; absent, it is the blind count. The first saved count is the one the
   * close uses, so this is read-only on this screen.
   */
  readonly savedPaise?: Paise | null;
  readonly onKey?: (key: KeypadKey) => void;
  readonly onConfirm?: () => void;
  /** From the result, on to the reason screen or the balanced screen. */
  readonly onContinue?: () => void;
  readonly onRetry?: () => void;
  /** F-9: the header's way back. Explicit `| undefined` for exactOptionalPropertyTypes. */
  readonly onBack?: (() => void) | undefined;
  /**
   * USABILITY item 9: WHETHER THE PAD IS UP. At large text the pad waits for a
   * tap on the counted figure so the screen is not all footer (T6, HT-30).
   * Defaults to up: at ordinary sizes counting is two taps.
   */
  readonly keypadOpen?: boolean;
  readonly onKeypad?: (open: boolean) => void;
}

export function CashCheck({
  store,
  status = 'ready',
  language = 'en',
  display = 'comfort',
  countedPaise = null,
  savedPaise = null,
  onKey = () => {},
  onConfirm = () => {},
  onContinue = () => {},
  onRetry = () => {},
  onBack,
  keypadOpen = true,
  onKeypad = () => {},
}: CashCheckProps) {
  const t = tokens(display);
  const s = strings(language);
  const saved = savedPaise !== null;

  if (saved) {
    const cash = store.expectedCash();
    const difference = subtract(savedPaise, cash.value);
    const upi = store.upiCheck();
    const upiLine =
      upi.status === 'no_upi'
        ? s('j8.upiNone')
        : upi.status === 'not_checked'
          ? s('j8.upiNotYet')
          : null;
    return (
      <Shell
        id="t11"
        s={s}
        display={display}
        status={status}
        titleKey="t11.title"
        headline={{ labelKey: 'j8.byBook', amount: cash.value, inline: true }}
        onRetry={onRetry}
        onBack={onBack}
        footer={
          <PrimaryButton
            testID="t11-continue"
            label={
              difference === 0
                ? s('j8.continue')
                : fill(s('j8.explainClose'), {
                    x: formatPaise(difference < 0 ? subtract(0, difference) : difference, { withSign: false }),
                  })
            }
            onPress={onContinue}
            display={display}
          />
        }
      >
        <Card testID="t11-result" display={display}>
          <Row testID="t11-result-counted" label={s('j8.usedForClose')} amount={savedPaise} display={display} />
          <Row
            testID="t11-result-difference"
            label={s('t12.difference')}
            amount={difference}
            display={display}
            directional
          />
          <DifferenceSentence testID="t11-sentence" difference={difference} s={s} display={display} />
          {/* Not-yet and none are words; a confirmed figure is the sum he ticked (decision 3). */}
          {upiLine !== null ? (
            <Text
              testID="t11-upi-line"
              {...t.bodyText}
              style={{
                paddingHorizontal: t.space.md,
                paddingVertical: t.space.sm,
                fontFamily: t.font.regular,
                fontSize: t.type.body,
                lineHeight: t.leadingUncapped(t.type.body),
                color: t.color.inkMuted,
              }}
            >
              {upiLine}
            </Text>
          ) : (
            <View
              testID="t11-upi-line"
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
                  fontFamily: t.font.regular,
                  fontSize: t.type.body,
                  lineHeight: t.leadingUncapped(t.type.body),
                  color: t.color.inkMuted,
                }}
              >
                {s('j8.upiConfirmed') + ' '}
              </Text>
              <Money amount={upi.confirmedReceived} mode={display} size="body" />
            </View>
          )}
        </Card>
        {/*
          THE WORKING, LINE BY LINE, WITH ITS SIGN. `directional` renders the sign
          always and colours additively - the two colours are the pair this reader
          is likeliest to confuse, so the sign is what carries the meaning.
        */}
        {cash.working.lines.map((line) => (
          <Row
            key={line.key}
            testID={'t11-working-' + line.key}
            label={s(line.key as StringKey)}
            amount={line.amount}
            out={line.sign === '-'}
            display={display}
            directional
          />
        ))}
      </Shell>
    );
  }

  return (
    <Shell
      id="t11"
      s={s}
      display={display}
      status={status}
      titleKey="t11.title"
      onRetry={onRetry}
      onBack={onBack}
      footer={
        <>
          <Pressable
            testID="t11-counted"
            accessibilityRole="button"
            accessibilityLabel={s('t11.counted')}
            accessibilityState={{ expanded: keypadOpen }}
            onPress={() => onKeypad(!keypadOpen)}
            android_ripple={{ color: t.color.brandSoft }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              minHeight: t.touchTarget,
              minWidth: t.touchTarget,
              padding: t.space.md,
              /*
               * A CONTROL LOOKS LIKE ONE. Folded at large text, this figure is the
               * way to the pad, so it is outlined as T6's field is - `inkMuted`,
               * the control-border token - rather than ruled like a list line.
               */
              marginHorizontal: t.space.sm,
              marginTop: t.space.xs,
              borderRadius: t.radius.md,
              borderWidth: t.hairline,
              borderColor: t.color.inkMuted,
              backgroundColor: t.color.surface,
            }}
          >
            <Text
              maxFontSizeMultiplier={t.maxFontScale}
              style={{
                fontFamily: t.font.regular,
                fontSize: t.type.label,
                lineHeight: t.leading(t.type.label),
                color: t.color.inkMuted,
              }}
            >
              {s('t11.counted')}
            </Text>
            {/* EMPTY MEANS EMPTY (as T19): words until he types, never an app-chosen ₹0.00. */}
            {countedPaise === null ? (
              <Text
                testID="t11-counted-empty"
                maxFontSizeMultiplier={t.maxFontScale}
                style={{
                  fontFamily: t.font.regular,
                  fontSize: t.type.body,
                  lineHeight: t.leading(t.type.body),
                  color: t.color.inkMuted,
                }}
              >
                {s('j8.typeAmount')}
              </Text>
            ) : (
              <Money testID="t11-counted-amount" amount={countedPaise} mode={display} size="figure" />
            )}
          </Pressable>
          <PrimaryButton
            testID="t11-confirm"
            label={s('j8.saveCount')}
            onPress={onConfirm}
            display={display}
            disabled={countedPaise === null}
          />
          {keypadOpen ? <Keypad onKey={onKey} s={s} mode={display} /> : null}
        </>
      }
    >
      {/* Blind: words only. Nothing of the book is drawn on this phase. */}
      <Text
        testID="t11-intro"
        {...t.bodyText}
        style={{
          padding: t.space.md,
          fontFamily: t.font.medium,
          fontSize: t.type.body,
          lineHeight: t.leadingUncapped(t.type.body),
          color: t.color.ink,
        }}
      >
        {s('j8.countIntro')}
      </Text>
      <Text
        {...t.bodyText}
        style={{
          paddingHorizontal: t.space.md,
          fontFamily: t.font.regular,
          fontSize: t.type.body,
          lineHeight: t.leadingUncapped(t.type.body),
          color: t.color.inkMuted,
        }}
      >
        {s('j8.countType')}
      </Text>
    </Shell>
  );
}
