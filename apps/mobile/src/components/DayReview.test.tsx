/**
 * THE REVIEW PARTS OF CLOSING THE DAY (WP-S3): Money out with its parts, and the
 * Details disclosure.
 *
 * The property that matters is arithmetic a shopkeeper can do on his fingers: the
 * parts he is shown add up to the Money out figure he is shown. The test adds them
 * itself, from the section totals, rather than trusting the component's own sum.
 */
import { describe, it, expect } from 'vitest';
import { MoneyOutLine, Details, moneyOutParts, moneyOutPartsOf } from './DayReview.tsx';
import { canonicalStore, emptyStore } from '../screens/registry.tsx';
import { DayClosed } from '../screens/T14.tsx';
import { render, all, byTestId, text } from '../../test/render.tsx';
import { undersizedTargets, undersizedText, failingContrast } from '../../test/a11y.tsx';
import { CANONICAL_DATE } from '@swafto/fixtures';
import { add, formatPaise, type Entry } from '@swafto/formula-engine';
import { phrase, strings, type Language } from '../i18n/strings.ts';
import { tokens } from '../theme/tokens.ts';
import { View } from '@swafto/ui';

const cash = (id: string, section: Entry['section'], amount: number): Entry =>
  ({
    id,
    dayId: CANONICAL_DATE,
    section,
    amount,
    mode: 'cash',
    source: 'manual',
    createdAt: CANONICAL_DATE + 'T19:30:00.000Z',
  }) as Entry;

const s = strings('en');

describe('Money out - the parts add up to the total', () => {
  it('a line the engine adds that the screen has no name for is shown, not dropped', () => {
    const figure = {
      value: 1000 + 500 + 700 + 300,
      working: {
        lines: [
          { key: 'working.cash_purchase', amount: 1000 },
          { key: 'working.cash_expenses', amount: 500 },
          { key: 'working.withdrawal_cash', amount: 300 },
          { key: 'working.some_new_cash_line', amount: 700 },
        ],
      },
    };
    const { parts, total } = moneyOutPartsOf(figure);
    expect(total).toBe(2200);
    expect(parts.reduce((a, p) => add(a, p.amount), 0)).toBe(total);
    expect(parts.find((p) => p.key === 'j8.moOth')?.amount).toBe(700);
  });

  it('the parts shown add up to Money out, and the withdrawal is not one of them', () => {
    const store = canonicalStore();
    const { parts, total } = moneyOutParts(store);
    // Only CASH leaves the drawer (D2): a section total counts every mode, so add the cash entries.
    const byHand = store.state.entries
      .filter((e) => e.mode === 'cash' && ['purchase', 'expense', 'party_payment'].includes(e.section))
      .reduce((a, e) => add(a, e.amount), 0);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.reduce((a, p) => add(a, p.amount), 0)).toBe(total);
    expect(total).toBe(byHand);
    // The owner took money out too; that is "Money you took", outside this figure (D3).
    expect(store.sectionTotal('withdrawal')).toBeGreaterThan(0);
    expect(total).not.toBe(add(byHand, store.sectionTotal('withdrawal')));
  });

  it('the line draws each part with its figure, and the closed day shows the same total', () => {
    const store = canonicalStore();
    const { parts, total } = moneyOutParts(store);
    const tree = render(<MoneyOutLine testID="mo" store={store} s={s} />);
    expect(text(byTestId(tree, 'mo'))).toContain(phrase('j8.moLead', 'en'));
    for (const p of parts) {
      expect(text(byTestId(tree, 'mo-' + p.key))).toContain(formatPaise(p.amount, { withSign: false }));
    }
    const closed = render(<DayClosed store={store} />);
    expect(text(byTestId(closed, 't14-money-out'))).toContain(formatPaise(total, { withSign: false }));
    // And every part on that screen is the figure the helper summed.
    for (const p of parts) {
      expect(text(byTestId(closed, 't14-money-out-line-' + p.key))).toContain(
        formatPaise(p.amount, { withSign: false }),
      );
    }
  });

  it('a zero part is not shown; all zero shows no line at all', () => {
    const store = emptyStore();
    store.append(cash('mo-1', 'expense', 15000));
    const { parts, total } = moneyOutParts(store);
    expect(parts.map((p) => p.key)).toEqual(['j8.moExp']);
    expect(total).toBe(15000);
    const tree = render(<MoneyOutLine testID="mo" store={store} s={s} />);
    expect(text(byTestId(tree, 'mo'))).toContain(phrase('j8.moExp', 'en'));
    expect(text(byTestId(tree, 'mo'))).not.toContain(phrase('j8.moPur', 'en'));
    expect(text(byTestId(tree, 'mo'))).not.toContain('+');

    const none = render(
      <View testID="root">
        <MoneyOutLine testID="mo" store={emptyStore()} s={s} />
      </View>,
    );
    expect(all(none).some((n) => n.props?.testID === 'mo')).toBe(false);
    expect(moneyOutParts(emptyStore()).total).toBe(0);
  });

  it('a UPI or udhar payment out is not cash and is not in Money out (D2)', () => {
    const store = emptyStore();
    store.append({ ...cash('mo-2', 'expense', 9000), mode: 'upi' } as Entry);
    expect(moneyOutParts(store)).toEqual({ parts: [], total: 0 });
  });

  for (const language of ['en', 'hi', 'or'] as readonly Language[]) {
    it(language + ': the lead and every part word are in that language', () => {
      const tree = render(<MoneyOutLine testID="mo" store={canonicalStore()} s={strings(language)} />);
      expect(text(byTestId(tree, 'mo'))).toContain(phrase('j8.moLead', language));
      expect(text(byTestId(tree, 'mo'))).toContain(phrase('j8.moPur', language));
    });
  }
});

describe('Details - an arrow that rotates', () => {
  const view = (open: boolean, display: 'comfort' | 'focus' = 'comfort') =>
    render(
      // The contrast check needs a background above the text, as the Shell gives it.
      <View style={{ backgroundColor: tokens(display).color.bg }}>
        <Details testID="dt" s={s} open={open} onToggle={() => {}} display={display}>
          <Details testID="inner" s={s} open={false} onToggle={() => {}} display={display} />
        </Details>
      </View>,
    );

  it('closed: the arrow is not turned and the content is absent; open: turned a quarter and shown', () => {
    const closed = view(false);
    const open = view(true);
    expect(byTestId(closed, 'dt-arrow').props.style.transform).toEqual([{ rotate: '0deg' }]);
    expect(byTestId(open, 'dt-arrow').props.style.transform).toEqual([{ rotate: '90deg' }]);
    expect(all(closed).some((n) => n.props?.testID === 'inner')).toBe(false);
    expect(all(open).some((n) => n.props?.testID === 'inner')).toBe(true);
    expect(byTestId(closed, 'dt-toggle').props.accessibilityState).toEqual({ expanded: false });
    expect(byTestId(open, 'dt-toggle').props.accessibilityState).toEqual({ expanded: true });
  });

  it('a tap reports itself', () => {
    const fired: string[] = [];
    const tree = render(<Details testID="dt" s={s} open={false} onToggle={() => fired.push('t')} />);
    byTestId(tree, 'dt-toggle').props.onPress();
    expect(fired).toEqual(['t']);
  });

  it('measures up: target, text floor, contrast', () => {
    for (const tree of [view(false), view(true, 'focus')]) {
      expect(undersizedTargets(tree)).toEqual([]);
      expect(undersizedText(tree)).toEqual([]);
      expect(failingContrast(tree)).toEqual([]);
    }
  });
});
