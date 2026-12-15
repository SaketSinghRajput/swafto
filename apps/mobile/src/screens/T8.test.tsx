/**
 * T8 FORM B - the §B.6 bar.
 *
 * T8 is a DECLARATION over the shared entry form: which sections it lists, which
 * engine figure is its running total, and what its three buttons commit. So this
 * file tests the declaration, and trusts the form - which has its own tests
 * through T7 - to render it.
 *
 * The three directions are the point. Money back from a customer, money out to a
 * supplier, a new sale on credit; all three name a PERSON, which is what makes
 * this form different from Form A.
 */
import { describe, it, expect } from 'vitest';
import { FormB } from './T8.tsx';
import { Store, memoryPort } from '../store/index.ts';
import { visibleLines } from '../components/EntryForm.tsx';
import { canonicalStore, adversarialStore, emptyStore } from './registry.tsx';
import { render, all, byTestId, byType, text } from '../../test/render.tsx';
import { undersizedTargets, undersizedText, failingContrast } from '../../test/a11y.tsx';
import { CANONICAL_DATE, CANONICAL_PARTIES } from '@swafto/fixtures';
import { formatPaise, type Entry } from '@swafto/formula-engine';
import { TOUCH_TARGET_MIN_DP, CHROME_FONT_SCALE_CAP } from '@swafto/values';
import { phrase, type Language } from '../i18n/strings.ts';

const collection = (id: string, amount: number): Entry =>
  ({
    id,
    dayId: CANONICAL_DATE,
    section: 'udhar_collection',
    amount,
    mode: 'cash',
    partyId: CANONICAL_PARTIES[0]!.id,
    source: 'manual',
    createdAt: CANONICAL_DATE + 'T19:30:00.000Z',
  }) as Entry;

const lines = (tree: ReturnType<typeof render>) =>
  all(tree).filter((n) => String(n.props?.testID ?? '').startsWith('t8-line-'));

describe('T8 renders all four states', () => {
  it('loading', () => {
    const tree = render(<FormB store={canonicalStore()} status="loading" />);
    expect(byTestId(tree, 't8-loading')).toBeTruthy();
    expect(byTestId(tree, 'loading-skeleton').children).toHaveLength(3); // v2 3.12: three static skeleton rows replace the spinner
  });

  it('error', () => {
    const tree = render(<FormB store={canonicalStore()} status="error" />);
    expect(byTestId(tree, 't8-error')).toBeTruthy();
    expect(byTestId(tree, 't8-retry')).toBeTruthy();
  });

  it('empty: a shop with no party movements yet', () => {
    expect(byTestId(render(<FormB store={emptyStore()} />), 't8-empty')).toBeTruthy();
  });

  it('loaded: only the three party sections, never a cash sale', () => {
    const store = canonicalStore();
    const tree = render(<FormB store={store} />);
    // HT-04: and only the live segment's side of the book - segment 0 is Collect, a customer's.
    const customers = new Set(store.state.parties.filter((p) => p.kind === 'customer').map((p) => p.id));
    const shown = store.state.entries.filter(
      (e) =>
        ['udhar_collection', 'party_payment', 'udhar_sales'].includes(e.section) &&
        (e.partyId === undefined || customers.has(e.partyId)),
    );
    expect(lines(tree)).toHaveLength(shown.length);
    expect(lines(tree).length).toBeLessThan(store.state.entries.length);
  });
});

/*
 * HT-04 (device test 2026-11-29): "PAY SUPPLIER" LISTED CUSTOMER ENTRIES. The form's
 * list was filtered by section only, and T8 hands it all three party sections, so a
 * customer's collection sat under "Pay supplier". Checked on the data, not the pixels:
 * the entries an entry would be filed against must be the live segment side of the book.
 */
describe('HT-04 - the list shows only the live segment side of the book', () => {
  const supplierPayment = (id: string): Entry =>
    ({ ...collection(id, 7000), section: 'party_payment', partyId: 'p-wholesale' }) as Entry;
  const withBoth = () => {
    const base = emptyStore();
    const store = new Store(memoryPort({ ...base.state, parties: CANONICAL_PARTIES }), () => CANONICAL_DATE + 'T12:00:00.000+05:30');
    store.append(collection('c-1', 5000));
    store.append(supplierPayment('s-1'));
    return store;
  };
  const ids = (tree: ReturnType<typeof render>) =>
    lines(tree).map((n) => String(n.props.testID).replace('t8-line-', ''));

  it('Pay supplier (segment 1) lists the supplier payment and not the customer collection', () => {
    expect(ids(render(<FormB store={withBoth()} selectedCommit={1} />))).toEqual(['s-1']);
  });

  it('Collect (segment 0) lists the customer collection and not the supplier payment', () => {
    expect(ids(render(<FormB store={withBoth()} selectedCommit={0} />))).toEqual(['c-1']);
  });

  it('the data filter itself: kind decides, newest first, cancels never listed', () => {
    const all3 = ['udhar_collection', 'party_payment', 'udhar_sales'];
    const es = [collection('c-1', 1), supplierPayment('s-1'), collection('c-2', 2)];
    const ids2 = (k: 'customer' | 'supplier') =>
      visibleLines(es, all3, k, CANONICAL_PARTIES).map((e) => e.id);
    expect(ids2('customer')).toEqual(['c-2', 'c-1']);
    expect(ids2('supplier')).toEqual(['s-1']);
    const cancel = { ...collection('x', 1), cancelsEntryId: 'c-1' } as Entry;
    expect(visibleLines([cancel], all3, 'customer', CANONICAL_PARTIES)).toEqual([]);
  });

  it('an entry with no party is not hidden by the filter', () => {
    const store = withBoth();
    const { partyId: _drop, ...bare } = collection('n-1', 100) as Entry & { partyId?: string };
    store.append(bare as Entry);
    expect(ids(render(<FormB store={store} selectedCommit={1} />))).toContain('n-1');
  });
});

describe('every figure on T8 is the engine figure', () => {
  it('mutates the store and the headline follows P7', () => {
    const store = canonicalStore();
    const before = text(byTestId(render(<FormB store={store} />), 't8-headline'));

    store.append(collection('t8-1', 100000));

    const after = text(byTestId(render(<FormB store={store} />), 't8-headline'));
    expect(after).not.toBe(before);
    expect(after).toBe(formatPaise(store.primary().p7CreditOutstanding.value, { withSign: false }));
  });

  it('mutates the store and a line appears naming the customer', () => {
    const store = canonicalStore();
    store.append(collection('t8-2', 5000));
    const tree = render(<FormB store={store} />);
    expect(byTestId(tree, 't8-line-t8-2')).toBeTruthy();
    // A party line without the party name is the one that costs money later.
    expect(text(byTestId(tree, 't8-line-t8-2'))).toContain(CANONICAL_PARTIES[0]!.name);
  });

  it('the draft is what was passed, through the one money path', () => {
    const tree = render(<FormB store={canonicalStore()} draftPaise={98765} />);
    expect(text(byTestId(tree, 't8-draft-amount'))).toBe(formatPaise(98765, { withSign: false }));
  });
});

describe('T8 against both fixtures and every language', () => {
  it('adversarial: a long Odia party name is shown whole', () => {
    const store = adversarialStore();
    const tree = render(<FormB store={store} language="or" />);
    const credit = store.state.entries.filter((e) => e.section === 'udhar_sales' && e.partyId);
    expect(credit.length).toBeGreaterThan(0);
    for (const e of credit) {
      const party = store.state.parties.find((p) => p.id === e.partyId);
      if (party) expect(text(tree)).toContain(party.name);
    }
  });

  for (const language of ['en', 'hi', 'or'] as readonly Language[]) {
    it(language + ': the title is in that language', () => {
      // USABILITY item 4: the title is the live job - Collect is the first segment.
      const tree = render(<FormB store={canonicalStore()} language={language} />);
      expect(text(byTestId(tree, 't8-title'))).toBe(phrase('t8.title.collect', language));
    });
  }

  it('longest string mode keeps every line', () => {
    const store = adversarialStore();
    const long = lines(render(<FormB store={store} language="longest" display="focus" />)).length;
    expect(long).toBe(lines(render(<FormB store={store} language="en" />)).length);
  });

  it('chrome is capped; money is not', () => {
    const tree = render(<FormB store={canonicalStore()} />);
    expect(byTestId(tree, 't8-title').props?.maxFontSizeMultiplier).toBe(CHROME_FONT_SCALE_CAP);
    expect(byTestId(tree, 't8-headline').props?.maxFontSizeMultiplier).toBeUndefined();
  });
});

describe('T8 accessibility and its keypad', () => {
  const TREES = () => [
    render(<FormB store={canonicalStore()} />),
    render(<FormB store={adversarialStore()} display="focus" />),
    render(<FormB store={emptyStore()} />),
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

  it('it is an entry screen, so the keypad is present and no bottom nav is', () => {
    const tree = render(<FormB store={canonicalStore()} />);
    expect(byTestId(tree, 'keypad')).toBeTruthy();
    expect(
      all(tree)
        .map((n) => String(n.props?.testID ?? ''))
        .filter((id) => /nav|tabbar|bottom-bar/i.test(id)),
    ).toEqual([]);
  });

  it('the three directions are all offered, and each reports itself', () => {
    const committed: string[] = [];
    /*
     * TWO OF THESE THREE SHARE A PAYMENT MODE, which is exactly why the segment
     * is keyed by index and not by mode: a collection and a payment are both
     * cash and differ only by section. A mode-keyed control would collapse them
     * into one unreachable pair, and the money would land on the wrong side of
     * the ledger with every total on the screen still adding up.
     */
    for (const index of [0, 1, 2]) {
      const tree = render(
        <FormB
          store={canonicalStore()}
          draftPaise={50000}
          selectedCommit={index}
          onCommit={(o) => committed.push(o.section)}
        />,
      );
      expect(byTestId(tree, 't8-mode-' + index).props?.accessibilityState?.selected).toBe(
        true,
      );
      byTestId(tree, 't8-commit').props.onPress();
    }
    expect(committed).toEqual(['udhar_collection', 'party_payment', 'udhar_sales']);
  });

  it('the screen writes nothing itself', () => {
    const store = canonicalStore();
    const before = store.state.entries.length;
    // A LIVE commit key, not a disabled one: the point is that pressing the
    // thing that looks like it writes still does not write. Writing is the
    // caller's, through the parsers.
    const tree = render(<FormB store={store} draftPaise={50000} />);
    byTestId(tree, 't8-commit').props.onPress();
    expect(store.state.entries.length).toBe(before);
  });
});
