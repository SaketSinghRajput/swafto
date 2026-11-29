/**
 * THE SAVED LINE (WP-S0): every kind, the four supplier-payment cases, three
 * languages, and no key missing. The J6-04 defect was a confirmation that said
 * "Saved ₹200.00." and nothing else; each case below asserts the sentence names
 * what the engine says it did, and no figure that was not passed in.
 */
import { describe, it, expect } from 'vitest';
import { formatPaise, duesByAge, type Entry } from '@swafto/formula-engine';
import { savedLine, owedTo, SavedLine, type SavedLineInput } from './SavedLine.tsx';
import { STRINGS, type StringKey } from '../i18n/strings.ts';
import { render, byTestId, text } from '../../test/render.tsx';

const rs = (paise: number): string => formatPaise(paise as never);
const LANGS = ['en', 'hi', 'or'] as const;

describe('savedLine · one sentence per kind (en)', () => {
  const en = (i: SavedLineInput) => savedLine(i, 'en');

  it('purchase on credit: owed to the supplier, nothing from the drawer', () => {
    expect(en({ kind: 'purchase', amount: 45000 as never, mode: 'udhar', party: 'Biswal Wholesale' })).toBe(
      'Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer.',
    );
  });
  it('purchase in cash: says it came from the drawer', () => {
    expect(en({ kind: 'purchase', amount: 45000 as never, mode: 'cash', party: 'Biswal Wholesale' })).toBe(
      'Saved ₹450.00 bought from Biswal Wholesale, paid from the drawer.',
    );
    expect(en({ kind: 'purchase', amount: 45000 as never, mode: 'cash' })).toBe(
      'Saved ₹450.00 bought, paid from the drawer.',
    );
  });
  it('purchase by UPI or Other: says it is not in the drawer', () => {
    expect(en({ kind: 'purchase', amount: 20000 as never, mode: 'upi' })).toBe('Saved ₹200.00 (UPI, not in the drawer).');
    expect(en({ kind: 'purchase', amount: 20000 as never, mode: 'other' })).toBe('Saved ₹200.00 (not in the drawer).');
  });
  it('sale: cash plain, UPI and Other not in the drawer', () => {
    expect(en({ kind: 'sale', amount: 20000 as never, mode: 'cash' })).toBe('Saved ₹200.00.');
    expect(en({ kind: 'sale', amount: 20000 as never, mode: 'upi' })).toBe('Saved ₹200.00 (UPI, not in the drawer).');
    expect(en({ kind: 'sale', amount: 20000 as never, mode: 'other' })).toBe('Saved ₹200.00 (not in the drawer).');
  });
  it('udhar, collect, expense, money you took', () => {
    expect(en({ kind: 'udhar', amount: 30000 as never, party: 'Ramesh' })).toBe(
      'Saved ₹300.00 owed by Ramesh, nothing in the drawer.',
    );
    expect(en({ kind: 'collect', amount: 30000 as never, party: 'Ramesh' })).toBe('Saved ₹300.00 for Ramesh.');
    expect(en({ kind: 'expense', amount: 5000 as never, mode: 'cash' })).toBe('Saved ₹50.00.');
    expect(en({ kind: 'took', amount: 500000 as never })).toBe(
      'Saved ₹5,000.00. Not an expense. Not counted against profit.',
    );
  });
});

describe('savedLine · supplier payment against what is owed (engine facts passed in)', () => {
  const pay = (amount: number, owedBefore: number) =>
    savedLine({ kind: 'supplierPay', amount: amount as never, owedBefore: owedBefore as never, party: 'Biswal' }, 'en');

  it('within: settles the whole amount, no advance', () => {
    expect(pay(10000, 45000)).toBe('Saved ₹100.00. Settles ₹100.00 of the ₹450.00 you owe Biswal.');
  });
  it('exactly what is owed counts as within', () => {
    expect(pay(45000, 45000)).toBe('Saved ₹450.00. Settles ₹450.00 of the ₹450.00 you owe Biswal.');
  });
  it('excess: an advance for the excess only', () => {
    expect(pay(50000, 45000)).toBe(
      'Saved ₹500.00. Settles ₹450.00 of the ₹450.00 you owe Biswal, and an advance of ₹50.00.',
    );
  });
  it('none owed: the whole amount is an advance', () => {
    expect(pay(10000, 0)).toBe('Saved ₹100.00. You owe Biswal nothing, so this is an advance of ₹100.00.');
  });
});

describe('owedTo · reads the engine duesByAge fact, never computes one', () => {
  const entry = (id: string, section: string, amount: number, partyId: string, day: string): Entry =>
    ({ id, dayId: day, section, amount, mode: section === 'purchase' ? 'udhar' : 'cash', partyId, source: 'manual', createdAt: day + 'T10:00:00.000Z' }) as unknown as Entry;
  const entries = [entry('e1', 'purchase', 45000, 'sup-1', '2026-11-01')];

  it('returns the party amount, and 0 for a party with nothing open', () => {
    const dues = duesByAge(entries, 'supplier', '2026-11-10');
    expect(owedTo(dues, 'sup-1')).toBe(45000);
    expect(owedTo(dues, 'sup-2')).toBe(0);
  });
});

describe('savedLine · three languages, no missing keys', () => {
  const ALL: SavedLineInput[] = [
    { kind: 'purchase', amount: 45000 as never, mode: 'udhar', party: 'P' },
    { kind: 'purchase', amount: 45000 as never, mode: 'cash', party: 'P' },
    { kind: 'purchase', amount: 45000 as never, mode: 'cash' },
    { kind: 'purchase', amount: 45000 as never, mode: 'upi' },
    { kind: 'sale', amount: 45000 as never, mode: 'cash' },
    { kind: 'sale', amount: 45000 as never, mode: 'upi' },
    { kind: 'sale', amount: 45000 as never, mode: 'other' },
    { kind: 'udhar', amount: 45000 as never, party: 'P' },
    { kind: 'collect', amount: 45000 as never, party: 'P' },
    { kind: 'expense', amount: 45000 as never, mode: 'cash' },
    { kind: 'took', amount: 45000 as never },
    { kind: 'supplierPay', amount: 10000 as never, owedBefore: 45000 as never, party: 'P' },
    { kind: 'supplierPay', amount: 50000 as never, owedBefore: 45000 as never, party: 'P' },
    { kind: 'supplierPay', amount: 10000 as never, owedBefore: 0 as never, party: 'P' },
  ];

  it('every kind renders in en, hi and or with every placeholder filled', () => {
    for (const input of ALL) {
      for (const lang of LANGS) {
        const out = savedLine(input, lang);
        expect(out.trim().length, JSON.stringify(input) + lang).toBeGreaterThan(0);
        expect(out, JSON.stringify(input) + lang).not.toMatch(/[{}]/);
        expect(out, JSON.stringify(input) + lang).toContain(rs(input.amount));
        if ('party' in input && input.party !== undefined) expect(out).toContain(input.party);
      }
    }
  });

  it('every S0 key has all three languages, non-empty, and the pseudo-locale resolves', () => {
    const keys = (Object.keys(STRINGS) as StringKey[]).filter((k) => /^(tile|sup|ledger|saved|syncState)\./.test(k));
    expect(keys.length).toBeGreaterThanOrEqual(35);
    for (const k of keys) {
      for (const lang of LANGS) {
        expect(STRINGS[k][lang === 'or' ? 'or' : lang].trim().length, k + lang).toBeGreaterThan(0);
      }
    }
    expect(savedLine(ALL[0]!, 'longest')).toContain('P');
  });

  it('the Odia and Hindi sentences name the party in every supplier-payment case', () => {
    for (const lang of ['hi', 'or'] as const) {
      for (const input of ALL.filter((i) => i.kind === 'supplierPay')) {
        expect(savedLine(input, lang), lang).toContain('P');
      }
    }
  });
});

describe('<SavedLine> component', () => {
  it('draws the sentence as body copy under the given testID', () => {
    const tree = render(
      <SavedLine testID="saved" input={{ kind: 'sale', amount: 20000 as never, mode: 'cash' }} language="en" />,
    );
    expect(text(byTestId(tree, 'saved'))).toBe('Saved ₹200.00.');
  });
});
