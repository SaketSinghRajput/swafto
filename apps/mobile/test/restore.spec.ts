/**
 * D4 · RESTORE A SHOP'S BOOK ONTO A NEW PHONE, client half, against the REAL server routes.
 *
 * The "server" here is the actual Fastify app over the in-memory repository, reached through a Transport
 * that calls `app.inject`, so the wire contract (kind, after, limit, next) is tested rather than imagined.
 * The old phone writes a book and pushes it; a fresh phone (an empty SQLite file) restores it.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Entry } from '@swafto/formula-engine';
import { buildApp } from '../../api/src/app.ts';
import { memoryRepo } from '../../api/src/db/memory.ts';
import { mintToken } from '../../api/src/auth/tokens.ts';
import { testDeps, KEY, T0 } from '../../api/test/_deps.ts';
import { ApiClient, Offline, memoryTokenStore, type Transport } from '../src/net/client.ts';
import { restoreBook, findBook } from '../src/net/restore.ts';
import { Store } from '../src/store/index.ts';
import { sqlitePort, type Db } from '../src/store/sqlite.ts';

const SHOP = '11111111-1111-4111-8111-111111111111';
const USER = '22222222-2222-4222-8222-222222222222';
const DEVICE = '33333333-3333-4333-8333-333333333333';
const PARTY = '88888888-8888-4888-8888-888888888888';
const SUPPLIER = '99999999-9999-4999-8999-999999999999';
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

const entry = (n: number, dayId: string, section: Entry['section'], amount: number, mode: Entry['mode'], extra: Partial<Entry> = {}): Entry =>
  ({ id: id(n), dayId, section, amount, mode, source: 'manual', createdAt: dayId + 'T10:00:0' + (n % 10) + '.000Z', ...extra }) as Entry;

const token = () =>
  mintToken(KEY, { sub: USER, shop: SHOP, dev: DEVICE, typ: 'access', nowSeconds: Math.floor(Date.parse(T0) / 1000), ttlSeconds: 86_400 });

interface Server {
  readonly transport: Transport;
  readonly calls: string[];
  failPullAfter: number | null;
  /** Answer every Nth pull request with a 429 and retry-after 2, as the per-shop read bucket does. */
  rateLimitEvery: number | null;
  pulls: number;
}

async function server(): Promise<Server & { client: () => ApiClient }> {
  const repo = memoryRepo();
  await repo.createShopAndUser({ shopId: SHOP, userId: USER, phone: '+919876500001', shopName: 'Seed', language: 'en', now: T0 });
  await repo.registerDevice({ id: DEVICE, userId: USER, shopId: SHOP, platform: 'android', createdAt: T0, lastSeenAt: T0, revokedAt: null });
  const app = buildApp(testDeps({ repo, shopLimits: { push: false, read: false } }));
  const s: Server & { client: () => ApiClient } = {
    calls: [],
    failPullAfter: null,
    rateLimitEvery: null,
    pulls: 0,
    client: () => new ApiClient(s.transport, memoryTokenStore({ accessToken: token(), refreshToken: 'unused' } as never)),
    transport: {
      async send(r) {
        if (r.path.startsWith('/v1/sync/pull') && s.failPullAfter !== null) {
          if (s.calls.filter((c) => c.startsWith('/v1/sync/pull')).length >= s.failPullAfter) throw new Error('connection reset');
        }
        if (r.path.startsWith('/v1/sync/pull') && s.rateLimitEvery !== null && ++s.pulls % s.rateLimitEvery === 0) {
          s.calls.push(r.path);
          return { status: 429, body: { error: 'too_many_requests', retryAfterSeconds: 2 } };
        }
        s.calls.push(r.path);
        const res = await app.inject({
          method: r.method,
          url: r.path,
          headers: { ...r.headers, 'content-type': 'application/json' },
          ...(r.body === undefined ? {} : { payload: JSON.stringify(r.body) }),
        });
        return { status: res.statusCode, body: res.body ? JSON.parse(res.body) : null };
      },
    },
  };
  return s;
}

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'swafto-d4-'));
});
const phone = (name: string, today: string) => new Store(sqlitePort(open(join(dir, name)), () => today));

/** The old phone: two business days, a party, a credit sale, a cancelled entry, a day start; everything pushed. */
async function oldPhone(srv: { client: () => ApiClient }, extraEntries = 0): Promise<void> {
  const day1 = phone('old.db', D1);
  day1.setShopName('Ma Tarini Store');
  day1.setDayStart('04:00');
  day1.setOpeningCash(100000);
  day1.addParty({ id: PARTY, kind: 'customer', name: 'Ramesh', phone: '+919800000001' });
  day1.addParty({ id: SUPPLIER, kind: 'supplier', name: 'Agarwal' });
  day1.append(entry(1, D1, 'cash_sales', 50000, 'cash'));
  day1.append(entry(2, D1, 'udhar_sales', 30000, 'udhar', { partyId: PARTY } as never));
  day1.close(150000, 'x');
  const day2 = phone('old.db', D2);
  day2.append(entry(3, D2, 'cash_sales', 12300, 'cash'));
  day2.append(entry(4, D2, 'cash_sales', 999, 'cash'));
  day2.cancel({ targetId: id(4), id: id(5), createdAt: D2 + 'T11:00:00.000Z' });
  for (let i = 0; i < extraEntries; i++) day2.append(entry(100 + i, D2, 'cash_sales', 10 + i, 'cash'));
  const rows = day2.pendingOutbox;
  await srv.client().setShopName('Ma Tarini Store'); // the host sends the name on sign-in; the server learns it that way
  const r = await srv.client().push(rows);
  expect(r.rejected).toEqual([]);
  day2.ackOutbox(r.accepted, rows);
}

const snapshot = (s: Store) => ({
  day: s.state.day.date,
  entries: s.state.entries.map((e) => e.id),
  past: (s.state.pastEntries ?? []).map((e) => e.id),
  pastDays: (s.state.pastDays ?? []).map((d) => [d.date, d.state, d.startsAt]),
  parties: s.state.parties.map((p) => [p.id, p.name, p.phone ?? null]),
  shopName: s.state.shopName,
  dayStartsAt: s.state.dayStartsAt,
  expectedCash: s.expectedCash().value,
  credit: s.state.priorCreditOutstanding,
  supplier: s.state.priorSupplierOutstanding,
});

describe('D4 restore, against the real pull route', () => {
  it('a fresh phone is restored to parity with the book it had before', async () => {
    const srv = await server();
    await oldPhone(srv);
    const before = snapshot(phone('old.db', D2));

    const fresh = phone('new.db', D2); // an empty book: nothing local
    expect(fresh.state.entries).toEqual([]);
    const port = sqlitePort(open(join(dir, 'new.db')), () => D2);
    const result = await restoreBook(srv.client(), port);
    expect(result.complete).toBe(true);
    fresh.reload();

    expect(snapshot(fresh)).toEqual(before);
    // Cancellations come back as the append-only facts they are: the cancel row, not a deletion.
    expect(fresh.state.entries.some((e) => e.cancelsEntryId === id(4))).toBe(true);
    // Nothing restored is queued to be sent back: the server has it.
    expect(fresh.pendingOutbox).toEqual([]);
    // And a restart of the restored phone still shows it (it is in SQLite, not in memory).
    expect(snapshot(phone('new.db', D2))).toEqual(before);
  });

  it('running restore twice makes no duplicates and asks the server for nothing the second time', async () => {
    const srv = await server();
    await oldPhone(srv);
    const port = sqlitePort(open(join(dir, 'new.db')), () => D2);
    await restoreBook(srv.client(), port);
    const once = snapshot(new Store(port));
    const asked = srv.calls.length;
    const again = await restoreBook(srv.client(), port);
    expect(again.complete).toBe(true);
    expect(snapshot(new Store(port))).toEqual(once);
    expect(srv.calls.length).toBe(asked);
  });

  it('an interrupted restore resumes from its cursor and completes without duplicates', async () => {
    const srv = await server();
    await oldPhone(srv, 12);
    const port = sqlitePort(open(join(dir, 'new.db')), () => D2);
    srv.failPullAfter = 4;
    await expect(restoreBook(srv.client(), port, { pageSize: 5 })).rejects.toBeInstanceOf(Offline);
    const partial = port.restoreCursor();
    expect(partial).not.toBeNull();
    expect(partial!.kind).not.toBe('done');

    srv.failPullAfter = null;
    const callsAtFailure = srv.calls.length;
    const done = await restoreBook(srv.client(), port, { pageSize: 5 });
    expect(done.complete).toBe(true);
    // It did not start over: the first thing asked for is where the cursor was, not 'days' from the top.
    const resumedPulls = srv.calls.slice(callsAtFailure).filter((c) => c.startsWith('/v1/sync/pull') && !c.includes('kind=shop'));
    expect(resumedPulls[0]).toContain('kind=' + partial!.kind);
    expect(resumedPulls.some((c) => c.includes('kind=days') && partial!.kind !== 'days')).toBe(false);

    const entries = new Store(port).state.entries.concat(new Store(port).state.pastEntries ?? []);
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length);
    expect(entries.length).toBe(5 + 12);
    expect(port.restoreCursor()).toEqual({ kind: 'done', after: null });
  });

  it('a 429 is waited out for the time the server named, the same page is retried, and parity holds', async () => {
    const srv = await server();
    await oldPhone(srv, 40);
    const before = snapshot(phone('old.db', D2));
    const port = sqlitePort(open(join(dir, 'new.db')), () => D2);
    srv.rateLimitEvery = 11;
    const slept: number[] = [];
    const waits: number[] = [];
    const result = await restoreBook(srv.client(), port, {
      pageSize: 5,
      sleep: async (ms) => void slept.push(ms),
      onProgress: (p) => p.waiting && waits.push(p.waiting.seconds),
    });
    expect(result.complete).toBe(true);
    expect(srv.pulls).toBeGreaterThan(11); // the limiter really fired
    expect(slept.length).toBeGreaterThan(0);
    expect(slept.every((ms) => ms === 2000)).toBe(true);
    expect(waits).toEqual(slept.map(() => 2));
    const fresh = new Store(port);
    // Restore applies entries in server (createdAt) order, the old phone in entry order: the same set, so compare sorted.
    const sorted = (x: ReturnType<typeof snapshot>) => ({ ...x, entries: [...x.entries].sort() });
    expect(sorted(snapshot(fresh))).toEqual(sorted(before));
    expect(port.restoreCursor()).toEqual({ kind: 'done', after: null });
  }, 60_000);

  it('gives up after repeated 429s with a resumable error, and a later run completes', async () => {
    const srv = await server();
    await oldPhone(srv, 12);
    const port = sqlitePort(open(join(dir, 'new.db')), () => D2);
    srv.rateLimitEvery = 1; // every pull is refused
    const slept: number[] = [];
    await expect(restoreBook(srv.client(), port, { pageSize: 5, maxConsecutive429: 3, sleep: async (ms) => void slept.push(ms) })).rejects.toThrow(/paused/);
    expect(slept).toEqual([2000, 2000]); // waited between the three tries, not after the last
    srv.rateLimitEvery = null;
    expect((await restoreBook(srv.client(), port, { pageSize: 5 })).complete).toBe(true);
  });

  it('existing local unsynced entries survive, and a local day is not replaced', async () => {
    const srv = await server();
    await oldPhone(srv);
    // The new phone already took a sale before the restore ran; it has not synced.
    const local = phone('new.db', D2);
    local.setOpeningCash(777);
    const mine = entry(900, D2, 'cash_sales', 4200, 'cash');
    local.append(mine);
    const queued = local.pendingOutbox.map((r) => r.id);
    expect(queued.length).toBeGreaterThan(0);

    const port = sqlitePort(open(join(dir, 'new.db')), () => D2);
    await restoreBook(srv.client(), port);
    const after = new Store(port);

    expect(after.state.entries.map((e) => e.id)).toContain(mine.id);
    expect(after.state.entries.filter((e) => e.id === mine.id)).toHaveLength(1);
    expect(after.state.entries.map((e) => e.id)).toContain(id(3));
    // The local day (opening cash he typed on this phone) was not overwritten by the server's.
    expect(after.state.day.openingCash).toBe(777);
    // Its outbox rows are untouched, and restored rows added none.
    expect(after.pendingOutbox.map((r) => r.id)).toEqual(queued);
  });

  it('findBook says whether the server has a book for the session shop', async () => {
    const empty = await server();
    expect(await findBook(empty.client())).toEqual({ found: false });
    const full = await server();
    await oldPhone(full);
    expect(await findBook(full.client())).toEqual({ found: true, shopName: 'Ma Tarini Store' });
  });
});
