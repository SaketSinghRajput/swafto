/**
 * NAV-13 through the real session: the lock row opens the sheet, Back closes
 * the sheet and not the screen under it, and leaving Settings clears it.
 */
import { describe, it, expect } from 'vitest';
import { canonicalStore } from './registry.tsx';
import { Session } from '../app/session.tsx';
import { App } from '../app/App.tsx';
import { render, all, byTestId } from '../../test/render.tsx';

const T0 = '2026-10-26T12:00:00.000Z';
const sessionOn = (): Session => {
  let n = 0;
  return new Session(canonicalStore(), { now: () => T0, newId: () => 'n' + String(++n) });
};
const hasSheet = (s: Session): boolean =>
  all(render(<App session={s} />)).some((n) => n.props?.testID === 's1-lock-sheet');

describe('S1 app-lock sheet in the session', () => {
  it('the row opens it; Back closes the sheet and stays on Settings', () => {
    const s = sessionOn();
    s.goTo('S1');
    expect(hasSheet(s)).toBe(false);
    byTestId(render(<App session={s} />), 's1-app-lock').props.onPress();
    expect(s.state.lockSheet).toBe(true);
    expect(hasSheet(s)).toBe(true);
    expect(s.back()).toBe(true);
    expect(s.state.screen).toBe('S1');
    expect(hasSheet(s)).toBe(false);
  });

  it('leaving Settings clears the sheet', () => {
    const s = sessionOn();
    s.goTo('S1');
    s.openLockSheet();
    s.goTo('S3');
    expect(s.state.lockSheet).toBe(false);
  });

  it('the sheet button closes the sheet and asks the host to change the lock', () => {
    const s = sessionOn();
    s.goTo('S1');
    s.openLockSheet();
    let asked = 0;
    byTestId(render(<App session={s} onToggleAppLock={() => (asked += 1)} />), 's1-lock-sheet-confirm').props.onPress();
    expect(asked).toBe(1);
    expect(s.state.lockSheet).toBe(false);
  });
});
