/**
 * D-1 wiring: the shell-facing entry really drives Host.startAutoSync with an
 * AppState foreground trigger and a reachability-probe online trigger.
 */
import { describe, it, expect } from 'vitest';
import * as entry from '../src/index.tsx';
import type { Host } from '../src/host.tsx';
import { startNativeAutoSync, type AppStateLike } from '../src/autosync.tsx';

function fakeHost(queued = 1) {
  const seen: { t: any; stopped: boolean } = { t: null, stopped: false };
  const host = {
    store: { pendingOutbox: new Array(queued).fill({}) },
    startAutoSync(t: unknown) {
      seen.t = t;
      return () => {
        seen.stopped = true;
      };
    },
  } as unknown as Host;
  return { host, seen };
}

function fakeAppState(current = 'active') {
  let listener: ((s: string) => void) | null = null;
  const st = {
    currentState: current,
    removed: false,
    addEventListener(_t: 'change', cb: (s: string) => void) {
      listener = cb;
      return {
        remove: () => {
          st.removed = true;
        },
      };
    },
    emit: (s: string) => listener?.(s),
  };
  return st satisfies AppStateLike & { emit(s: string): void };
}

const flush = () => new Promise((r) => setTimeout(r, 0));

describe('startNativeAutoSync', () => {
  it('is exported from the package entry the shell imports', () => {
    expect(entry.startNativeAutoSync).toBe(startNativeAutoSync);
  });

  it('registers with Host.startAutoSync, fires on foreground only, and stops', () => {
    const { host, seen } = fakeHost();
    const app = fakeAppState();
    const stop = startNativeAutoSync(host, {
      appState: app,
      fetch: async () => ({ ok: true }),
      baseUrl: 'http://x',
      setInterval: () => 1,
      clearInterval: () => {},
    });
    expect(seen.t).not.toBeNull();
    let n = 0;
    const off = seen.t.onForeground(() => n++);
    app.emit('background');
    expect(n).toBe(0);
    app.emit('active');
    expect(n).toBe(1);
    off();
    expect(app.removed).toBe(true);
    stop();
    expect(seen.stopped).toBe(true);
  });

  it('online fires on an unreachable-to-reachable edge, not on every probe', async () => {
    const { host, seen } = fakeHost();
    let probe: () => void = () => {};
    let up = false;
    startNativeAutoSync(host, {
      appState: fakeAppState(),
      fetch: async (url) => {
        expect(url).toBe('http://x/health');
        if (!up) throw new Error('net');
        return { ok: true };
      },
      baseUrl: 'http://x',
      setInterval: (fn) => ((probe = fn), 1),
      clearInterval: () => {},
    });
    let n = 0;
    seen.t.onOnline(() => n++);
    probe();
    await flush();
    expect(n).toBe(0);
    up = true;
    probe();
    await flush();
    probe();
    await flush();
    expect(n).toBe(1);
  });

  it('does not probe when backgrounded or when nothing is queued', async () => {
    for (const [state, queued] of [['background', 1], ['active', 0]] as const) {
      const { host, seen } = fakeHost(queued);
      let calls = 0;
      let probe: () => void = () => {};
      startNativeAutoSync(host, {
        appState: fakeAppState(state),
        fetch: async () => (calls++, { ok: true }),
        baseUrl: 'http://x',
        setInterval: (fn) => ((probe = fn), 1),
        clearInterval: () => {},
      });
      seen.t.onOnline(() => {});
      probe();
      await flush();
      expect(calls).toBe(0);
    }
  });
});
