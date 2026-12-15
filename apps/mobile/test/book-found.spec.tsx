/**
 * J1-07 END TO END - a fresh phone signs in with the number that already has a book on the server, is told
 * what the server holds, restores it through the real pull route, and lands on Today with the same book.
 *
 * The server is the real Fastify app over the in-memory repository, reached by a FetchLike that calls
 * `app.inject`; the phones are real SQLite files. Nothing here is a hand-built reply except the failures a
 * test has to cause on purpose (a dropped connection, a 429).
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Entry } from '@swafto/formula-engine';
import { buildApp } from '../../api/src/app.ts';
import { memoryRepo } from '../../api/src/db/memory.ts';
import { StubSmsPort } from '../../api/src/sms/stub.ts';
import { mintToken } from '../../api/src/auth/tokens.ts';
import { testDeps, KEY, T0 } from '../../api/test/_deps.ts';
import { ApiClient, memoryTokenStore, type Transport } from '../src/net/client.ts';
import { Host, type FetchLike } from '../src/host.tsx';
import { Store } from '../src/store/index.ts';
import { sqlitePort, type Db } from '../src/store/sqlite.ts';
import { bookFacts } from '../src/net/bookFacts.ts';

const SHOP = '11111111-1111-4111-8111-111111111111';
const USER = '22222222-2222-4222-8222-222222222222';
const DEVICE = '33333333-3333-4333-8333-333333333333';
const NUMBER = '9876500001';
const D1 = '2026-09-18';
const D2 = '2026-09-19';
const id = (n: number) => '44444444-4444-4444-8444-' + String(n).padStart(12, '0');

const open = (file: string): Db => {
  const db = new DatabaseSync(file);
  return {
    executeSync(sql, params = []) {
      const st = db.prepare(sql);
      if (/^\s*select/i.test(sql)) return { rows: st.all(...(params as never[])) };
      st.run(...(params as never[]));
      return { rows: [] };
    },
  };
};
const entry = (n: number, dayId: string, amount: number): Entry =>
  ({ id: id(n), dayId, section: 'cash_sales', amount, mode: 'cash', source: 'manual', createdAt: dayId + 'T10:00:0' + (n % 10) + '.000Z' }) as Entry;

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'swafto-j107-'));
});

const memoryStorage = (initial: string | null = null) => {
  let held = initial;
  return { read: () => held, write: (v: string | null) => void (held = v) };
};

interface World {
  readonly sms: StubSmsPort;
  readonly calls: string[];
  /** Make pulls fail (a dropped connection) once this many have been answered; null = never. */
  failPullAfter: number | null;
  /** Answer pulls with a 429 carrying this many seconds, `rateLimitTimes` times in a row; null = no. */
  rateLimit: number | null;
  rateLimitTimes: number;
  readonly fetch: FetchLike;
  readonly oldPhoneStore: Store;
}

async function world(extraEntries = 0): Promise<World> {
  const repo = memoryRepo();
  await repo.createShopAndUser({ shopId: SHOP, userId: USER, phone: '+91' + NUMBER, shopName: 'Seed', language: 'en', now: T0 });
  await repo.registerDevice({ id: DEVICE, userId: USER, shopId: SHOP, platform: 'android', createdAt: T0, lastSeenAt: T0, revokedAt: null });
  const sms = new StubSmsPort();
  const app = buildApp(testDeps({ repo, sms, shopLimits: { push: false, read: false } }));
  const w: World = {
    sms,
    calls: [],
    failPullAfter: null,
    rateLimit: null,
    rateLimitTimes: 1,
    oldPhoneStore: new Store(sqlitePort(open(join(dir, 'old.db')), () => D2)),
    fetch: async (url, init) => {
      const path = url.replace('https://api.example.test', '');
      if (path.startsWith('/v1/sync/pull') && !path.includes('kind=shop')) {
        if (w.failPullAfter !== null && w.calls.filter((c) => c.startsWith('/v1/sync/pull')).length >= w.failPullAfter) {
          throw new Error('connection reset');
        }
        if (w.rateLimit !== null) {
          const seconds = w.rateLimit;
          if (--w.rateLimitTimes <= 0) w.rateLimit = null;
          return { status: 429, text: async () => '{"error":"rate_limited"}', headers: { get: (n) => (n.toLowerCase() === 'retry-after' ? String(seconds) : null) } };
        }
      }
      w.calls.push(path);
      const res = await app.inject({
        method: init.method as 'GET',
        url: path,
        headers: { ...init.headers, 'content-type': 'application/json' },
        ...(init.body === undefined ? {} : { payload: init.body }),
      });
      return { status: res.statusCode, text: async () => res.body, headers: { get: (n) => (res.headers[n.toLowerCase()] as string | undefined) ?? null } };
    },
  } as World;

  // The old phone writes its book and pushes it, as the real client would.
  const old = w.oldPhoneStore;
  old.setShopName('Ma Tarini Store');
  old.setOpeningCash(100000);
  old.append(entry(1, D2, 50000));
  old.append(entry(2, D2, 12300));
  for (let i = 0; i < extraEntries; i++) old.append(entry(100 + i, D2, 10 + i));
  const token = mintToken(KEY, { sub: USER, shop: SHOP, dev: DEVICE, typ: 'access', nowSeconds: Math.floor(Date.parse(T0) / 1000), ttlSeconds: 86_400 });
  const transport: Transport = {
    async send(r) {
      const res = await app.inject({
        method: r.method,
        url: r.path,
        headers: { ...r.headers, 'content-type': 'application/json' },
        ...(r.body === undefined ? {} : { payload: JSON.stringify(r.body) }),
      });
      return { status: res.statusCode, body: res.body ? JSON.parse(res.body) : null };
    },
  };
  const client = new ApiClient(transport, memoryTokenStore({ accessToken: token, refreshToken: 'unused' } as never));
  await client.setShopName('Ma Tarini Store');
  const rows = old.pendingOutbox;
  const r = await client.push(rows);
  expect(r.rejected).toEqual([]);
  return w;
}

/** A brand-new phone: an empty SQLite book, no tokens, signing in with the number that has a book. */
function newPhone(w: World, file = 'new.db') {
  const port = sqlitePort(open(join(dir, file)), () => D2);
  const store = new Store(port);
  const tokens = memoryStorage();
  const host = new Host({
    baseUrl: 'https://api.example.test',
    fetch: w.fetch,
    storage: tokens,
    store,
    now: () => T0,
    newId: () => '5a1e0000-0000-4000-8000-000000000999',
  });
  return { host, store, port, tokens, session: host.session };
}

async function signIn(w: World, h: ReturnType<typeof newPhone>) {
  h.session.goTo('A3');
  for (const k of NUMBER) h.session.pressPhone(k as '0');
  await h.host.sendCode();
  const code = w.sms.forPhone('+91' + NUMBER).at(-1)!.variables[0]!;
  for (const k of code) h.session.pressCode(k as '0');
  await h.host.verifyCode();
}

// Each test builds a whole Fastify app and signs in through it; that is seconds, not milliseconds.
describe('J1-07 Book found, end to end', { timeout: 60_000 }, () => {
  it('signs in, is told what the server holds, restores it, and lands on Today with the same book', async () => {
    const w = await world();
    const h = newPhone(w);
    expect(h.store.state.entries).toEqual([]);

    await signIn(w, h);
    expect(h.session.state.screen).toBe('A9');
    expect(h.session.state.book.phase).toBe('found');
    expect(h.session.state.book.shopName).toBe('Ma Tarini Store');
    expect(h.session.state.book.facts).toEqual({ entries: 2, last: D2 });
    // Looking is not restoring: nothing is on the phone yet.
    expect(h.store.state.entries).toEqual([]);

    await h.host.restoreBook();

    expect(h.session.state.screen).toBe('T1');
    expect(h.store.state.shopName).toBe('Ma Tarini Store');
    const ids = h.store.state.entries.concat(h.store.state.pastEntries ?? []).map((e) => e.id).sort();
    expect(ids).toEqual([id(1), id(2)]);
    expect(h.port.restoreCursor()).toEqual({ kind: 'done', after: null });
    // What was restored is the server's, so none of it is queued to be sent back.
    expect(h.store.pendingOutbox).toEqual([]);
  });

  it('a dropped connection leaves A9 offering a resume, and the second try finishes without duplicates', async () => {
    const w = await world(12);
    const h = newPhone(w);
    await signIn(w, h);
    expect(h.session.state.screen).toBe('A9');

    w.failPullAfter = w.calls.filter((c) => c.startsWith('/v1/sync/pull')).length + 2;
    await h.host.restoreBook();
    expect(h.session.state.screen).toBe('A9');
    expect(h.session.state.book.phase).toBe('interrupted');
    expect(h.store.restoreIncomplete()).toBe(true);

    w.failPullAfter = null;
    await h.host.restoreBook();
    expect(h.session.state.screen).toBe('T1');
    const all = h.store.state.entries.concat(h.store.state.pastEntries ?? []);
    expect(new Set(all.map((e) => e.id)).size).toBe(all.length);
    expect(all.length).toBe(2 + 12);
  });

  /*
   * D4 (98aab42): restore waits out a 429 for the server's own seconds and retries the SAME page, up to 5 in a
   * row; only then does it stop on A9 as `waiting`. Real timers would make this test sit 17s, so only the
   * timeout clock is faked.
   */
  describe('a 429', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it("one 429 is waited out for the server's own seconds, the same page is retried, and he lands on Today", async () => {
      const w = await world();
      const h = newPhone(w);
      await signIn(w, h);
      w.rateLimit = 17;
      const run = h.host.restoreBook();
      await vi.advanceTimersByTimeAsync(16_000);
      expect(h.session.state.screen).toBe('A9'); // 16s of the server's 17 is not enough: it is still waiting
      expect(h.session.state.book.phase).toBe('restoring');
      await vi.advanceTimersByTimeAsync(1_000);
      await run;
      expect(h.session.state.screen).toBe('T1');
      expect(w.rateLimit).toBeNull(); // the 429 really was served
    });

    it('five 429s in a row stop on A9 as a waiting state carrying the server seconds, and resuming succeeds', async () => {
      const w = await world();
      const h = newPhone(w);
      await signIn(w, h);
      w.rateLimit = 17;
      w.rateLimitTimes = 5;
      const run = h.host.restoreBook();
      await vi.advanceTimersByTimeAsync(17_000 * 5);
      await run;
      expect(h.session.state.screen).toBe('A9');
      expect(h.session.state.book.phase).toBe('waiting');
      expect(h.session.state.book.retryAfterSeconds).toBe(17);
      await h.host.restoreBook();
      expect(h.session.state.screen).toBe('T1');
    });
  });

  it('killing the app mid-restore reopens on A9, not on a half-restored Today', async () => {
    const w = await world(12);
    const first = newPhone(w);
    await signIn(w, first);
    w.failPullAfter = w.calls.filter((c) => c.startsWith('/v1/sync/pull')).length + 2;
    await first.host.restoreBook();
    expect(first.store.restoreIncomplete()).toBe(true);

    // Relaunch: same SQLite file, same saved tokens, a new process.
    const port = sqlitePort(open(join(dir, 'new.db')), () => D2);
    const relaunched = new Host({
      baseUrl: 'https://api.example.test',
      fetch: w.fetch,
      storage: first.tokens,
      store: new Store(port),
      now: () => T0,
      newId: () => '5a1e0000-0000-4000-8000-000000000999',
    });
    expect(relaunched.session.state.screen).toBe('A9');
    expect(relaunched.session.state.book.phase).toBe('interrupted');
    w.failPullAfter = null;
    await relaunched.restoreBook();
    expect(relaunched.session.state.screen).toBe('T1');
  });

  it('"Start a new book" goes to setup and restores nothing', async () => {
    const w = await world();
    const h = newPhone(w);
    await signIn(w, h);
    await h.host.startNewBook();
    expect(h.session.state.screen).toBe('X1');
    expect(h.store.state.entries).toEqual([]);
  });

  it('bookFacts reads without writing: count and the latest day, from the same route restore uses', async () => {
    const w = await world(3);
    const h = newPhone(w);
    await signIn(w, h);
    expect(h.session.state.book.facts).toEqual({ entries: 5, last: D2 });
    expect(h.store.state.entries).toEqual([]);
    expect(typeof bookFacts).toBe('function');
  });
});
