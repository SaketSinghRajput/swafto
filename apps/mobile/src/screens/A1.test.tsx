/**
 * A1 SPLASH, LANGUAGE FIRST (J1-01) - the wordmark and the three languages, each in its own script.
 */
import { describe, it, expect } from 'vitest';
import { Splash, WORDMARK } from './A1.tsx';
import { render, byTestId, text } from '../../test/render.tsx';
import { undersizedTargets, failingContrast } from '../../test/a11y.tsx';
import type { Language } from '../i18n/strings.ts';

const AUTONYMS: Readonly<Record<Language, string>> = { or: 'ଓଡ଼ିଆ', hi: 'हिन्दी', en: 'English' };

describe('A1 Splash', () => {
  it('shows the wordmark and three language buttons, each written in its own script, Odia first', () => {
    const tree = render(<Splash />);
    expect(text(byTestId(tree, 'a1-wordmark'))).toBe(WORDMARK);
    for (const [key, name] of Object.entries(AUTONYMS)) {
      const b = byTestId(tree, 'a1-' + key);
      expect(b.props.accessibilityRole).toBe('button');
      expect(b.props.accessibilityLabel).toBe(name);
      expect(text(b)).toBe(name);
    }
  });

  it('a tap reports the language chosen and nothing else', () => {
    const chosen: Language[] = [];
    const tree = render(<Splash onChoose={(l) => chosen.push(l)} />);
    for (const key of ['en', 'hi', 'or']) byTestId(tree, 'a1-' + key).props.onPress();
    expect(chosen).toEqual(['en', 'hi', 'or']);
  });

  it('reads the same whatever the app is currently rendering in - nothing here is translated copy', () => {
    const shown = (language: 'en' | 'hi' | 'or') => text(render(<Splash language={language} />));
    expect(shown('hi')).toBe(shown('en'));
    expect(shown('or')).toBe(shown('en'));
  });

  it('clears the contrast and target floors in both displays', () => {
    for (const display of ['comfort', 'focus'] as const) {
      const tree = render(<Splash display={display} />);
      expect(failingContrast(tree), display).toEqual([]);
      expect(undersizedTargets(tree), display).toEqual([]);
    }
  });
});
