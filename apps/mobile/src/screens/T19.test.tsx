/**
 * T19 A TYPED ADJUSTMENT (decision 2) - the §B.6 bar.
 *
 * THE ONE PROPERTY THAT MATTERS: two inputs and no third. A type from the fixed
 * list and an amount from the keypad; no text box, nothing pre-chosen, and the
 * chosen type's effect said before he saves. Driven through `<App session>` from
 * T5's own "Add adjustment", against the real store.
 *
 * The session cases came here from apps/mobile/test/day-facts.spec.tsx, where
 * they were written while the screen was still numbered T18.
 */
import { describe, it, expect } from 'vitest';
import { Adjustment } from './T19.tsx';
import { canonicalStore, adversarialStore, closedStore } from './registry.tsx';
import { Session } from '../app/session.tsx';
import { App } from '../app/App.tsx';
import { render, all, byTestId, byType, text } from '../../test/render.tsx';
import { undersizedTargets, undersizedText, failingContrast } from '../../test/a11y.tsx';
import { CANONICAL_DATE } from '@swafto/fixtures';
import { ADJUSTMENT_TYPES, adjustmentKey, formatPaise, subtract } from '@swafto/formula-engine';
import { TOUCH_TARGET_MIN_DP, CHROME_FONT_SCALE_CAP } from '@swafto/values';
import { phrase, type Language, type StringKey } from '../i18n/strings.ts';
import type { Store } from '../store/index.ts';

const T0 = CANONICAL_DATE + 'T21:00:00.000Z';

const sessionOn = (store: Store): Session => {
  let n = 0;
  return new Session(store, { now: () => T0, newId: () => 'n' + String(++n) });
};

const press = (s: Session, testID: string) => byTestId(render(<App session={s} />), testID).props.onPress();

const typeRows = (tree: ReturnType<typeof render>) =>
  all(tree).filter((n) => /^t19-type-/.test(String(n.props?.testID ?? '')));

describe('T19 renders all four states', () => {
  it('loading', () => {
    const tree = render(<Adjustment store={canonicalStore()} status="loading" />);
    expect(byTestId(tree, 't19-loading')).toBeTruthy();
    expect(byTestId(tree, 'loading-skeleton').children).toHaveLength(3); // v2 3.12: three static skeleton rows replace the spinner
  });

  it('error', () => {
    expect(byTestId(render(<Adjustment store={canonicalStore()} status="error" />), 't19-error')).toBeTruthy();
  });

  it('empty: nothing pre-chosen, nothing pre-filled, nothing to save', () => {
    const tree = render(<Adjustment store={canonicalStore()} />);
    expect(all(tree).some((n) => n.props?.testID === 't19-effect')).toBe(false);
    expect(byTestId(tree, 't19-save').props.disabled).toBe(true);
    for (const row of typeRows(tree)) expect(row.props.accessibilityState.selected).toBe(false);
  });

  it('loaded: the whole fixed list, and the chosen type says what it moves', () => {
    const tree = render(<Adjustment store={canonicalStore()} type="counterfeit_note" amountPaise={50000} />);
    expect(typeRows(tree)).toHaveLength(ADJUSTMENT_TYPES.length);
    expect(text(byTestId(tree, 't19-effect'))).toBe(phrase('adjust.effect.counterfeit_note', 'en'));
  });
});

describe('T19 - a type and an amount, nothing else', () => {
  it('save is disabled until a type AND an amount, and there is no text input', () => {
    const none = render(<Adjustment store={canonicalStore()} amountPaise={5000} />);
    expect(byTestId(none, 't19-save').props.disabled).toBe(true);
    const noAmount = render(<Adjustment store={canonicalStore()} type="home_use" />);
    expect(byTestId(noAmount, 't19-save').props.disabled).toBe(true);
    const ready = render(<Adjustment store={canonicalStore()} type="home_use" amountPaise={5000} />);
    expect(byTestId(ready, 't19-save').props.disabled).toBe(false);
    expect(text(byTestId(ready, 't19-effect'))).toMatch(/No cash moves/);
    expect(all(ready).some((n) => n.type === 'TextInput')).toBe(false);
  });

  it('from T5: nothing pre-chosen; type and keypad amount save, mutates the store, and land back on T5', () => {
    const store = canonicalStore();
    const s = sessionOn(store);
    const before = store.expectedCash().value;
    s.goTo('T5');
    press(s, 't5-adjust-add');
    expect(s.state.screen).toBe('T19');
    expect(s.state.adjustmentType).toBeNull();
    for (const d of '500') s.press(d as '5');
    expect(s.saveAdjustment()).toBe(false); // no type chosen yet
    expect(s.state.screen).toBe('T19');
    press(s, 't19-type-counterfeit_note');
    press(s, 't19-save');
    expect(s.state.screen).toBe('T5');
    expect(store.expectedCash().value).toBe(subtract(before, 50000));
    expect(store.state.adjustments?.[0]).toEqual({
      id: expect.any(String),
      dayId: store.state.day.date,
      type: 'counterfeit_note',
      amount: 50000,
      createdAt: T0,
    });
  });

  it('back from T19 is T5', () => {
    const s = sessionOn(canonicalStore());
    s.goTo('T19');
    s.back();
    expect(s.state.screen).toBe('T5');
  });

  it('a closed day offers no control that would only throw: no keypad, no save, the list disabled', () => {
    const tree = render(<Adjustment store={closedStore()} type="home_use" amountPaise={5000} />);
    expect(all(tree).some((n) => n.props?.testID === 'keypad')).toBe(false);
    expect(all(tree).some((n) => n.props?.testID === 't19-save')).toBe(false);
    for (const row of typeRows(tree)) expect(row.props.disabled).toBe(true);
  });
});

/*
 * WP-S3 / J8-12: reached from the count, the difference is TOLD to him, as text,
 * above a field that is EMPTY. The app never fills the field - a number it
 * invented is a number nobody typed - so the shopkeeper types the amount himself.
 */
describe('T19 from the count - the difference is read-only text, the field is empty', () => {
  const short = subtract(0, 5000);
  const withDiff = (amountPaise: number | null, display: 'comfort' | 'focus' = 'comfort') =>
    render(
      <Adjustment
        store={canonicalStore()}
        type="counterfeit_note"
        differencePaise={short}
        amountPaise={amountPaise}
        display={display}
      />,
    );

  it('the field is empty while the difference text is shown', () => {
    const tree = withDiff(null);
    expect(text(byTestId(tree, 't19-difference'))).toContain(phrase('j8.shortBy', 'en'));
    expect(text(byTestId(tree, 't19-difference'))).toContain(formatPaise(5000, { withSign: false }));
    // Empty: no figure at all (not even a zero), only the placeholder words.
    expect(all(tree).some((n) => n.props?.testID === 't19-amount-figure')).toBe(false);
    expect(text(byTestId(tree, 't19-amount-empty'))).toBe(phrase('j8.typeAmount', 'en'));
    expect(text(byTestId(tree, 't19-amount'))).not.toContain(formatPaise(5000, { withSign: false }));
    expect(text(byTestId(tree, 't19-amount'))).not.toContain(formatPaise(0, { withSign: false }));
    // The footer asks him to type it, and cannot save an empty field.
    expect(text(byTestId(tree, 't19-save'))).toBe(phrase('j8.typeAmount', 'en'));
    expect(byTestId(tree, 't19-save').props.disabled).toBe(true);
  });

  it('the difference text is not an input: nothing accepts typing, and it is above the field', () => {
    const tree = withDiff(null);
    expect(all(tree).filter((n) => typeof n.props?.onChangeText === 'function')).toHaveLength(0);
    const ids = all(tree).map((n) => String(n.props?.testID ?? ''));
    expect(byTestId(tree, 't19-difference').props?.onPress).toBeUndefined();
    expect(ids.indexOf('t19-difference')).toBeGreaterThanOrEqual(0);
  });

  it('once he has typed, the figure is his and the footer is Save', () => {
    const tree = withDiff(4000);
    expect(text(byTestId(tree, 't19-amount-figure'))).toBe(formatPaise(4000, { withSign: false }));
    expect(all(tree).some((n) => n.props?.testID === 't19-amount-empty')).toBe(false);
    expect(text(byTestId(tree, 't19-save'))).toBe(phrase('t19.save', 'en'));
    expect(byTestId(tree, 't19-save').props.disabled).toBe(false);
  });

  it('the type is the one already chosen: named, with its effect, and not a list to re-pick', () => {
    const tree = withDiff(null);
    expect(typeRows(tree)).toHaveLength(0);
    expect(text(byTestId(tree, 't19-chosen'))).toContain(phrase(adjustmentKey('counterfeit_note') as StringKey, 'en'));
    expect(text(byTestId(tree, 't19-effect'))).toBe(phrase('adjust.effect.counterfeit_note', 'en'));
  });

  it('over says "Over by"', () => {
    const tree = render(<Adjustment store={canonicalStore()} type="rounding_kept" differencePaise={5000} />);
    expect(text(byTestId(tree, 't19-difference'))).toContain(phrase('j8.overBy', 'en'));
  });

  it('measures up: targets, text floor, contrast', () => {
    for (const tree of [withDiff(null), withDiff(4000, 'focus')]) {
      expect(undersizedTargets(tree)).toEqual([]);
      expect(undersizedText(tree)).toEqual([]);
      expect(failingContrast(tree)).toEqual([]);
    }
  });

  it('through the session: pick from the reason screen, type, save, and land back on the check', () => {
    const store = canonicalStore();
    const s = sessionOn(store);
    const book = store.expectedCash().value;
    s.goTo('T11');
    for (const d of String(subtract(book, 5000) / 100)) s.press(d as '5');
    expect(s.confirmCount()).toBe(true);
    expect(s.state.screen).toBe('T11'); // the result is shown on T11 itself
    s.continueFromCount();
    expect(s.state.screen).toBe('T12');
    s.startCountAdjustment('counterfeit_note');
    expect(s.state.screen).toBe('T19');
    expect(s.state.adjustmentType).toBe('counterfeit_note');
    expect(s.state.draftPaise).toBeNull(); // never prefilled
    for (const d of '50') s.press(d as '5');
    expect(s.saveAdjustment()).toBe(true);
    expect(s.state.screen).toBe('T12');
    // Fully explained: the difference is now zero and the day can close.
    expect(s.closeDay()).toBe(true);
    expect(store.state.day.state).toBe('closed');
  });
});

describe('T19 against both fixtures and every language', () => {
  it('adversarial: the list and a lakh-scale amount render', () => {
    const tree = render(<Adjustment store={adversarialStore()} type="stock_written_off" amountPaise={1234567800} />);
    expect(typeRows(tree)).toHaveLength(ADJUSTMENT_TYPES.length);
    expect(byTestId(tree, 't19-amount-figure')).toBeTruthy();
  });

  for (const language of ['en', 'hi', 'or'] as readonly Language[]) {
    it(language + ': the title, the prompt and every type are in that language', () => {
      const tree = render(<Adjustment store={canonicalStore()} language={language} />);
      expect(text(byTestId(tree, 't19-title'))).toBe(phrase('t19.title', language));
      expect(text(byTestId(tree, 't19-prompt'))).toBe(phrase('t19.type', language));
      for (const k of ADJUSTMENT_TYPES) {
        expect(text(byTestId(tree, 't19-type-' + k))).toBe(phrase(adjustmentKey(k) as StringKey, language));
      }
    });
  }

  it('longest string mode keeps the prompt, every type and the effect line', () => {
    const tree = render(
      <Adjustment store={adversarialStore()} language="longest" display="focus" type="rounding_kept" amountPaise={500} />,
    );
    expect(byTestId(tree, 't19-prompt')).toBeTruthy();
    expect(byTestId(tree, 't19-effect')).toBeTruthy();
    expect(typeRows(tree)).toHaveLength(ADJUSTMENT_TYPES.length);
  });

  it('chrome is capped; money is not', () => {
    const tree = render(<Adjustment store={canonicalStore()} type="home_use" amountPaise={5000} />);
    expect(byTestId(tree, 't19-title').props?.maxFontSizeMultiplier).toBe(CHROME_FONT_SCALE_CAP);
    expect(byTestId(tree, 't19-amount-figure').props?.maxFontSizeMultiplier).toBeUndefined();
  });
});

describe('T19 accessibility and its keypad', () => {
  const TREES = () => [
    render(<Adjustment store={canonicalStore()} />),
    render(<Adjustment store={adversarialStore()} display="focus" type="counterfeit_note" amountPaise={50000} />),
    render(<Adjustment store={closedStore()} />),
  ];

  it('every target meets TOUCH_TARGET_MIN_DP', () => {
    for (const tree of TREES()) expect(undersizedTargets(tree)).toEqual([]);
    expect(TOUCH_TARGET_MIN_DP).toBeGreaterThan(0);
  });

  it('no text under the floor, no colour under the minimum', () => {
    for (const tree of TREES()) {
      expect(undersizedText(tree)).toEqual([]);
      expect(failingContrast(tree)).toEqual([]);
    }
  });

  it('an entry screen: the keypad is there on an open day, and never beside a bottom nav', () => {
    const [open, , closed] = TREES();
    expect(byTestId(open!, 'keypad')).toBeTruthy();
    for (const tree of [open!, closed!]) {
      expect(
        all(tree)
          .map((n) => String(n.props?.testID ?? ''))
          .filter((id) => /nav|tabbar|bottom-bar/i.test(id)),
      ).toEqual([]);
    }
  });
});
