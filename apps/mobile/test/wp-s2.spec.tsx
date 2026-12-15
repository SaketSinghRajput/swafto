/**
 * WP-S2 - TODAY AND ENTRIES, end to end through the Session and the App.
 *
 * O-1 hero hidden by default, O-3 no mode preselected, the Supplier tile and its
 * flow (J6), Done / Add another (round 7b), Yesterday (NAV-03).
 */
import { describe, it, expect } from 'vitest';
import { canonicalInput, CANONICAL_PARTIES, CANONICAL_DATE } from '@swafto/fixtures';
import { add, subtract, type Entry } from '@swafto/formula-engine';
import { Session } from '../src/app/session.tsx';
import { App } from '../src/app/App.tsx';
import { Store, memoryPort, type StoreState } from '../src/store/index.ts';
import { FORM_B_COMMITS, FORM_C_PURCHASE_COMMITS } from '../src/screens/entryRoutes.ts';
import { Today } from '../src/screens/T1.tsx';
import { owedTo, savedLine } from '../src/components/SavedLine.tsx';
import { historyStore } from '../src/screens/registry.tsx';
import { render, byTestId, all, text } from './render.tsx';

const T0 = CANONICAL_DATE + 'T19:00:00.000Z';
const supplier = CANONICAL_PARTIES.find((p) => p.kind === 'supplier')!;

const row = (id: string, section: Entry['section'], mode: Entry['mode'], amount: number, partyId?: string): Entry =>
  ({ id, dayId: CANONICAL_DATE, section, amount, mode, source: 'manual', createdAt: T0, ...(partyId ? { partyId } : {}) }) as Entry;

let tick = 0;
const ticking = () => new Date(Date.parse(T0) + 1000 * tick++).toISOString();

function book(entries: Entry[] = []): Session {
  const base = canonicalInput();
  const state: StoreState = {
    shopId: 'shop-canonical',
    day: { ...base.day, state: 'open', openingCash: 100000 },
    entries,
    parties: CANONICAL_PARTIES,
    priorCreditOutstanding: 0,
    priorSupplierOutstanding: 0,
    skippedSections: [],
  };
  let n = 0;
  return new Session(new Store(memoryPort(state), ticking), { now: ticking, newId: () => 'n' + String(++n) });
}
const type = (s: Session, digits: string) => {
  for (const d of digits) s.press(d as '0');
};
const tree = (s: Session) => render(<App session={s} />);
const ids = (s: Session) => all(tree(s)).map((n) => String(n.props?.testID ?? ''));
const owed = (s: Session) => owedTo(s.store.basicReports().supplierDues, supplier.id);

describe('O-1 the hero is hidden by default', () => {
  it('Today opens with the box hidden and shows it on request', () => {
    const s = book();
    s.goTo('T1');
    expect(ids(s)).toContain('t1-box-hidden');
    expect(ids(s)).not.toContain('t1-box-hide');
    byTestId(tree(s), 't1-box-show').props.onPress();
    expect(s.state.boxShown).toBe(true);
    expect(ids(s)).toContain('t1-box-hide');
    byTestId(tree(s), 't1-box-hide').props.onPress();
    expect(s.state.boxShown).toBe(false);
  });

  it('the component itself defaults to hidden', () => {
    const t = render(<Today store={book().store} />);
    expect(all(t).some((n) => n.props?.testID === 't1-box-hidden')).toBe(true);
  });
});

describe('O-3 no payment mode is preselected', () => {
  it('a tile tap opens the sale form with no mode, and Add cannot save', () => {
    const s = book();
    expect(s.openSection('cash_sales', true)).toBe(true);
    expect(s.state.selectedCommit).toBeNull();
    type(s, '50');
    expect(ids(s)).toContain('t7-choose-mode');
    expect(byTestId(tree(s), 't7-commit').props.disabled).toBe(true);
    expect(s.store.state.entries).toHaveLength(0);
  });

  it('choosing a mode enables Add and the line goes away', () => {
    const s = book();
    s.openSection('cash_sales', true);
    type(s, '50');
    byTestId(tree(s), 't7-mode-1').props.onPress();
    expect(s.state.selectedCommit).toBe(1);
    expect(ids(s)).not.toContain('t7-choose-mode');
    expect(byTestId(tree(s), 't7-commit').props.disabled).toBeFalsy();
  });
});

describe('the Supplier tile and flow (J6)', () => {
  it('the picker row carries what is owed from duesByAge', () => {
    const s = book([row('p1', 'purchase', 'udhar', 60000, supplier.id)]);
    expect(s.openSupplier()).toBe(true);
    expect(s.state.screen).toBe('P7');
    expect(owed(s)).toBe(60000);
    expect(text(byTestId(tree(s), 'p7-picker-' + supplier.id + '-amount'))).toContain('600.00');
  });

  it('choosing leads with "You owe X Rs 600.00"', () => {
    const s = book([row('p1', 'purchase', 'udhar', 60000, supplier.id)]);
    s.openSupplier();
    expect(s.chooseSupplier(supplier.id)).toBe(true);
    expect(text(byTestId(tree(s), 'p7-owes-line'))).toBe('You owe ' + supplier.name + ' ₹600.00');
  });

  it('refuses a customer id', () => {
    const s = book();
    s.openSupplier();
    const customer = CANONICAL_PARTIES.find((p) => p.kind === 'customer')!;
    expect(s.chooseSupplier(customer.id)).toBe(false);
    expect(s.state.supplierId ?? null).toBeNull();
  });

  it('Bought: a purchase with the supplier named, no mode, and On credit adds to what is owed', () => {
    const s = book([row('p1', 'purchase', 'udhar', 60000, supplier.id)]);
    s.openSupplier();
    s.chooseSupplier(supplier.id);
    expect(s.supplierBought()).toBe(true);
    expect(s.state.entryPartyId).toBe(supplier.id);
    expect(s.state.selectedCommit).toBeNull();
    type(s, '100');
    const credit = FORM_C_PURCHASE_COMMITS[2]!;
    expect(credit.mode).toBe('udhar');
    expect(s.commit(credit)).not.toBeNull();
    expect(owed(s)).toBe(add(60000, 10000));
  });

  it('Bought with Cash does not change what is owed (D2 is about the drawer, not the ledger)', () => {
    const s = book([row('p1', 'purchase', 'udhar', 60000, supplier.id)]);
    s.openSupplier();
    s.chooseSupplier(supplier.id);
    s.supplierBought();
    type(s, '100');
    expect(s.commit(FORM_C_PURCHASE_COMMITS[0]!)).not.toBeNull();
    expect(owed(s)).toBe(60000);
  });

  it('Paid: an overpayment saves, and the saved line states the excess; no advance prompt', () => {
    const s = book([row('p1', 'purchase', 'udhar', 60000, supplier.id)]);
    s.openSupplier();
    s.chooseSupplier(supplier.id);
    expect(s.supplierPaid()).toBe(true);
    type(s, '700');
    const saved = s.commit(FORM_B_COMMITS[1]!);
    expect(saved).not.toBeNull();
    expect(s.state.advanceConfirm).toBeNull();
    expect(s.state.lastSavedOwedBefore).toBe(60000);
    const sentence = savedLine(
      { kind: 'supplierPay', amount: 70000, party: supplier.name, owedBefore: 60000 },
      'en',
    );
    expect(text(byTestId(tree(s), 't8-saved-line'))).toBe(sentence);
    expect(subtract(70000, 60000)).toBe(10000);
  });

  it('Done returns to Today; Add another keeps the supplier on a Paid form and clears the amount', () => {
    const s = book([row('p1', 'purchase', 'udhar', 60000, supplier.id)]);
    s.openSupplier();
    s.chooseSupplier(supplier.id);
    s.supplierPaid();
    type(s, '100');
    s.commit(FORM_B_COMMITS[1]!);
    expect(ids(s)).toContain('t8-done');
    expect(ids(s)).toContain('t8-add-another');
    s.addAnother();
    expect(s.state.entryPartyId).toBe(supplier.id);
    expect(s.state.draftPaise).toBeNull();
    expect(s.state.lastSavedId ?? null).toBeNull();
    s.done();
    expect(s.state.screen).toBe('T1');
  });

  it('Add another after a plain sale drops the mode', () => {
    const s = book();
    s.openSection('cash_sales', true);
    type(s, '50');
    byTestId(tree(s), 't7-mode-0').props.onPress();
    const r = ids(s);
    expect(r).toContain('t7-commit');
    byTestId(tree(s), 't7-commit').props.onPress();
    expect(s.store.state.entries).toHaveLength(1);
    s.addAnother();
    expect(s.state.selectedCommit).toBeNull();
  });
});

describe('Yesterday (NAV-03)', () => {
  it('openDay opens T15 only for a day this phone holds', () => {
    const store = historyStore(3);
    const s = new Session(store, { now: () => CANONICAL_DATE + 'T12:00:00.000+05:30', newId: () => 'x' });
    const date = (store.state.pastDays ?? [])[0]!.date;
    expect(s.openDay('1999-01-01')).toBe(false);
    expect(s.openDay(date)).toBe(true);
    expect(s.state.screen).toBe('T15');
    expect(s.state.viewDay).toBe(date);
    s.back();
    expect(s.state.screen).toBe('T1');
  });
});
