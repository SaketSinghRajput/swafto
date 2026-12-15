/**
 * T12 THE DIFFERENCE - the §B.6 bar.
 *
 * ONE RULE, ENFORCED HERE AS WELL AS IN THE STORE AND THE API: a difference
 * cannot be closed without a reason. Three layers, because constraint 3 taught
 * this build that one is not enough - and this layer is the one that has to make
 * the rule VISIBLE, by refusing to offer an action that would be rejected.
 *
 * The copy is checked too. "What do you think happened?" and not "your cash does
 * not match": he is the one who counted, and the app is the one that might be
 * wrong. A screen that accuses him is a screen he stops opening, and then the
 * whole ledger stops being true.
 */
import { describe, it, expect } from 'vitest';
import { CashDifference } from './T12.tsx';
import { canonicalStore, adversarialStore, emptyStore } from './registry.tsx';
import { render, all, byTestId, byType, text } from '../../test/render.tsx';
import { undersizedTargets, undersizedText, failingContrast } from '../../test/a11y.tsx';
import { formatPaise, subtract, add, ADJUSTMENT_TYPES } from '@swafto/formula-engine';
import { TOUCH_TARGET_MIN_DP, CHROME_FONT_SCALE_CAP } from '@swafto/values';
import { phrase, type Language } from '../i18n/strings.ts';

/** A count short of the engine figure by a noticeable amount. */
const shortBy = (expected: number, amount: number) => subtract(expected, amount);

describe('T12 renders all four states', () => {
  it('loading', () => {
    const tree = render(
      <CashDifference store={canonicalStore()} countedPaise={0} status="loading" />,
    );
    expect(byTestId(tree, 't12-loading')).toBeTruthy();
    expect(byTestId(tree, 'loading-skeleton').children).toHaveLength(3); // v2 3.12: three static skeleton rows replace the spinner
  });

  it('error', () => {
    expect(
      byTestId(
        render(<CashDifference store={canonicalStore()} countedPaise={0} status="error" />),
        't12-error',
      ),
    ).toBeTruthy();
  });

  it('loaded: expected, counted, and the gap between them', () => {
    const store = canonicalStore();
    const expected = store.expectedCash().value;
    const counted = shortBy(expected, 30000);
    const tree = render(<CashDifference store={store} countedPaise={counted} />);
    expect(text(byTestId(tree, 't12-expected'))).toContain(
      formatPaise(expected, { withSign: false }),
    );
    expect(text(byTestId(tree, 't12-counted'))).toContain(
      formatPaise(counted, { withSign: false }),
    );
  });

  it('an empty shop can still be counted, and still shows its figures', () => {
    const tree = render(<CashDifference store={emptyStore()} countedPaise={100} />);
    expect(byTestId(tree, 't12-expected')).toBeTruthy();
    expect(byTestId(tree, 't12-headline')).toBeTruthy();
  });
});

describe('the difference is the engine figure, signed', () => {
  it('a short count reads negative', () => {
    const store = canonicalStore();
    const tree = render(
      <CashDifference store={store} countedPaise={shortBy(store.expectedCash().value, 30000)} />,
    );
    expect(text(byTestId(tree, 't12-headline'))).toBe(
      formatPaise(subtract(0, 30000), { withSign: false }),
    );
  });

  it('an over count reads positive', () => {
    const store = canonicalStore();
    const tree = render(
      <CashDifference store={store} countedPaise={add(store.expectedCash().value, 500)} />,
    );
    expect(text(byTestId(tree, 't12-headline'))).toBe(formatPaise(500, { withSign: false }));
  });

  it('mutates the store and the expectation moves, so the gap opens', () => {
    const store = canonicalStore();
    const counted = store.expectedCash().value;
    const before = text(
      byTestId(render(<CashDifference store={store} countedPaise={counted} />), 't12-headline'),
    );

    store.append({
      id: 't12-1',
      dayId: store.state.day.date,
      section: 'cash_sales',
      amount: 25000,
      mode: 'cash',
      source: 'manual',
      createdAt: store.state.day.date + 'T20:00:00.000Z',
    } as never);

    const after = text(
      byTestId(render(<CashDifference store={store} countedPaise={counted} />), 't12-headline'),
    );
    // The count did not change; the expectation did, so the gap opened.
    expect(after).not.toBe(before);
  });
});

describe('a difference cannot be closed without a reason', () => {
  it('the close action is dead while there is a gap and no reason', () => {
    const store = canonicalStore();
    const tree = render(
      <CashDifference store={store} countedPaise={shortBy(store.expectedCash().value, 30000)} />,
    );
    expect(byTestId(tree, 't12-close').props?.disabled).toBe(true);
  });

  it('and comes alive once a reason is given', () => {
    const store = canonicalStore();
    const tree = render(
      <CashDifference
        store={store}
        countedPaise={shortBy(store.expectedCash().value, 30000)}
        reason="gave change from my pocket"
      />,
    );
    expect(byTestId(tree, 't12-close').props?.disabled).toBe(false);
  });

  it('whitespace is not a reason', () => {
    const store = canonicalStore();
    const tree = render(
      <CashDifference
        store={store}
        countedPaise={shortBy(store.expectedCash().value, 30000)}
        reason="   "
      />,
    );
    expect(byTestId(tree, 't12-close').props?.disabled).toBe(true);
  });

  it('a day that balances needs no reason at all', () => {
    const store = canonicalStore();
    const tree = render(
      <CashDifference store={store} countedPaise={store.expectedCash().value} />,
    );
    expect(byTestId(tree, 't12-close').props?.disabled).toBe(false);
  });

  /** Over the book by 500 rupees: the side that still asks for a cause. */
  const over = (store = canonicalStore()) => add(store.expectedCash().value, 50000);

  it('the prompt is a question, never a verdict', () => {
    const store = canonicalStore();
    const tree = render(<CashDifference store={store} countedPaise={over(store)} />);
    const prompt = text(byTestId(tree, 't12-prompt'));
    expect(prompt).toBe(phrase('t12.reasonPrompt', 'en'));
    expect(prompt.toLowerCase()).not.toContain('wrong');
    expect(prompt.toLowerCase()).not.toContain('missing');
  });

  it('choosing "Leave it unexplained" reports its key; choosing an adjustment reports its type', () => {
    const store = canonicalStore();
    const chosen: string[] = [];
    const adjusted: string[] = [];
    const tree = render(
      <CashDifference
        store={store}
        countedPaise={over(store)}
        onChooseReason={(k) => chosen.push(k)}
        onChooseAdjustment={(type) => adjusted.push(type)}
      />,
    );
    byTestId(tree, 't12-reason-t12.reason.unknown').props.onPress();
    byTestId(tree, 't12-adjust-rounding_kept').props.onPress();
    expect(chosen).toEqual(['t12.reason.unknown']);
    expect(adjusted).toEqual(['rounding_kept']);
    expect(text(byTestId(tree, 't12-reason-t12.reason.unknown'))).toContain(phrase('j8.leaveUnexplained', 'en'));
  });

  it('once a reason is chosen the screen is the review: the choices are gone, close is alive, the reason is named', () => {
    const store = canonicalStore();
    const tree = render(<CashDifference store={store} countedPaise={over(store)} reason="t12.reason.unknown" />);
    expect(all(tree).filter((n) => /^t12-(adjust-|reason-t12.)/.test(String(n.props?.testID ?? '')))).toHaveLength(0);
    expect(text(byTestId(tree, 't12-reason-chosen'))).toContain(phrase('j8.leftUnexplained', 'en'));
    expect(byTestId(tree, 't12-close').props?.disabled).toBe(false);
  });

  it('the review states Money out with its parts', () => {
    const store = canonicalStore();
    const tree = render(<CashDifference store={store} countedPaise={store.expectedCash().value} />);
    expect(byTestId(tree, 't12-money-out-line')).toBeTruthy();
  });

  /*
   * THE REASON IS TYPED, FROM A FIXED LIST. Co-founder review 2026-10-22,
   * decision 2. A free-form reason absorbs any discrepancy, and a discrepancy
   * that can always be explained away makes expected-vs-actual - and the Cash
   * Confidence score built on it - mean nothing.
   *
   * The assertion is behavioural rather than a search for a `TextInput`
   * element: anything that accepts typed text accepts a free-form reason,
   * whichever component it happens to be built from.
   */
  it('refuses free text: nothing on the screen accepts typing', () => {
    for (const counted of [0, 999999999]) {
      const tree = render(<CashDifference store={canonicalStore()} countedPaise={counted} />);
      expect(all(tree).filter((n) => typeof n.props?.onChangeText === 'function')).toHaveLength(0);
    }
  });

  /*
   * The causes of a short drawer and a full one are not the same causes, so
   * the lists are not the same list. Offering "forgot a sale" to a man who is
   * short invites him to pick the answer that fits worst.
   */
  it('the explanations depend on the sign, are typed adjustments from the fixed list, and "Leave it unexplained" is always offered', () => {
    const store = canonicalStore();
    const keysFor = (counted: number) =>
      all(render(<CashDifference store={store} countedPaise={counted} />))
        .map((n) => String(n.props?.testID ?? ''))
        .filter((id) => /^t12-(adjust|reason)-/.test(id))
        .map((id) => id.replace('t12-', ''));

    const short = keysFor(0);
    const over = keysFor(add(store.expectedCash().value, 50000));

    // Decision 2: only cash-moving adjustments can explain a cash difference, by sign.
    expect(short).toEqual(['adjust-counterfeit_note', 'adjust-rounding_given', 'reason-t12.reason.unknown']);
    expect(over).toEqual(['adjust-rounding_kept', 'reason-t12.reason.unknown']);
    // A free-form cause ("Loss for the day") would absorb any gap: it is not offered.
    expect([...short, ...over].join()).not.toContain('t12.reason.loss');
    // Every adjustment offered is one of the five on the fixed list.
    for (const id of [...short, ...over].filter((k) => k.startsWith('adjust-'))) {
      expect(ADJUSTMENT_TYPES as readonly string[]).toContain(id.replace('adjust-', ''));
    }
  });
});

describe('T12 against both fixtures and every language', () => {
  it('adversarial: renders at lakh scale', () => {
    expect(
      byTestId(render(<CashDifference store={adversarialStore()} countedPaise={1} />), 't12'),
    ).toBeTruthy();
  });

  for (const language of ['en', 'hi', 'or'] as readonly Language[]) {
    it(language + ': the title and the prompt are in that language', () => {
      const store = canonicalStore();
      const tree = render(
        <CashDifference store={store} countedPaise={add(store.expectedCash().value, 50000)} language={language} />,
      );
      expect(text(byTestId(tree, 't12-title'))).toBe(phrase('t12.title', language));
      expect(text(byTestId(tree, 't12-prompt'))).toBe(phrase('t12.reasonPrompt', language));
      const short = render(<CashDifference store={store} countedPaise={0} language={language} />);
      expect(text(byTestId(short, 't12-prompt'))).toBe(phrase('t12.check.prompt', language));
    });
  }

  it('longest string mode keeps every listed explanation', () => {
    const store = adversarialStore();
    const tree = render(
      <CashDifference
        store={store}
        countedPaise={add(store.expectedCash().value, 50000)}
        language="longest"
        display="focus"
      />,
    );
    expect(
      all(tree).filter((n) => /^t12-(adjust|reason)-/.test(String(n.props?.testID ?? ''))),
    ).toHaveLength(2);
  });

  it('chrome is capped; money is not', () => {
    const tree = render(<CashDifference store={canonicalStore()} countedPaise={0} />);
    expect(byTestId(tree, 't12-title').props?.maxFontSizeMultiplier).toBe(CHROME_FONT_SCALE_CAP);
    expect(byTestId(tree, 't12-headline').props?.maxFontSizeMultiplier).toBeUndefined();
  });
});

describe('T12 accessibility, and the absence of a keypad', () => {
  const TREES = () => [
    render(<CashDifference store={canonicalStore()} countedPaise={0} />),
    render(<CashDifference store={adversarialStore()} countedPaise={1} display="focus" />),
    render(<CashDifference store={canonicalStore()} countedPaise={0} reason="x" />),
  ];

  it('every target meets TOUCH_TARGET_MIN_DP, including the disabled one', () => {
    for (const tree of TREES()) expect(undersizedTargets(tree)).toEqual([]);
    expect(TOUCH_TARGET_MIN_DP).toBeGreaterThan(0);
  });

  it('no text under the floor, no colour under the minimum', () => {
    for (const tree of TREES()) {
      expect(undersizedText(tree)).toEqual([]);
      expect(failingContrast(tree)).toEqual([]);
    }
  });

  it('no keypad - the counting happened on T11, this screen asks why', () => {
    const tree = render(<CashDifference store={canonicalStore()} countedPaise={0} />);
    expect(all(tree).filter((n) => String(n.props?.testID ?? '').startsWith('keypad'))).toEqual([]);
    expect(
      all(tree)
        .map((n) => String(n.props?.testID ?? ''))
        .filter((id) => /nav|tabbar|bottom-bar/i.test(id)),
    ).toEqual([]);
  });

  it('a disabled action announces itself as disabled', () => {
    const store = canonicalStore();
    const tree = render(
      <CashDifference store={store} countedPaise={shortBy(store.expectedCash().value, 30000)} />,
    );
    expect(byTestId(tree, 't12-close').props?.accessibilityState).toEqual({ disabled: true });
  });
});

describe('HT-23 - short in the box: check the payments and the entries, then it is a loss for the day', () => {
  it('a shortage lists both checks before anything can be recorded', () => {
    const tree = render(<CashDifference store={canonicalStore()} countedPaise={0} />);
    expect(text(byTestId(tree, 't12-t12.check.payments'))).toBe(phrase('t12.check.payments', 'en'));
    expect(text(byTestId(tree, 't12-t12.check.entries'))).toBe(phrase('t12.check.entries', 'en'));
    expect(byTestId(tree, 't12-close').props?.disabled).toBe(true);
  });

  /*
   * WP-S3: THE FIRST COUNT IS THE ONE THE CLOSE USES. "Count again" used to sit
   * here; with the book figure already on screen a recount is a way to type the
   * number that makes the gap vanish, which is the very thing the blind count
   * on T11 exists to prevent. The way back is the header, and T11 shows the
   * saved count read-only.
   */
  it('there is no way to count again from here', () => {
    const tree = render(<CashDifference store={canonicalStore()} countedPaise={0} />);
    expect(all(tree).some((n) => n.props?.testID === 't12-recount')).toBe(false);
    expect(all(tree).some((n) => /recount|count again/i.test(String(n.props?.accessibilityLabel ?? '')))).toBe(false);
  });

  /*
   * HT-03 (device test 2026-11-29): THE COPY MUST NOT OFFER WHAT THE SCREEN WITHHOLDS.
   * The second check said "Count the cash in the drawer again" while no recount path
   * exists (decision 18, prototype J8-11: the first count is the count). Every
   * language: a sentence that sends him to count again is a promise the app breaks.
   */
  for (const language of ['en', 'hi', 'or'] as const) {
    it(`a shortage never tells him to count again (${language})`, () => {
      const tree = render(<CashDifference store={canonicalStore()} countedPaise={0} language={language} />);
      const said = all(tree)
        .filter((n) => n.type === 'Text')
        .map((n) => text(n))
        .join(' ');
      expect(said).not.toMatch(/again|recount|फिर से गिन|ପୁଣି ଗଣ/i);
    });
  }

  it('still short and unexplained: leaving it unexplained records that, and then the day can close', () => {
    const chosen: string[] = [];
    const store = canonicalStore();
    const tree = render(<CashDifference store={store} countedPaise={0} onChooseReason={(k) => chosen.push(k)} />);
    byTestId(tree, 't12-reason-t12.reason.unknown').props.onPress();
    expect(chosen).toEqual(['t12.reason.unknown']);
    const closing = render(<CashDifference store={store} countedPaise={0} reason="t12.reason.unknown" />);
    expect(byTestId(closing, 't12-close').props?.disabled).toBe(false);
  });
});
