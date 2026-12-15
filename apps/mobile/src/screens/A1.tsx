/**
 * A1 - SPLASH, LANGUAGE FIRST (J1-01). The wordmark on the brand fill, and under it the three languages, each
 * written in its own script. Choosing one is the only thing to do: it sets the language and the consent notice
 * (X0) that follows is shown in it. This folds the old A2 into the splash, so the first thing a shopkeeper sees
 * is a choice he can read, not a logo he must tap blind.
 *
 * WHY THE HINT IS FIXED, NOT TRANSLATED. Before a language is chosen there is no language to translate into, so
 * the line "choose language" is written in Hindi and Odia, as A2 did (CHOOSE_HINT, a DRAFT reading pending H13),
 * and the buttons carry the autonyms. A key would resolve in the language already chosen, which is the question.
 *
 * NOT TIMED AND NOT ANIMATED (U-8). It waits for a tap. The native window behind it is the same brand colour, so
 * there is no white frame between the launcher and this screen.
 */
import { View, Text, Pressable } from '@swafto/ui';
import { tokens, type Mode as DisplayMode } from '../theme/tokens.ts';
import { type Language, type RenderLanguage } from '../i18n/strings.ts';
import { LANGUAGE_NAMES, CHOOSE_HINT } from './A2.tsx';

/** The product's name. A name, not copy: it is the same in every language. */
export const WORDMARK = 'SWAFTO';

export interface SplashProps {
  /** Unused for copy - nothing here is translated, by design - but kept so every screen takes the same props. */
  readonly language?: RenderLanguage;
  readonly display?: DisplayMode;
  readonly onChoose?: (language: Language) => void;
}

export function Splash({ display = 'comfort', onChoose = () => {} }: SplashProps) {
  const t = tokens(display);
  return (
    <View
      testID="a1"
      style={{
        flex: 1,
        backgroundColor: t.color.brand,
        alignItems: 'stretch',
        justifyContent: 'center',
        paddingHorizontal: t.space.lg,
      }}
    >
      <Text
        testID="a1-wordmark"
        maxFontSizeMultiplier={t.maxFontScale}
        style={{
          textAlign: 'center',
          fontFamily: t.font.bold,
          fontSize: t.type.hero,
          lineHeight: t.leading(t.type.hero),
          letterSpacing: t.space.xs,
          color: t.color.onBrand,
        }}
      >
        {WORDMARK}
      </Text>
      <Text
        testID="a1-hint"
        accessibilityRole="header"
        maxFontSizeMultiplier={t.maxFontScale}
        style={{
          textAlign: 'center',
          marginTop: t.space.lg,
          marginBottom: t.space.md,
          fontFamily: t.font.regular,
          fontSize: t.type.body,
          lineHeight: t.leading(t.type.body),
          color: t.color.onBrand,
        }}
      >
        {CHOOSE_HINT}
      </Text>
      {LANGUAGE_NAMES.map(({ key, name }) => (
        <Pressable
          key={key}
          testID={'a1-' + key}
          accessibilityRole="button"
          accessibilityLabel={name}
          onPress={() => onChoose(key)}
          android_ripple={{ color: t.color.surfaceRaised }}
          style={{
            minHeight: t.control.xl,
            minWidth: t.touchTarget,
            marginBottom: t.space.md,
            paddingHorizontal: t.space.lg,
            borderRadius: t.radius.lg,
            backgroundColor: t.color.surface,
            justifyContent: 'center',
          }}
        >
          <Text
            maxFontSizeMultiplier={t.maxFontScale}
            style={{
              fontFamily: t.font.bold,
              fontSize: t.type.figure,
              lineHeight: t.leading(t.type.figure),
              color: t.color.ink,
            }}
          >
            {name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
