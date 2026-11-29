/**
 * T12 - THE CASH CHECK, WHEN IT DOES NOT MATCH. Two views of one screen.
 *
 * THE REASON SCREEN (J8-11) while there is a gap and no explanation; THE REVIEW
 * (J8-10, J8-14, J8-15) once there is one, or once an adjustment has closed the
 * gap. A DIFFERENCE REQUIRES AN EXPLANATION BEFORE THE DAY CAN CLOSE. Not
 * validation pedantry: an unexplained gap let through is a gap nobody will ever
 * explain. The rule is enforced here, in the store, and in the API - constraint 3
 * taught this build that one layer is not enough.
 *
 * THE COPY IS A QUESTION, NEVER A VERDICT. He is the one who counted; the app is
 * the one that might be wrong. A screen that accuses him of losing money is a
 * screen he stops opening, and then the whole ledger stops being true.
 *
 * THE EXPLANATIONS ARE TYPED, FROM A FIXED LIST, AND THERE IS NO FREE TEXT.
 *
 * Co-founder review 2026-10-22, decision 2: a free-form reason absorbs any
 * discrepancy, and a discrepancy that can always be explained away makes
 * expected-vs-actual, and the Cash Confidence score built on it, mean nothing.
 * So an explanation is one of the typed adjustments that really move cash - a
 * fake note, chhutta given or kept - and choosing one goes on to type its amount
 * (T19). Or, honestly, "Leave it unexplained": he is never made to claim a cause
 * he does not know, and the gap stays a gap in the record rather than dissolving
 * into a sentence no instrument can read. The stored reason is a STRING KEY, so
 * it renders in whichever language the book is later read in.
 *
 * THE LIST DEPENDS ON THE SIGN, because the causes do. A short drawer is a fake
 * note or change given out; an over one is change kept. Offering "change kept"
 * to a man who is short invites him to pick the one that fits worst.
 *
 * THERE IS NO "COUNT AGAIN". The first count is the one the close uses (WP-S3):
 * with the book on screen a recount is a way to type the figure that makes the
 * gap vanish. The way back is the header, and T11 then shows the count locked.
 */
import { View, Text, Pressable } from '@swafto/ui';
import { adjustmentKey, subtract, type AdjustmentType, type Paise } from '@swafto/formula-engine';
import { Shell, Row, type LoadStatus } from '../components/Shell.tsx';
import { UpiCheckCard } from '../components/DayFacts.tsx';
import { MoneyOutLine } from '../components/DayReview.tsx';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';
import { strings, STRINGS, type RenderLanguage, type StringKey } from '../i18n/strings.ts';
import type { Store } from '../store/index.ts';

/** "Leave it unexplained": the honest answer, recorded as a gap. */
export const UNEXPLAINED: StringKey = 't12.reason.unknown';

/** Cash-moving adjustments that explain a SHORT drawer (they lower expected cash) ... */
const ADJUST_SHORT: readonly AdjustmentType[] = ['counterfeit_note', 'rounding_given'];
/** ... and an OVER one (it raises expected cash). The other two types move no cash. */
const ADJUST_OVER: readonly AdjustmentType[] = ['rounding_kept'];

export interface CashDifferenceProps {
  readonly store: Store;
  readonly countedPaise: Paise;
  readonly status?: LoadStatus;
  readonly language?: RenderLanguage;
  readonly display?: DisplayMode;
  readonly reason?: string | null;
  readonly onChooseReason?: (reasonKey: StringKey) => void;
  /** Choose a typed adjustment from the list; its amount is typed on T19. */
  readonly onChooseAdjustment?: (type: AdjustmentType) => void;
  readonly onClose?: () => void;
  readonly onRetry?: () => void;
  /** F-9: the header's way back. Explicit `| undefined` for exactOptionalPropertyTypes. */
  readonly onBack?: (() => void) | undefined;
}

export function CashDifference({
  store,
  countedPaise,
  status = 'ready',
  language = 'en',
  display = 'comfort',
  reason = null,
  onChooseReason = () => {},
  onChooseAdjustment = () => {},
  onClose = () => {},
  onRetry = () => {},
  onBack,
}: CashDifferenceProps) {
  const t = tokens(display);
  const s = strings(language);

  const expected = store.expectedCash().value;
  const difference = subtract(countedPaise, expected);
  const explained = Boolean(reason && reason.trim());
  /*
   * The close button is disabled until there IS an explanation, and the disabling
   * is what enforces the rule on this layer. A button that looks pressable and
   * then refuses teaches him the app is broken.
   */
  const canClose = difference === 0 || explained;
  const choosing = !canClose;

  const prompt = {
    padding: t.space.md,
    fontFamily: t.font.medium,
    fontSize: t.type.body,
    lineHeight: t.leading(t.type.body),
    color: t.color.ink,
  } as const;
  const option = (selected: boolean) =>
    ({
      minHeight: t.touchTarget,
      minWidth: t.touchTarget,
      margin: t.space.xs,
      paddingHorizontal: t.space.md,
      borderRadius: t.radius.md,
      borderWidth: t.hairline,
      borderColor: selected ? t.color.brand : t.color.border,
      backgroundColor: t.color.bg,
      justifyContent: 'center',
    }) as const;
  const optionText = {
    fontFamily: t.font.regular,
    fontSize: t.type.body,
    lineHeight: t.leading(t.type.body),
    color: t.color.ink,
  } as const;

  return (
    <Shell
      id="t12"
      s={s}
      display={display}
      status={status}
      titleKey="t12.title"
      headline={{ labelKey: 't12.difference', amount: difference }}
      onRetry={onRetry}
      onBack={onBack}
      footer={
        <View style={{ padding: t.space.sm }}>
          <Pressable
            testID="t12-close"
            accessibilityRole="button"
            accessibilityLabel={s('t1.closeDay')}
            accessibilityState={{ disabled: !canClose }}
            disabled={!canClose}
            onPress={onClose}
            style={{
              minHeight: t.touchTarget,
              minWidth: t.touchTarget,
              borderRadius: t.radius.md,
              backgroundColor: canClose ? t.color.brand : t.color.surface,
              borderWidth: t.hairline,
              // §9 decision 1: a control border is `inkMuted`; `border` is 1.34:1.
              borderColor: t.color.inkMuted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              maxFontSizeMultiplier={t.maxFontScale}
              style={{
                fontFamily: t.font.medium,
                fontSize: t.type.body,
                lineHeight: t.leading(t.type.body),
                // Ink on the surface when disabled: the accent pair is the only
                // one checked for contrast, so a disabled button uses ink on bg.
                color: canClose ? t.color.onBrand : t.color.inkMuted,
              }}
            >
              {s('t1.closeDay')}
            </Text>
          </Pressable>
        </View>
      }
    >
      <Row testID="t12-expected" label={s('j8.book')} amount={expected} display={display} />
      <Row testID="t12-counted" label={s('t11.counted')} amount={countedPaise} display={display} />

      {choosing ? (
        <>
          {difference < 0 ? (
            <View testID="t12-check">
              <Text testID="t12-prompt" maxFontSizeMultiplier={t.maxFontScale} style={prompt}>
                {s('t12.check.prompt')}
              </Text>
              {(['t12.check.payments', 't12.check.entries'] as const).map((key) => (
                <Text
                  key={key}
                  testID={'t12-' + key}
                  maxFontSizeMultiplier={t.maxFontScale}
                  style={{ ...optionText, paddingHorizontal: t.space.md, paddingBottom: t.space.sm }}
                >
                  {s(key)}
                </Text>
              ))}
            </View>
          ) : (
            <Text testID="t12-prompt" maxFontSizeMultiplier={t.maxFontScale} style={prompt}>
              {s('t12.reasonPrompt')}
            </Text>
          )}
          <Text
            testID="t12-heading"
            maxFontSizeMultiplier={t.maxFontScale}
            style={{ ...prompt, paddingBottom: t.space.xs }}
          >
            {s('j8.reasonTitle')}
          </Text>
          {(difference < 0 ? ADJUST_SHORT : ADJUST_OVER).map((type) => (
            <Pressable
              key={type}
              testID={'t12-adjust-' + type}
              accessibilityRole="button"
              accessibilityLabel={s(adjustmentKey(type) as StringKey)}
              onPress={() => onChooseAdjustment(type)}
              style={option(false)}
            >
              <Text maxFontSizeMultiplier={t.maxFontScale} style={optionText}>
                {s(adjustmentKey(type) as StringKey)}
              </Text>
            </Pressable>
          ))}
          <Pressable
            testID={'t12-reason-' + UNEXPLAINED}
            accessibilityRole="button"
            accessibilityLabel={s('j8.leaveUnexplained')}
            onPress={() => onChooseReason(UNEXPLAINED)}
            style={option(false)}
          >
            <Text maxFontSizeMultiplier={t.maxFontScale} style={optionText}>
              {s('j8.leaveUnexplained')}
            </Text>
          </Pressable>
          <Text
            maxFontSizeMultiplier={t.maxFontScale}
            style={{ ...optionText, padding: t.space.md, color: t.color.inkMuted }}
          >
            {s('j8.leaveUnexplainedNote')}
          </Text>
        </>
      ) : (
        <>
          {/*
            What he chose, said back. An unknown key (an older build's reason) is
            shown as its words if this build has them and as nothing if it has not.
          */}
          {explained && difference !== 0 ? (
            <Text
              testID="t12-reason-chosen"
              maxFontSizeMultiplier={t.maxFontScale}
              style={{ ...optionText, padding: t.space.md }}
            >
              {reason === UNEXPLAINED
                ? s('j8.leftUnexplained')
                : reason !== null && reason in STRINGS
                  ? s(reason as StringKey)
                  : ''}
            </Text>
          ) : null}
          <MoneyOutLine testID="t12-money-out-line" store={store} s={s} display={display} />
        </>
      )}

      {/* Decision 3: said before the close, as on T13. */}
      <UpiCheckCard testID="t12-upi" store={store} s={s} display={display} />
    </Shell>
  );
}
