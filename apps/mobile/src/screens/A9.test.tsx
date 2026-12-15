/**
 * A9 BOOK FOUND (J1-07) - what it says in each phase of a restore, and what each button does.
 */
import { describe, it, expect } from 'vitest';
import { BookFound } from './A9.tsx';
import { GetHelp } from './A10.tsx';
import { render, byTestId, text } from '../../test/render.tsx';
import { undersizedTargets, failingContrast } from '../../test/a11y.tsx';
import { phrase, type Language } from '../i18n/strings.ts';
import type { BookState } from '../app/session.tsx';

const book = (over: Partial<BookState> = {}): BookState => ({
  phase: 'found',
  shopName: 'Sharma General Store',
  facts: { entries: 412, last: '2026-10-21' },
  progress: null,
  retryAfterSeconds: null,
  ...over,
});
const progress = { kindIndex: 5, kindCount: 8, rowsRestored: 260 };

describe('A9 Book found', () => {
  it('states the server facts it was given and nothing it was not', () => {
    const t = text(render(<BookFound book={book()} />));
    expect(t).toContain('412');
    expect(t).toContain('Sharma General Store');
    expect(t).not.toMatch(/cannot bring it back/i);
    expect(t).not.toMatch(/₹|%/);
  });

  it('omits the day, rather than inventing one, when the server gave none', () => {
    const tree = render(<BookFound book={book({ facts: { entries: 3, last: null } })} />);
    expect(text(byTestId(tree, 'a9-facts'))).toContain('3');
    expect(text(byTestId(tree, 'a9-facts'))).not.toMatch(/20\d\d/);
  });

  it('the main button restores and "Start a new book" carries its consequence inside it', () => {
    let restored = 0;
    let fresh = 0;
    const tree = render(<BookFound book={book()} onRestore={() => (restored += 1)} onNewBook={() => (fresh += 1)} />);
    byTestId(tree, 'a9-restore').props.onPress();
    byTestId(tree, 'a9-new').props.onPress();
    expect([restored, fresh]).toEqual([1, 1]);
    expect(text(byTestId(tree, 'a9-new-detail'))).toBe(phrase('a9.newWarn', 'en'));
    expect(byTestId(tree, 'a9-new').props.accessibilityLabel).toContain(phrase('a9.newWarn', 'en'));
  });

  it('while restoring: progress is drawn as parts and rows, both buttons that could hurt are disabled', () => {
    const tree = render(<BookFound book={book({ phase: 'restoring', progress })} />);
    expect(text(byTestId(tree, 'a9-step'))).toContain('5');
    expect(text(byTestId(tree, 'a9-step'))).toContain('8');
    expect(text(byTestId(tree, 'a9-saved'))).toContain('260');
    expect(byTestId(tree, 'a9-restore').props.accessibilityState?.disabled).toBe(true);
    expect(byTestId(tree, 'a9-new').props.accessibilityState?.disabled).toBe(true);
    expect(text(tree)).not.toMatch(/%/);
  });

  it('waiting shows the server\'s own seconds, or no figure at all when it gave none', () => {
    const given = text(byTestId(render(<BookFound book={book({ phase: 'waiting', retryAfterSeconds: 30 })} />), 'a9-note'));
    expect(given).toContain('30');
    const none = text(byTestId(render(<BookFound book={book({ phase: 'waiting' })} />), 'a9-note'));
    expect(none).not.toMatch(/\d/);
  });

  it('interrupted and failed offer the same button as a resume, and say so', () => {
    for (const phase of ['interrupted', 'failed'] as const) {
      const tree = render(<BookFound book={book({ phase, progress })} />);
      expect(byTestId(tree, 'a9-restore').props.accessibilityLabel).toBe(phrase('a9.resume', 'en'));
      expect(byTestId(tree, 'a9-note')).toBeTruthy();
      expect(byTestId(tree, 'a9-restore').props.accessibilityState?.disabled).toBeFalsy();
    }
  });

  it('is written in all three languages, and clears contrast and targets in both displays', () => {
    for (const language of ['en', 'hi', 'or'] as Language[]) {
      for (const display of ['comfort', 'focus'] as const) {
        for (const phase of ['found', 'restoring', 'waiting', 'interrupted', 'failed'] as const) {
          const tree = render(
            <BookFound language={language} display={display} book={book({ phase, progress: phase === 'found' ? null : progress, retryAfterSeconds: 30 })} />,
          );
          expect(failingContrast(tree), `${language}/${display}/${phase}`).toEqual([]);
          expect(undersizedTargets(tree), `${language}/${display}/${phase}`).toEqual([]);
        }
      }
    }
  });
});

describe('A10 Get help', () => {
  it('says the grievance officer is not yet published, and invents no contact', () => {
    const tree = render(<GetHelp />);
    expect(byTestId(tree, 'a10-officer-pending')).toBeTruthy();
    const t = text(tree);
    expect(t).not.toMatch(/@|\+?\d{10}|https?:/);
  });

  it('Back goes back', () => {
    let back = 0;
    const tree = render(<GetHelp onBack={() => (back += 1)} />);
    byTestId(tree, 'a10-back').props.onPress();
    byTestId(tree, 'a10-done').props.onPress();
    expect(back).toBe(2);
  });

  it('clears the floors in every language and display', () => {
    for (const language of ['en', 'hi', 'or'] as Language[]) {
      for (const display of ['comfort', 'focus'] as const) {
        const tree = render(<GetHelp language={language} display={display} />);
        expect(failingContrast(tree), `${language}/${display}`).toEqual([]);
        expect(undersizedTargets(tree), `${language}/${display}`).toEqual([]);
      }
    }
  });
});
