/**
 * D4 · THE RESTORE PULL, server half (docs/security/D4-RESTORE-THREAT-MODEL.md).
 * `GET /v1/sync/pull?kind=&after=&limit=` is read-only, scoped by `shopOf()`, one kind per
 * request, keyset-paged and capped. Each test fails without the route it names.
 */
import { describe, it, expect } from 'vitest';
import { buildApp } from '../src/app.ts';
import { memoryRepo } from '../src/db/memory.ts';
import { mintToken } from '../src/auth/tokens.ts';
import type { IsoDate } from '@swafto/formula-engine';
import { testDeps, KEY, T0 } from './_deps.ts';

const DAY = '2026-09-19' as IsoDate;
const SHOP = '11111111-1111-4111-8111-111111111111';
const OTHER = '55555555-5555-4555-8555-555555555555';
const USER = '22222222-2222-4222-8222-222222222222';
const USER2 = '22222222-2222-4222-8222-222222222223';
const DEVICE = '33333333-3333-4333-8333-333333333333';
const DEVICE2 = '33333333-3333-4333-8333-333333333334';
const PARTY = '88888888-8888-4888-8888-888888888888';
const FOREIGN_PARTY = '88888888-8888-4888-8888-888888888889';
const uuid = (n: number) => '44444444-4444-4444-8444-' + String(n).padStart(12, '0');

async function world(extraEntries = 0, logged: string[] | null = null) {
  const repo = memoryRepo();
  for (const [shopId, userId, phone] of [
    [SHOP, USER, '+919876500001'],
    [OTHER, USER2, '+919876500002'],
  ] as const) {
    await repo.createShopAndUser({ shopId, userId, phone, shopName: 'S', language: 'en', now: T0 });
    await repo.upsertDay({ shopId, date: DAY, state: 'open', openingCash: 0, countedCash: null, differenceReason: null, closedAt: null, startsAt: '04:00', createdAt: T0 });
  }
  await repo.registerDevice({ id: DEVICE, userId: USER, shopId: SHOP, platform: 'android', createdAt: T0, lastSeenAt: T0, revokedAt: null });
  await repo.registerDevice({ id: DEVICE2, userId: USER2, shopId: OTHER, platform: 'android', createdAt: T0, lastSeenAt: T0, revokedAt: null });
  await repo.upsertParty(SHOP, { id: PARTY, kind: 'customer', name: 'Ramesh', phone: '+919800000001' });
  await repo.upsertParty(OTHER, { id: FOREIGN_PARTY, kind: 'customer', name: 'Secret Customer' });
  const sale = { id: uuid(1), dayId: DAY, section: 'cash_sales', amount: 50000, mode: 'cash', createdAt: T0 } as never;
  await repo.appendEntry(SHOP, sale);
  await repo.appendEntry(SHOP, { id: uuid(2), dayId: DAY, section: 'cash_sales', amount: 50000, mode: 'cash', createdAt: T0, cancelsEntryId: uuid(1) } as never);
  for (let i = 0; i < extraEntries; i++) {
    await repo.appendEntry(SHOP, { id: uuid(100 + i), dayId: DAY, section: 'cash_sales', amount: 100 + i, mode: 'cash', createdAt: T0 } as never);
  }
  await repo.appendEntry(OTHER, { id: uuid(900), dayId: DAY, section: 'cash_sales', amount: 77777, mode: 'cash', createdAt: T0 } as never);
  const lines: string[] = [];
  const app = buildApp(testDeps({ repo, shopLimits: { push: false, read: false }, ...(logged ? { logLevel: 'info', logStream: { write: (c: string) => void logged.push(c) } } : {}) }));
  const tok = (sub: string, shop: string, dev: string) =>
    mintToken(KEY, { sub, shop, dev, typ: 'access', nowSeconds: Math.floor(Date.parse(T0) / 1000), ttlSeconds: 86_400 });
  const as = (sub: string, shop: string, dev: string) => ({ 'content-type': 'application/json', authorization: 'Bearer ' + tok(sub, shop, dev) });
  const mine = as(USER, SHOP, DEVICE);
  const theirs = as(USER2, OTHER, DEVICE2);
  const pull = (q: string, headers: Record<string, string> = mine, payload?: unknown) =>
    app.inject({ method: 'GET', url: '/v1/sync/pull' + q, headers, ...(payload === undefined ? {} : { payload: JSON.stringify(payload) }) });
  return { repo, app, pull, mine, theirs, lines };
}

type Page = { kind: string; rows: Record<string, unknown>[]; next: string | null };
const page = (res: { body: string }) => JSON.parse(res.body) as Page;

describe('GET /v1/sync/pull', () => {
  it('no session is 401', async () => {
    const w = await world();
    expect((await w.pull('?kind=entries', {})).statusCode).toBe(401);
  });

  it('returns the session shop\'s entries, cancellations included, and never another shop\'s', async () => {
    const w = await world();
    const res = await w.pull('?kind=entries');
    expect(res.statusCode).toBe(200);
    const p = page(res);
    expect(p.rows.map((r) => r.id)).toEqual([uuid(1), uuid(2)]);
    expect(p.rows[1]).toMatchObject({ cancelsEntryId: uuid(1) });
    expect(JSON.stringify(p)).not.toContain('77777');
    expect(p.rows.every((r) => !('shopId' in r))).toBe(true);
    expect(p.next).toBeNull();
  });

  it('days carry the day start, and parties come with their phone', async () => {
    const w = await world();
    const d = page(await w.pull('?kind=days'));
    expect(d.rows).toEqual([expect.objectContaining({ date: DAY, startsAt: '04:00', state: 'open' })]);
    const ps = page(await w.pull('?kind=parties'));
    expect(ps.rows).toEqual([{ id: PARTY, kind: 'customer', name: 'Ramesh', phone: '+919800000001' }]);
  });

  it('the shop kind returns the session shop name only, and takes no cursor', async () => {
    const w = await world();
    await w.repo.renameShop(SHOP, 'Ma Tarini Store');
    expect(page(await w.pull('?kind=shop')).rows).toEqual([{ name: 'Ma Tarini Store' }]);
    expect((await w.pull('?kind=shop&after=' + DAY)).statusCode).toBe(400);
  });

  it('a second shop\'s session reads only its own rows, with ids in query, body and headers', async () => {
    const w = await world();
    const res = await w.pull('?kind=entries', w.theirs, { shopId: SHOP, id: uuid(1) });
    expect(res.statusCode).toBe(200);
    const p = page(res);
    expect(p.rows.map((r) => r.id)).toEqual([uuid(900)]);
    const hdr = await w.pull('?kind=parties', { ...w.theirs, 'x-shop-id': SHOP });
    expect(page(hdr).rows.map((r) => r.id)).toEqual([FOREIGN_PARTY]);
  });

  it('shopId in the query is refused, not ignored', async () => {
    const w = await world();
    expect((await w.pull('?kind=entries&shopId=' + OTHER)).statusCode).toBe(400);
  });

  it('a foreign row id as cursor gives the same answer as an unknown one', async () => {
    const w = await world();
    const foreign = await w.pull('?kind=entries&after=' + encodeURIComponent(T0 + '|' + uuid(900)));
    const unknown = await w.pull('?kind=entries&after=' + encodeURIComponent(T0 + '|' + uuid(901)));
    expect(foreign.statusCode).toBe(200);
    expect(foreign.body).toBe(unknown.body);
  });

  it('a malformed cursor, kind or limit is a 400', async () => {
    const w = await world();
    for (const q of ['?kind=entries&after=not-a-uuid', '?kind=days&after=2026-13-45x', '?kind=shops', '?kind=entries&limit=0', '?', '?kind=entries&limit=abc']) {
      expect((await w.pull(q)).statusCode, q).toBe(400);
    }
  });

  it('limit above the cap is refused', async () => {
    const w = await world();
    expect((await w.pull('?kind=entries&limit=201')).statusCode).toBe(400);
    expect((await w.pull('?kind=entries&limit=200')).statusCode).toBe(200);
  });

  it('pages are bounded and chain to the end without a gap or a repeat', async () => {
    const w = await world(25);
    const seen: string[] = [];
    let after = '';
    let pages = 0;
    for (;;) {
      const p = page(await w.pull('?kind=entries&limit=10' + (after ? '&after=' + encodeURIComponent(after) : '')));
      expect(p.rows.length).toBeLessThanOrEqual(10);
      seen.push(...p.rows.map((r) => String(r.id)));
      pages += 1;
      if (p.next === null) break;
      after = p.next;
    }
    expect(pages).toBe(3);
    expect(seen).toHaveLength(27);
    expect(new Set(seen).size).toBe(27);
  });

  it('is read-only: a POST to it is not routed', async () => {
    const w = await world();
    const res = await w.app.inject({ method: 'POST', url: '/v1/sync/pull?kind=entries', headers: w.mine, payload: '{}' });
    expect(res.statusCode).toBe(404);
  });

  it('logs contain no row content', async () => {
    const written: string[] = [];
    const w = await world(0, written);
    await w.pull('?kind=parties');
    await w.pull('?kind=entries');
    const log = written.join('');
    expect(log).toContain('request completed');
    for (const secret of ['Ramesh', '9800000001', '50000', PARTY]) expect(log).not.toContain(secret);
  });
});
