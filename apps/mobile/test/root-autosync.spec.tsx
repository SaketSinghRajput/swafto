/**
 * D-1: Root really starts native autosync (real AppState, real fetch, the app's
 * base URL) once the Host exists, and stops it on unmount. Root cannot be
 * rendered here (react-native), so, like the other Root checks, this reads it.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const root = readFileSync(new URL('../src/platform/Root.tsx', import.meta.url), 'utf8');

describe('Root wires D-1 autosync', () => {
  it('starts it with the real AppState, fetch and base URL', () => {
    expect(root).toMatch(/startNativeAutoSync\(host,\s*\{[^}]*appState:\s*AppState[^}]*fetch:[^}]*baseUrl:\s*apiBaseUrl\(\)/s);
  });
  it('stops it in the effect cleanup', () => {
    const cleanup = root.slice(root.indexOf('return () => {', root.indexOf('startNativeAutoSync(host')));
    expect(cleanup.slice(0, 300)).toMatch(/stopAutoSync\(\)/);
  });
});
