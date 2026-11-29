/**
 * P7 SUPPLIER - the eight-child bar, plus what P7 alone decides: the figure it
 * leads with comes from the engine's `duesByAge`, and neither door picks a mode.
 */
import { describe, it, expect } from 'vitest';
import { Supplier } from './P7.tsx';
import { canonicalStore, adversarialStore } from './registry.tsx';
import { owedTo } from '../components/SavedLine.tsx';
import { render, all, byTestId, text } from '../../test/render.tsx';
import { undersizedTargets, undersizedText, failingContrast } from '../../test/a11y.tsx';
import { formatPaise, add, subtract, type Entry } from '@swafto/formula-engine';
import { TOUCH_TARGET_MIN_DP } from '@swafto/values';
import { phrase, type Language } from '../i18n/strings.ts';
import { CANONICAL_DATE } from '@swafto/fixtures';

const SUPPLIER = 'p-wholesale';
const advSupplier = () => adversarialStore().state.parties.find((p) => p.kind === 'supplier');
const owed = (store: ReturnType<typeof canonicalStore>, id: string) =>
  owedTo(store.basicReports().supplierDues, id);

const line = (id: string, section: Entry['section'], amount: number, mode: Entry['mode']): Entry =>
  ({
    id,
    dayId: CANONICAL_DATE,
    section,
    amount,
    mode,
    partyId: SUPPLIER,
    source: 'manual',
    createdAt: `${CANONICAL_DATE}T18:30:00.000Z`,
  }) as Entry;

describe('P7 renders all four states', () => {
  it('loading', () => {
    const tree = render(<Supplier store={canonicalStore()} status="loading" />);
    expect(byTestId(tree, 'p7-loading')).toBeTruthy();
    expect(byTestId(tree, 'loading-skeleton').children).toHaveLength(3);
  });

  it('error offers a way back', () => {
    const tree = render(<Supplier store={canonicalStore()} status="error" />);
    expect(byTestId(tree, 'p7-error')).toBeTruthy();
    expect(byTestId(tree, 'p7-retry')).toBeTruthy();
  });

  it('empty: a supplier who owes nothing reads "owes nothing", not a stored zero', () => {
    const store = canonicalStore();
    const paid = store.state.parties.find((p) => p.kind === 'supplier' && owed(store, p.id) === 0);
    const id = paid?.id ?? SUPPLIER;
    if (paid === undefined) {
      // No paid-up supplier in the canonical shop: clear this one with a payment.
      store.append(line('p7-clear', 'party_payment', owed(store, SUPPLIER), 'cash'));
    }
    const tree = render(<Supplier store={store} supplierId={id} />);
    const name = store.state.parties.find((p) => p.id === id)?.name ?? '';
    expect(text(byTestId(tree, 'p7-owes-line'))).toBe(
      phrase('sup.owesNone', 'en').replace('{p}', name),
    );
  });

  it('loaded: the picker lists suppliers, the choice screen leads with the owed sentence', () => {
    const store = canonicalStore();
    const picker = render(<Supplier store={store} />);
    expect(byTestId(picker, 'p7-picker')).toBeTruthy();
    const tree = render(<Supplier store={store} supplierId={SUPPLIER} />);
    const name = store.state.parties.find((p) => p.id === SUPPLIER)?.name ?? '';
    const due = owed(store, SUPPLIER);
    expect(due).toBeGreaterThan(0);
    expect(text(byTestId(tree, 'p7-owes-line'))).toBe(
      phrase('sup.owes', 'en').replace('{p}', name).replace('{x}', formatPaise(due)),
    );
  });
});

describe('P7 mutates the store, and the figure follows it', () => {
  it('a purchase on credit raises what is owed by exactly its amount; a payment lowers it', () => {
    const store = canonicalStore();
    const before = owed(store, SUPPLIER);
    store.append(line('p7-t1', 'purchase', 70000, 'udhar'));
    expect(owed(store, SUPPLIER)).toBe(add(before, 70000));
    const mid = owed(store, SUPPLIER);
    store.append(line('p7-t2', 'party_payment', 20000, 'cash'));
    expect(owed(store, SUPPLIER)).toBe(subtract(mid, 20000));
    const tree = render(<Supplier store={store} supplierId={SUPPLIER} />);
    expect(text(byTestId(tree, 'p7-owes-line'))).toContain(formatPaise(owed(store, SUPPLIER)));
  });

  it('Bought and Paid report intent and write nothing', () => {
    const store = canonicalStore();
    const pressed: string[] = [];
    const rev = store.revision;
    const tree = render(
      <Supplier
        store={store}
        supplierId={SUPPLIER}
        onBought={() => pressed.push('bought')}
        onPaid={() => pressed.push('paid')}
        onChooseAnother={() => pressed.push('another')}
      />,
    );
    byTestId(tree, 'p7-bought').props.onPress();
    byTestId(tree, 'p7-paid').props.onPress();
    byTestId(tree, 'p7-choose-another').props.onPress();
    expect(pressed).toEqual(['bought', 'paid', 'another']);
    expect(store.revision).toBe(rev);
  });

  it('picking a row reports the supplier id', () => {
    const picked: string[] = [];
    const tree = render(<Supplier store={canonicalStore()} onChoose={(id) => picked.push(id)} />);
    byTestId(tree, 'p7-picker-' + SUPPLIER).props.onPress();
    expect(picked).toEqual([SUPPLIER]);
  });
});

describe('P7 offers no payment mode at all', () => {
  it('neither door carries a Cash / UPI / Other choice', () => {
    const ids = all(render(<Supplier store={canonicalStore()} supplierId={SUPPLIER} />)).map((n) =>
      String(n.props?.testID ?? ''),
    );
    expect(ids.filter((id) => /mode|cash|upi/i.test(id))).toEqual([]);
  });
});

describe('P7 in every language, including the adversarial worst case', () => {
  for (const language of ['en', 'hi', 'or'] as readonly Language[]) {
    it(language + ': the buttons are in that language', () => {
      const tree = render(
        <Supplier store={canonicalStore()} supplierId={SUPPLIER} language={language} />,
      );
      expect(text(byTestId(tree, 'p7-bought'))).toContain(phrase('sup.bought', language));
      expect(text(byTestId(tree, 'p7-paid'))).toContain(phrase('sup.paid', language));
    });
  }

  it('the adversarial shop renders its longest supplier name in full', () => {
    const supplier = advSupplier();
    expect(supplier).toBeTruthy();
    const tree = render(
      <Supplier store={adversarialStore()} supplierId={supplier?.id ?? ''} language="or" />,
    );
    expect(text(byTestId(tree, 'p7-owes-line'))).toContain(supplier?.name ?? '#');
  });

  it('longest string mode at the largest type keeps both doors reachable', () => {
    const tree = render(
      <Supplier
        store={adversarialStore()}
        supplierId={advSupplier()?.id ?? ''}
        language="longest"
        display="focus"
      />,
    );
    expect(byTestId(tree, 'p7-bought')).toBeTruthy();
    expect(byTestId(tree, 'p7-paid')).toBeTruthy();
  });
});

describe('P7 accessibility, and it is not an entry screen', () => {
  const TREES = () => [
    render(<Supplier store={canonicalStore()} />),
    render(<Supplier store={canonicalStore()} supplierId={SUPPLIER} />),
    render(<Supplier store={canonicalStore()} supplierId={SUPPLIER} display="focus" language="or" />),
    render(<Supplier store={canonicalStore()} status="error" />),
    render(
      <Supplier
        store={adversarialStore()}
        supplierId={advSupplier()?.id ?? ''}
        language="longest"
        display="focus"
      />,
    ),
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

  it('nothing is typed here, so no keypad', () => {
    const ids = all(render(<Supplier store={canonicalStore()} supplierId={SUPPLIER} />)).map((n) =>
      String(n.props?.testID ?? ''),
    );
    expect(ids.filter((id) => /^keypad/.test(id))).toEqual([]);
  });
});
