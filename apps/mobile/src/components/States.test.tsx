/**
 * THE SYNC WORDING SET (WP-S0): six states, one set of words, three languages.
 * A state that falls through to another state's words, or leaves a placeholder
 * unfilled, is the defect this set exists to prevent.
 */
import { describe, it, expect } from 'vitest';
import { syncWords, SyncBanner, SYNC_LOOK, type SyncState } from './States.tsx';
import { render, byTestId, text } from '../../test/render.tsx';

const SIX: SyncState[] = [
  { state: 'none' },
  { state: 'onServer', lastConfirmed: '10:42' },
  { state: 'sending', n: 3 },
  { state: 'waiting', n: 3 },
  { state: 'failed', n: 3, lastTry: '10:30', nextTry: '10:35' },
  { state: 'refused', n: 2 },
];

describe('syncWords', () => {
  it('English wording of every state, with the numbers and times passed in', () => {
    const w = (s: SyncState) => syncWords(s, 'en');
    expect(w(SIX[0]!)).toEqual({ chip: 'Nothing sent yet', full: 'Nothing sent yet' });
    expect(w(SIX[1]!).full).toBe('On the server · 10:42');
    expect(w(SIX[2]!).full).toBe('Sending 3 now');
    expect(w(SIX[3]!)).toEqual({
      chip: '3 on this phone only',
      full: '3 on this phone only. Will send when there is signal',
    });
    expect(w(SIX[4]!)).toEqual({
      chip: '3 not sent',
      full: '3 not sent. Last try 10:30. Next try 10:35',
    });
    expect(w(SIX[5]!).full).toBe('2 not accepted');
  });

  it('every state in every language is non-empty, filled, and carries its own count or time', () => {
    for (const s of SIX) {
      for (const lang of ['en', 'hi', 'or', 'longest'] as const) {
        const { chip, full } = syncWords(s, lang);
        expect(chip.trim().length, s.state + lang).toBeGreaterThan(0);
        expect(full + chip, s.state + lang).not.toMatch(/[{}]/);
        if ('n' in s) expect(full, s.state + lang).toContain(String(s.n));
        if (s.state === 'onServer') expect(full).toContain('10:42');
        if (s.state === 'failed') expect(full).toContain('10:35');
      }
    }
  });

  it('the six states are said six different ways', () => {
    for (const lang of ['en', 'hi', 'or'] as const) {
      const said = new Set(SIX.map((s) => syncWords(s, lang).full));
      expect(said.size, lang).toBe(6);
    }
  });

  it('only a refusal is drawn as refused; waiting and failed are the calm warning', () => {
    expect(SYNC_LOOK.refused.kind).toBe('refused');
    for (const k of ['none', 'onServer', 'sending', 'waiting', 'failed'] as const) {
      expect(SYNC_LOOK[k].kind).not.toBe('refused');
    }
  });
});

describe('<SyncBanner>', () => {
  it('draws the full sentence of the state in the banner', () => {
    const tree = render(<SyncBanner testID="sb" sync={SIX[4]!} language="en" />);
    expect(text(byTestId(tree, 'sb-text'))).toBe('3 not sent. Last try 10:30. Next try 10:35');
  });
});
