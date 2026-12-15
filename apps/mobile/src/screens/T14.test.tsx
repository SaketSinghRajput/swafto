/**
 * T14 THE DAY, CLOSED - the §B.6 bar.
 *
 * THE WITHDRAWAL IS WHY THIS SCREEN IS SPECIFIED SEPARATELY. D3: money the owner
 * took is not a cost of running the shop, so it is not inside profit - and a
 * summary that quietly folded it in would tell him the shop is doing worse than
 * it is. It is shown plainly, below the profit line, with a sentence saying it
 * was not deducted, because a figure sitting under a total reads as part of it.
 *
 * Nothing here is editable. A closed day is frozen; the correction path is a new
 * entry against today that references this one.
 */
import { describe, it, expect } from 'vitest';
import { DayClosed } from './T14.tsx';
import { canonicalStore, adversarialStore, emptyStore } from './registry.tsx';
import { render, all, byTestId, byType, text } from '../../test/render.tsx';
import { undersizedTargets, undersizedText, failingContrast } from '../../test/a11y.tsx';
import { CANONICAL_DATE } from '@swafto/fixtures';
import { add, formatPaise, subtract, type Entry } from '@swafto/formula-engine';
import { TOUCH_TARGET_MIN_DP, CHROME_FONT_SCALE_CAP } from '@swafto/values';
import { phrase, type Language } from '../i18n/strings.ts';

const withdrawal = (id: string, amount: number): Entry =>
  ({
    id,
    dayId: CANONICAL_DATE,
    section: 'withdrawal',
    amount,
    mode: 'cash',
    source: 'manual',
    createdAt: CANONICAL_DATE + 'T21:00:00.000Z',
  }) as Entry;

describe('T14 renders all four states', () => {
  it('loading', () => {
    const tree = render(<DayClosed store={canonicalStore()} status="loading" />);
    expect(byTestId(tree, 't14-loading')).toBeTruthy();
    expect(byTestId(tree, 'loading-skeleton').children).toHaveLength(3); // v2 3.12: three static skeleton rows replace the spinner
  });

  it('error', () => {
    expect(
      byTestId(render(<DayClosed store={canonicalStore()} status="error" />), 't14-error'),
    ).toBeTruthy();
  });

  it('loaded: the five figures a closed day is about', () => {
    const tree = render(<DayClosed store={canonicalStore()} />);
    for (const id of [
      't14-net-sales',
      't14-purchases',
      't14-expenses',
      't14-credit-outstanding',
      't14-withdrawal',
    ]) {
      expect(byTestId(tree, id), id).toBeTruthy();
    }
  });

  it('a day with nothing in it still closes, and still shows its figures', () => {
    const tree = render(<DayClosed store={emptyStore()} />);
    expect(byTestId(tree, 't14-headline')).toBeTruthy();
    expect(byTestId(tree, 't14-net-sales')).toBeTruthy();
  });
});

describe('D3 - the withdrawal is shown, and it is not inside the profit', () => {
  it('mutates the store with a withdrawal and the profit does not move', () => {
    const store = canonicalStore();
    const before = text(byTestId(render(<DayClosed store={store} />), 't14-headline'));

    store.append(withdrawal('t14-1', 500000));

    const tree = render(<DayClosed store={store} />);
    // Profit is unchanged...
    expect(text(byTestId(tree, 't14-headline'))).toBe(before);
    // ...and the money is still shown, on its own line.
    expect(text(byTestId(tree, 't14-withdrawal'))).toContain(
      formatPaise(store.sectionTotal('withdrawal'), { withSign: false }),
    );
  });

  it('HT-07: a day with nothing taken prints every zero out-line unsigned, never "-₹0.00" or "+₹0.00"', () => {
    // prototype.html `sg`: "A zero carries no sign".
    const tree = render(<DayClosed store={emptyStore()} />);
    for (const id of ['t14-purchases', 't14-expenses', 't14-withdrawal']) {
      const shown = text(byTestId(tree, id));
      expect(shown, id).toContain(formatPaise(0));
      expect(shown, id).not.toContain('-');
      expect(shown, id).not.toContain('+');
    }
  });

  it('the note says it was not deducted, in words', () => {
    const tree = render(<DayClosed store={canonicalStore()} />);
    expect(text(byTestId(tree, 't14-withdrawal-note'))).toBe(phrase('t14.withdrawalNote', 'en'));
  });

  it('every figure is the engine figure', () => {
    const store = canonicalStore();
    const tree = render(<DayClosed store={store} />);
    const p = store.primary();
    expect(text(byTestId(tree, 't14-headline'))).toBe(
      formatPaise(p.estimatedProfit.value, { withSign: false }),
    );
    expect(text(byTestId(tree, 't14-net-sales'))).toContain(
      formatPaise(p.p4NetSales.value, { withSign: false }),
    );
    expect(text(byTestId(tree, 't14-credit-outstanding'))).toContain(
      formatPaise(p.p7CreditOutstanding.value, { withSign: false }),
    );
  });
});

/*
 * HT-09 / HT-05 (device test 2026-11-29): the prototype's closed-day card (J8-16) leads
 * with Counted, Book and "Short by X - Fake note received", before Sales and Money out,
 * and stays when Details is closed. A day closed on a typed adjustment is not "Matched".
 */
describe('T14 - the count, the book and what explained the difference stay in the summary', () => {
  const adjusted = () => {
    const store = canonicalStore();
    store.addAdjustment({
      id: '01890000-0000-7000-8000-a00000000003',
      dayId: store.state.day.date,
      type: 'counterfeit_note',
      amount: 50000,
      createdAt: '2026-07-15T20:00:00.000Z',
    });
    store.close(store.expectedCash().value);
    return store;
  };

  it('with Details closed, the summary carries counted, book and the typed difference', () => {
    const store = adjusted();
    const tree = render(<DayClosed store={store} detailsOpen={false} />);
    const summary = text(byTestId(tree, 't14-summary'));
    const counted = store.state.day.countedCash!;
    expect(summary).toContain(formatPaise(counted, { withSign: false }));
    expect(text(byTestId(tree, 't14-sum-book'))).toContain(formatPaise(add(counted, 50000), { withSign: false }));
    const diff = text(byTestId(tree, 't14-sum-difference'));
    expect(diff).toContain(phrase('j8.shortBy', 'en'));
    expect(diff).toContain(formatPaise(50000, { withSign: false }));
    expect(diff).toContain(phrase('adjustment.counterfeit_note' as never, 'en'));
    expect(diff).not.toContain(phrase('s4.matched', 'en'));
  });

  it('a day that needed nothing says Matched, and one never counted draws no count rows', () => {
    const store = canonicalStore();
    store.close(store.expectedCash().value);
    expect(text(byTestId(render(<DayClosed store={store} detailsOpen={false} />), 't14-sum-difference'))).toContain(
      phrase('s4.matched', 'en'),
    );
    const never = render(<DayClosed store={emptyStore()} detailsOpen={false} />);
    expect(all(never).some((n) => n.props?.testID === 't14-sum-difference')).toBe(false);
  });
});

/*
 * WP-S3 (J8-14 to J8-17): the closed day leads with the profit, Sales, Money out
 * with its parts and what the owner took; the rest sits behind Details.
 */
describe('T14 - Money out with its parts, and Details', () => {
  /** A counted day with one typed adjustment, so every card behind Details exists to be hidden. */
  const countedDay = () => {
    const store = canonicalStore();
    store.addAdjustment({
      id: '01890000-0000-7000-8000-a00000000002',
      dayId: store.state.day.date,
      type: 'counterfeit_note',
      amount: 50000,
      createdAt: '2026-07-15T20:00:00.000Z',
    });
    store.close(store.expectedCash().value);
    return store;
  };
  it('Details closed hides the figure cards and the checks; the summary and withdrawal stay', () => {
    const tree = render(<DayClosed store={countedDay()} detailsOpen={false} />);
    for (const id of ['t14-figures', 't14-cash-check', 't14-upi', 't14-adjust']) {
      expect(all(tree).some((n) => n.props?.testID === id), id).toBe(false);
    }
    for (const id of ['t14-summary', 't14-money-out', 't14-money-out-line', 't14-withdrawal', 't14-details']) {
      expect(byTestId(tree, id), id).toBeTruthy();
    }
    expect(byTestId(tree, 't14-details-arrow').props.style.transform).toEqual([{ rotate: '0deg' }]);
  });

  it('Details open shows them, and the arrow has turned', () => {
    const tree = render(<DayClosed store={countedDay()} detailsOpen />);
    for (const id of ['t14-figures', 't14-cash-check', 't14-upi', 't14-adjust']) expect(byTestId(tree, id), id).toBeTruthy();
    expect(byTestId(tree, 't14-details-arrow').props.style.transform).toEqual([{ rotate: '90deg' }]);
  });

  it('the toggle reports itself', () => {
    const fired: string[] = [];
    const tree = render(<DayClosed store={canonicalStore()} detailsOpen={false} onToggleDetails={() => fired.push('t')} />);
    byTestId(tree, 't14-details-toggle').props.onPress();
    expect(fired).toEqual(['t']);
  });

  it('offers and app lock do not appear on Day closed (decision 18)', () => {
    const ids = all(render(<DayClosed store={canonicalStore()} detailsOpen />)).map((n) => String(n.props?.testID ?? ''));
    expect(ids.filter((id) => /offer|applock|app-lock|lock/i.test(id))).toEqual([]);
  });

  it('a day with no cash paid out has no Money out line, and says Money out as zero in the summary', () => {
    const tree = render(<DayClosed store={emptyStore()} detailsOpen={false} />);
    expect(all(tree).some((n) => n.props?.testID === 't14-money-out-line')).toBe(false);
    expect(text(byTestId(tree, 't14-money-out'))).toContain(formatPaise(0, { withSign: false }));
  });
});

describe('T14 against both fixtures and every language', () => {
  it('adversarial: renders at lakh scale', () => {
    const store = adversarialStore();
    expect(text(byTestId(render(<DayClosed store={store} />), 't14-headline'))).toBe(
      formatPaise(store.primary().estimatedProfit.value, { withSign: false }),
    );
  });

  for (const language of ['en', 'hi', 'or'] as readonly Language[]) {
    it(language + ': the title and the note are in that language', () => {
      const tree = render(<DayClosed store={canonicalStore()} language={language} />);
      expect(text(byTestId(tree, 't14-title'))).toBe(phrase('t14.title', language));
      expect(text(byTestId(tree, 't14-withdrawal-note'))).toBe(
        phrase('t14.withdrawalNote', language),
      );
    });
  }

  it('longest string mode keeps the note and every row', () => {
    const tree = render(<DayClosed store={adversarialStore()} language="longest" display="focus" />);
    expect(byTestId(tree, 't14-withdrawal-note')).toBeTruthy();
    expect(byTestId(tree, 't14-net-sales')).toBeTruthy();
  });

  it('chrome is capped; money is not', () => {
    const tree = render(<DayClosed store={canonicalStore()} />);
    expect(byTestId(tree, 't14-title').props?.maxFontSizeMultiplier).toBe(CHROME_FONT_SCALE_CAP);
    expect(byTestId(tree, 't14-headline').props?.maxFontSizeMultiplier).toBeUndefined();
  });
});

describe('T14 accessibility, and the fact that nothing on it is editable', () => {
  const TREES = () => [
    render(<DayClosed store={canonicalStore()} />),
    render(<DayClosed store={adversarialStore()} display="focus" />),
    render(<DayClosed store={emptyStore()} />),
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

  it('no keypad, no input and no bottom nav - a closed day is frozen', () => {
    const tree = render(<DayClosed store={canonicalStore()} />);
    expect(all(tree).filter((n) => String(n.props?.testID ?? '').startsWith('keypad'))).toEqual([]);
    expect(all(tree).filter((n) => n.type === 'TextInput')).toEqual([]);
    expect(
      all(tree)
        .map((n) => String(n.props?.testID ?? ''))
        .filter((id) => /nav|tabbar|bottom-bar/i.test(id)),
    ).toEqual([]);
  });

  it('there is no action on it that could change a figure', () => {
    const tree = render(<DayClosed store={canonicalStore()} />);
    // WP-S3: the one control is Details, which shows or hides figures and writes nothing.
    expect(all(tree).filter((n) => n.type === 'Pressable').map((n) => n.props?.testID)).toEqual([
      't14-details-toggle',
    ]);
  });
});

describe('HT-23 - a short drawer is the day\u2019s loss, shown beside Estimated Profit', () => {
  it('profit after the cash difference is Estimated Profit less the shortage', () => {
    const store = canonicalStore();
    const expected = store.expectedCash().value;
    expect(expected).toBeGreaterThan(10000);
    store.close(subtract(expected, 10000), 't12.reason.loss');
    const tree = render(<DayClosed store={store} />);
    const profit = store.primary().estimatedProfit.value;
    expect(text(byTestId(tree, 't14-profit-after-cash'))).toContain(
      formatPaise(subtract(profit, 10000), { withSign: false }),
    );
    // The headline is still the sheet's Estimated Profit.
    expect(text(byTestId(tree, 't14-headline'))).toBe(formatPaise(profit, { withSign: false }));
  });
});
