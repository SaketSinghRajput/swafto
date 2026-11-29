/**
 * T11 CASH CHECK, COUNTING - the §B.6 bar.
 *
 * THE WORKING IS THE SCREEN, so the working is the test. The build map is blunt
 * about it: "Cash check is a reading screen with one input... Treating it as a
 * fifth form is the mistake that turns the most important screen in the product
 * into a data-entry chore." What follows checks that every line of the engine's
 * working reaches the screen with its sign, because a shopkeeper who is short by
 * three hundred rupees needs to see which line to doubt.
 */
import { describe, it, expect } from 'vitest';
import { CashCheck } from './T11.tsx';
import { canonicalStore, adversarialStore, emptyStore } from './registry.tsx';
import { render, all, byTestId, byType, text } from '../../test/render.tsx';
import { undersizedTargets, undersizedText, failingContrast } from '../../test/a11y.tsx';
import { CANONICAL_DATE } from '@swafto/fixtures';
import { formatPaise, subtract, type Entry } from '@swafto/formula-engine';
import { TOUCH_TARGET_MIN_DP, CHROME_FONT_SCALE_CAP } from '@swafto/values';
import { phrase, type Language } from '../i18n/strings.ts';

const sale = (id: string, amount: number): Entry =>
  ({
    id,
    dayId: CANONICAL_DATE,
    section: 'cash_sales',
    amount,
    mode: 'cash',
    source: 'manual',
    createdAt: CANONICAL_DATE + 'T19:30:00.000Z',
  }) as Entry;

const workingRows = (tree: ReturnType<typeof render>) =>
  all(tree).filter((n) => String(n.props?.testID ?? '').startsWith('t11-working-'));

describe('T11 renders all four states', () => {
  it('loading', () => {
    const tree = render(<CashCheck store={canonicalStore()} status="loading" />);
    expect(byTestId(tree, 't11-loading')).toBeTruthy();
    expect(byTestId(tree, 'loading-skeleton').children).toHaveLength(3); // v2 3.12: three static skeleton rows replace the spinner
  });

  it('error', () => {
    expect(
      byTestId(render(<CashCheck store={canonicalStore()} status="error" />), 't11-error'),
    ).toBeTruthy();
  });

  it('loaded: the working, line by line', () => {
    const store = canonicalStore();
    // WP-S3: the working is read AFTER the count is saved (the count is blind).
    const tree = render(<CashCheck store={store} savedPaise={100} />);
    expect(workingRows(tree)).toHaveLength(store.expectedCash().working.lines.length);
    expect(workingRows(tree).length).toBeGreaterThan(0);
  });

  it('an empty shop still shows a working - the opening cash line is one', () => {
    expect(workingRows(render(<CashCheck store={emptyStore()} savedPaise={100} />)).length).toBeGreaterThan(0);
  });
});

describe('the working is the engine working, sign for sign', () => {
  it('every line the engine produced is on the screen, with its own figure', () => {
    const store = canonicalStore();
    const tree = render(<CashCheck store={store} savedPaise={100} />);
    for (const line of store.expectedCash().working.lines) {
      const shown = line.sign === '-' ? subtract(0, line.amount) : line.amount;
      // HT-07: a zero carries no sign (prototype.html `sg`: "+" and "-" only on a non-zero amount).
      const expected = line.amount === 0 ? formatPaise(0) : formatPaise(shown, { withSign: true });
      expect(text(byTestId(tree, 't11-working-' + line.key))).toContain(expected);
    }
  });

  it('HT-07: a zero out-line carries no sign at all - never "-₹0.00", never "+₹0.00"', () => {
    // emptyStore: nothing taken, nothing paid - every out-line is zero.
    const store = emptyStore();
    const tree = render(<CashCheck store={store} savedPaise={100} />);
    const outs = store.expectedCash().working.lines.filter((l) => l.sign === '-');
    expect(outs.length).toBeGreaterThan(0);
    for (const line of outs) {
      expect(line.amount).toBe(0);
      const shown = text(byTestId(tree, 't11-working-' + line.key));
      expect(shown, line.key).toContain(formatPaise(0));
      expect(shown, line.key).not.toContain('-');
      expect(shown, line.key).not.toContain('+');
    }
  });

  it('a subtraction is shown as a subtraction, not as a bare number', () => {
    const store = canonicalStore();
    const tree = render(<CashCheck store={store} savedPaise={100} />);
    const negatives = store
      .expectedCash()
      .working.lines.filter((l) => l.sign === '-' && l.amount !== 0);
    expect(negatives.length).toBeGreaterThan(0);
    for (const line of negatives) {
      // The sign is rendered, always. Colour is additive and never the only signal.
      expect(text(byTestId(tree, 't11-working-' + line.key))).toContain('-');
    }
  });

  it('mutates the store and both the headline and the working move', () => {
    const store = canonicalStore();
    const beforeHead = text(byTestId(render(<CashCheck store={store} savedPaise={100} />), 't11-headline'));
    const beforeLine = text(
      byTestId(render(<CashCheck store={store} savedPaise={100} />), 't11-working-working.cash_sales'),
    );

    store.append(sale('t11-1', 777700));

    const tree = render(<CashCheck store={store} savedPaise={100} />);
    expect(text(byTestId(tree, 't11-headline'))).not.toBe(beforeHead);
    expect(text(byTestId(tree, 't11-working-working.cash_sales'))).not.toBe(beforeLine);
    expect(text(byTestId(tree, 't11-headline'))).toBe(
      formatPaise(store.expectedCash().value, { withSign: false }),
    );
  });

  it('the counted figure is what was typed, and EMPTY (words, no figure) until he types', () => {
    const empty = render(<CashCheck store={canonicalStore()} />);
    expect(text(byTestId(empty, 't11-counted-empty'))).toBe(phrase('j8.typeAmount', 'en'));
    expect(all(empty).some((n) => n.props?.testID === 't11-counted-amount')).toBe(false);
    // A typed zero is a figure; it is not the empty state.
    expect(
      text(byTestId(render(<CashCheck store={canonicalStore()} countedPaise={0} />), 't11-counted-amount')),
    ).toBe(formatPaise(0, { withSign: false }));
    expect(
      text(
        byTestId(
          render(<CashCheck store={canonicalStore()} countedPaise={123400} />),
          't11-counted-amount',
        ),
      ),
    ).toBe(formatPaise(123400, { withSign: false }));
  });
});

describe('T11 against both fixtures and every language', () => {
  it('adversarial: renders the whole working at lakh scale', () => {
    const store = adversarialStore();
    expect(workingRows(render(<CashCheck store={store} savedPaise={100} />))).toHaveLength(
      store.expectedCash().working.lines.length,
    );
  });

  for (const language of ['en', 'hi', 'or'] as readonly Language[]) {
    it(language + ': the title and the working labels are in that language', () => {
      const tree = render(<CashCheck store={canonicalStore()} language={language} savedPaise={100} />);
      expect(text(byTestId(tree, 't11-title'))).toBe(phrase('t11.title', language));
      expect(text(byTestId(tree, 't11-working-working.opening_cash'))).toContain(
        phrase('working.opening_cash', language),
      );
    });
  }

  it('longest string mode keeps every working line', () => {
    const store = adversarialStore();
    expect(
      workingRows(render(<CashCheck store={store} language="longest" display="focus" savedPaise={100} />)),
    ).toHaveLength(store.expectedCash().working.lines.length);
  });

  it('chrome is capped; money is not', () => {
    const tree = render(<CashCheck store={canonicalStore()} savedPaise={100} />);
    expect(byTestId(tree, 't11-title').props?.maxFontSizeMultiplier).toBe(CHROME_FONT_SCALE_CAP);
    expect(byTestId(tree, 't11-headline').props?.maxFontSizeMultiplier).toBeUndefined();
  });
});

describe('T11 accessibility, and the one input it has', () => {
  const TREES = () => [
    render(<CashCheck store={canonicalStore()} />),
    render(<CashCheck store={adversarialStore()} display="focus" />),
    render(<CashCheck store={emptyStore()} countedPaise={5000} />),
    // WP-S3: the saved phase too - the result, its sentence, the UPI line and the button.
    render(<CashCheck store={canonicalStore()} savedPaise={100} />),
    render(<CashCheck store={adversarialStore()} savedPaise={100} display="focus" />),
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

  it('one input means a keypad, and therefore no bottom nav', () => {
    const tree = render(<CashCheck store={canonicalStore()} />);
    expect(byTestId(tree, 'keypad')).toBeTruthy();
    expect(
      all(tree)
        .map((n) => String(n.props?.testID ?? ''))
        .filter((id) => /nav|tabbar|bottom-bar/i.test(id)),
    ).toEqual([]);
  });

  it('the save button is dead until he has counted something', () => {
    const untouched = render(<CashCheck store={canonicalStore()} />);
    expect(byTestId(untouched, 't11-confirm').props?.disabled).toBe(true);

    const counted = render(<CashCheck store={canonicalStore()} countedPaise={100} />);
    expect(byTestId(counted, 't11-confirm').props?.disabled).toBe(false);
  });

  it('the keypad reports keys and the screen writes nothing', () => {
    const store = canonicalStore();
    const pressed: string[] = [];
    const before = store.state.day.countedCash;
    const tree = render(<CashCheck store={store} onKey={(k) => pressed.push(k)} />);
    byTestId(tree, 'keypad-5').props.onPress();
    expect(pressed).toEqual(['5']);
    expect(store.state.day.countedCash).toBe(before);
  });
});

/* ---- USABILITY §4 item 9 - the working list at 2.0x (U-69) ------------- */
describe('USABILITY item 9 - at large text the working list gets the screen', () => {
  it('folded, the keypad is absent and the counted figure is the control that brings it back', () => {
    const asked: boolean[] = [];
    const tree = render(<CashCheck store={canonicalStore()} keypadOpen={false} onKeypad={(o) => asked.push(o)} />);
    expect(all(tree).some((n) => n.props?.testID === 'keypad')).toBe(false);
    const counted = byTestId(tree, 't11-counted');
    expect(counted.props.accessibilityState).toEqual({ expanded: false });
    counted.props.onPress();
    expect(asked).toEqual([true]);
    // The saved phase has no pad at all, so the working list always has the screen.
    const saved = render(<CashCheck store={canonicalStore()} savedPaise={100} keypadOpen={false} />);
    expect(all(saved).filter((n) => String(n.props?.testID ?? '').startsWith('t11-working-')).length).toBe(
      canonicalStore().expectedCash().working.lines.length,
    );
  });

  it('by default the pad is up - at an ordinary size counting stays two taps away', () => {
    const tree = render(<CashCheck store={canonicalStore()} />);
    expect(byTestId(tree, 'keypad')).toBeTruthy();
    expect(byTestId(tree, 't11-counted').props.accessibilityState).toEqual({ expanded: true });
  });
});

/* ---- WP-S3: THE COUNT IS BLIND UNTIL IT IS SAVED ------------------------- */
describe('WP-S3 - the blind count', () => {
  it('never renders the book figure, or any line of its working, before the save', () => {
    const store = canonicalStore();
    const book = formatPaise(store.expectedCash().value, { withSign: false });
    expect(store.expectedCash().value).not.toBe(0);
    // Whatever he has typed so far, the screen has no way to show him the book.
    for (const typed of [null, 100]) {
      const tree = render(<CashCheck store={store} countedPaise={typed} />);
      expect(workingRows(tree)).toHaveLength(0);
      expect(all(tree).some((n) => n.props?.testID === 't11-headline')).toBe(false);
      expect(all(tree).some((n) => n.props?.testID === 't11-result')).toBe(false);
      expect(text(tree)).not.toContain(book);
    }
    // Not even one working line's own figure is drawn.
    const tree = render(<CashCheck store={store} countedPaise={null} />);
    for (const line of store.expectedCash().working.lines) {
      if (line.amount === 0) continue;
      expect(text(tree)).not.toContain(formatPaise(line.amount, { withSign: false }));
    }
  });

  it('asks for the count in words, and the save button says so', () => {
    const tree = render(<CashCheck store={canonicalStore()} countedPaise={5000} />);
    expect(text(byTestId(tree, 't11-intro'))).toBe(phrase('j8.countIntro', 'en'));
    expect(text(byTestId(tree, 't11-confirm'))).toContain(phrase('j8.saveCount', 'en'));
  });

  it('after the save the book appears and the first count is locked: no keypad, no recount', () => {
    const store = canonicalStore();
    const tree = render(<CashCheck store={store} savedPaise={100} />);
    expect(text(byTestId(tree, 't11-headline'))).toBe(
      formatPaise(store.expectedCash().value, { withSign: false }),
    );
    expect(all(tree).some((n) => n.props?.testID === 'keypad')).toBe(false);
    expect(all(tree).some((n) => n.props?.testID === 't11-confirm')).toBe(false);
    expect(all(tree).some((n) => n.props?.testID === 't11-counted')).toBe(false);
    expect(text(byTestId(tree, 't11-result-counted'))).toContain(formatPaise(100, { withSign: false }));
    expect(text(byTestId(tree, 't11-result-counted'))).toContain(phrase('j8.usedForClose', 'en'));
  });

  it('short: says how much, and the button names it; matched: just Continue', () => {
    const store = canonicalStore();
    const book = store.expectedCash().value;
    const short = render(<CashCheck store={store} savedPaise={subtract(book, 5000)} />);
    expect(text(byTestId(short, 't11-sentence'))).toContain(phrase('j8.shortBy', 'en'));
    expect(text(byTestId(short, 't11-sentence'))).toContain(formatPaise(5000, { withSign: false }));
    expect(text(byTestId(short, 't11-continue'))).toContain(formatPaise(5000, { withSign: false }));
    const matched = render(<CashCheck store={store} savedPaise={book} />);
    expect(all(matched).some((n) => n.props?.testID === 't11-sentence')).toBe(false);
    expect(text(byTestId(matched, 't11-continue'))).toBe(phrase('j8.continue', 'en'));
  });

  it('the UPI line never shows a confirmed figure before anything is confirmed', () => {
    const store = canonicalStore();
    const check = store.upiCheck();
    const tree = render(<CashCheck store={store} savedPaise={100} />);
    const line = text(byTestId(tree, 't11-upi-line'));
    if (check.status === 'not_checked') expect(line).toBe(phrase('j8.upiNotYet', 'en'));
    else if (check.status === 'no_upi') expect(line).toBe(phrase('j8.upiNone', 'en'));
    else expect(line).toContain(phrase('j8.upiConfirmed', 'en'));
    // A shop with no UPI is told so, never shown a bare zero.
    const none = render(<CashCheck store={emptyStore()} savedPaise={100} />);
    expect(text(byTestId(none, 't11-upi-line'))).toBe(phrase('j8.upiNone', 'en'));
  });

  it('continue reports itself', () => {
    const fired: string[] = [];
    const tree = render(<CashCheck store={canonicalStore()} savedPaise={100} onContinue={() => fired.push('go')} />);
    byTestId(tree, 't11-continue').props.onPress();
    expect(fired).toEqual(['go']);
  });
});
