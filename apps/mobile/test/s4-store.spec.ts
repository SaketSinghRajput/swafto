/**
 * WP-S4 · THE STORE'S READS FOR REPORTS, DAY DETAIL AND THE CORRECTION PREVIEW.
 *
 * Every one of them is DERIVED on the call from what was typed (no stored
 * totals), and READING one writes nothing - `revision` does not move.
 *
 * The correction preview is held to the strongest standard there is: what it
 * says will happen is compared with what posting actually does. A preview that
 * disagrees with the post is a promise the book then breaks.
 */
import { describe, it, expect } from 'vitest';
import { historyStore, openHistoryStore as openTodayStore } from '../src/screens/registry.tsx';
import { CANONICAL_DATE } from '@swafto/fixtures';
import { add, addDays, expectedCashBalance, subtract, EntryInputError } from '@swafto/formula-engine';

const yesterday = addDays(CANONICAL_DATE, -1);

describe('dayInput - one earlier day, as the engine reads it', () => {
  it('is that day: its own entries, its own count, nothing from another day', () => {
    const store = historyStore(3);
    const input = store.dayInput(yesterday);
    expect(input).not.toBeNull();
    expect(input!.day.date).toBe(yesterday);
    expect(input!.entries.length).toBeGreaterThan(0);
    expect(input!.entries.every((e) => e.dayId === yesterday)).toBe(true);
    expect(input!.day.countedCash).toBe(store.state.pastDays!.find((d) => d.date === yesterday)!.countedCash);
  });

  it('a date the book does not hold is null, never an empty day', () => {
    expect(historyStore(3).dayInput('2001-01-01')).toBeNull();
  });

  it('reading writes nothing', () => {
    const store = historyStore(3);
    const r = store.revision;
    store.dayInput(yesterday);
    store.closedDayInputs(addDays(CANONICAL_DATE, -30), CANONICAL_DATE);
    store.correctionPreview('h1-c-08', 15000);
    expect(store.revision).toBe(r);
  });
});

describe('closedDayInputs - the closed days of a period, oldest first', () => {
  it('only closed days, only inside the range, ends included', () => {
    const store = historyStore(10);
    const days = store.closedDayInputs(addDays(CANONICAL_DATE, -3), CANONICAL_DATE);
    // three earlier days and today, which historyStore closed
    expect(days.map((d) => d.day.date)).toEqual([
      addDays(CANONICAL_DATE, -3),
      addDays(CANONICAL_DATE, -2),
      addDays(CANONICAL_DATE, -1),
      CANONICAL_DATE,
    ]);
    expect(days.every((d) => d.day.state === 'closed')).toBe(true);
  });

  it('an open day is not a closed day', () => {
    const store = openTodayStore();
    expect(store.closedDayInputs(CANONICAL_DATE, CANONICAL_DATE)).toEqual([]);
  });
});

describe('correctionPreview - what posting will do, before it is posted (NAV-20, N32, O-10)', () => {
  it('today closed: posted on the next business day, held, and the supplier balance before and after', () => {
    const store = historyStore(3);
    const p = store.correctionPreview('h1-c-08', 15000);
    expect(p.postedOn).toBe(addDays(CANONICAL_DATE, 1));
    expect(p.held).toBe(true);
    expect(p.original.dayId).toBe(yesterday);
    expect(p.entry.amount).toBe(15000);
    expect(p.section).toEqual({ before: 0, after: 15000 });
    // No day is open to hold a cash figure: the preview does not invent one.
    expect(p.cash).toBeNull();
    const owed = store.partyBalance('p-wholesale');
    expect(p.party).toEqual({ partyId: 'p-wholesale', before: owed, after: add(owed, 15000) });
    expect(store.postCorrection({ id: 'x1', originalId: 'h1-c-08', amount: 15000 })).toBe('held');
  });

  it('today open: posted today, and every before/after is what the post then shows', () => {
    const store = openTodayStore();
    const p = store.correctionPreview('h1-c-08', 15000);
    expect(p.postedOn).toBe(CANONICAL_DATE);
    expect(p.held).toBe(false);
    expect(p.section.before).toBe(store.sectionTotal('purchase'));
    // a credit purchase moves no cash (D2)
    expect(p.cash).toEqual({ before: store.expectedCash().value, after: store.expectedCash().value });
    expect(store.postCorrection({ id: 'x2', originalId: 'h1-c-08', amount: 15000 })).toBe('recorded');
    expect(store.sectionTotal('purchase')).toBe(p.section.after);
    expect(store.partyBalance('p-wholesale')).toBe(p.party!.after);
  });

  it('a cash correction moves the book cash by exactly its amount, and the post agrees', () => {
    const store = openTodayStore();
    const p = store.correctionPreview('h1-c-10', 2000);
    expect(p.party).toBeNull();
    expect(p.cash!.after).toBe(subtract(p.cash!.before, 2000));
    store.postCorrection({ id: 'x3', originalId: 'h1-c-10', amount: 2000 });
    expect(expectedCashBalance(store.input).value).toBe(p.cash!.after);
  });

  it('refuses now what the post would refuse', () => {
    expect(() => openTodayStore().correctionPreview('h1-c-08', 0)).toThrow(EntryInputError);
    expect(() => openTodayStore().correctionPreview('nope', 100)).toThrow();
  });
});

describe('correctionsOf - the live corrections of a closed day, wherever they landed', () => {
  it('is empty before, and holds the posted correction after - on the day it names, not the day it landed', () => {
    const store = openTodayStore();
    expect(store.correctionsOf(yesterday)).toEqual([]);
    store.postCorrection({ id: 'x4', originalId: 'h1-c-08', amount: 15000 });
    const found = store.correctionsOf(yesterday);
    expect(found.map((e) => [e.id, e.dayId, e.refersToEntryId, e.amount])).toEqual([['x4', CANONICAL_DATE, 'h1-c-08', 15000]]);
    expect(store.correctionsOf(CANONICAL_DATE)).toEqual([]);
  });
});
