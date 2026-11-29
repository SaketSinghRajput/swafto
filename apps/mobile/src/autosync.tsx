/**
 * D-1, the last inch: the real triggers for `Host.startAutoSync`.
 *
 * The native shell calls `startNativeAutoSync(host, ...)` once, right after it
 * builds the Host, and calls the returned function on teardown. Everything the
 * platform supplies is passed in (AppState, fetch, timers) so this file imports
 * nothing and a Node test drives it.
 *
 * FOREGROUND is react-native's own AppState: no dependency.
 *
 * ONLINE is a reachability probe, not NetInfo. NetInfo would add a native module
 * to autolink and a licence row, and it reports "connected", which on a shop's
 * patchy mobile data is not the same as "the API answers". The probe asks the
 * real question, runs only while the app is active AND something is queued, and
 * is one tiny GET every 30 s. The retry backoff lives in startAutoSync.
 */
import type { Host } from './host.tsx';

const PROBE_EVERY_MS = 30_000;

export interface AppStateLike {
  readonly currentState: string;
  addEventListener(type: 'change', cb: (state: string) => void): { remove(): void };
}

export interface NativeAutoSyncDeps {
  readonly appState: AppStateLike;
  readonly fetch: (url: string, init: { method: string }) => Promise<{ ok: boolean }>;
  readonly baseUrl: string;
  readonly setTimeout?: (fn: () => void, ms: number) => unknown;
  readonly clearTimeout?: (handle: unknown) => void;
  readonly setInterval?: (fn: () => void, ms: number) => unknown;
  readonly clearInterval?: (handle: unknown) => void;
}

export function startNativeAutoSync(host: Host, d: NativeAutoSyncDeps): () => void {
  const setT = d.setTimeout ?? ((fn, ms) => globalThis.setTimeout(fn, ms));
  const clearT = d.clearTimeout ?? ((h) => globalThis.clearTimeout(h as never));
  const setI = d.setInterval ?? ((fn, ms) => globalThis.setInterval(fn, ms));
  const clearI = d.clearInterval ?? ((h) => globalThis.clearInterval(h as never));

  return host.startAutoSync({
    schedule: setT,
    cancel: clearT,
    onForeground(cb) {
      const sub = d.appState.addEventListener('change', (s) => {
        if (s === 'active') cb();
      });
      return () => sub.remove();
    },
    onOnline(cb) {
      let reachable = false;
      const probe = () => {
        if (d.appState.currentState !== 'active' || host.store.pendingOutbox.length === 0) return;
        d.fetch(d.baseUrl + '/health', { method: 'GET' }).then(
          (r) => {
            if (r.ok && !reachable) cb();
            reachable = r.ok;
          },
          () => {
            reachable = false;
          },
        );
      };
      const tick = setI(probe, PROBE_EVERY_MS);
      return () => clearI(tick);
    },
  });
}
