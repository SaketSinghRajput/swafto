/**
 * WP-B - THE BUSINESS DAY ON THE SERVER. A shop whose day starts 06:00:
 * the sync push must keep the day it is sent (never re-date it by calendar),
 * and the read routes must call 00:00-05:59 IST the PREVIOUS business day.
 */
import { describe, it, expect } from 'vitest';
import { buildApp } from '../src/app.ts';
import { testDeps, KEY } from './_deps.ts';
import { memoryRepo } from '../src/db/memory.ts';
import { mintToken } from '../src/auth/tokens.ts';

const SHOP = '11111111-1111-4111-8111-000000000001';
const USER = '22222222-2222-4222-8222-000000000001';
const DEV = '33333333-3333-4333-8333-000000000001';
const T0 = '2026-10-11T12:00:00.000Z';

async function world(now: { v: string }) {
  const repo = memoryRepo();
  await repo.createShopAndUser({ shopId: SHOP, userId: USER, phone: '+919876510001', shopName: 'S', language: 'en', now: T0 });
  await repo.registerDevice({ id: DEV, userId: USER, shopId: SHOP, platform: 'android', createdAt: T0, lastSeenAt: null, revokedAt: null });
  const token = mintToken(KEY, { sub: USER, shop: SHOP, dev: DEV, typ: 'access', nowSeconds: Math.floor(Date.parse(T0) / 1000), ttlSeconds: 86_400 * 30 });
  const app = buildApp(testDeps({ repo, now: () => now.v }));
  return { repo, app, auth: { authorization: 'Bearer ' + token } };
}

// 2026-10-12 00:30 IST = 2026-10-11 19:00 UTC
const IST_0030 = '2026-10-11T19:00:00.000Z';
const IST_0500 = '2026-10-11T23:30:00.000Z';
const IST_0600 = '2026-10-12T00:30:00.000Z';

describe('WP-B - sync push of a day with starts_at 06:00', () => {
  it('stores the day as sent, with its start, and does not re-date it by calendar', async () => {
    const now = { v: IST_0030 };
    const { app, auth, repo } = await world(now);
    const push = (payload: unknown) =>
      app.inject({ method: 'POST', url: '/v1/sync/push', headers: { ...auth, 'content-type': 'application/json' }, payload: JSON.stringify(payload) });
    const res = await push({
      days: [{ date: '2026-10-11', state: 'open', openingCash: 0, startsAt: '06:00' }],
      entries: [{ id: '44444444-4444-4444-8444-000000000001', dayId: '2026-10-11', section: 'cash_sales', amount: 500, mode: 'cash', createdAt: '2026-10-12T00:30:00.000+05:30', source: 'manual' }],
    });
    expect(res.statusCode).toBe(200);
    expect(JSON.parse(res.body).rejected).toEqual([]);
    expect(await repo.findDay(SHOP, '2026-10-11')).toMatchObject({ startsAt: '06:00', state: 'open' });
    expect(await repo.findDay(SHOP, '2026-10-12')).toBeNull();
    expect((repo.dump() as { entries: { dayId: string }[] }).entries.map((e) => e.dayId)).toEqual(['2026-10-11']);
    // A replay naming a different start does not move the boundary.
    await push({ days: [{ date: '2026-10-11', state: 'open', startsAt: '00:00' }] });
    expect(await repo.findDay(SHOP, '2026-10-11')).toMatchObject({ startsAt: '06:00' });
  });
});

describe('WP-B - read routes between 00:00 and 05:59 IST, start 06:00', () => {
  const seedDay = (repo: Awaited<ReturnType<typeof world>>['repo']) =>
    repo.upsertDay({ shopId: SHOP, date: '2026-10-11', state: 'open', openingCash: 1000, countedCash: null, differenceReason: null, closedAt: null, startsAt: '06:00', createdAt: T0 });

  it('/v1/alerts is the 11th at 00:30 and 05:00 IST, the 12th at 06:00 IST', async () => {
    const now = { v: IST_0030 };
    const { app, auth, repo } = await world(now);
    await seedDay(repo);
    const asOf = async (url: string) => JSON.parse((await app.inject({ method: 'GET', url, headers: auth })).body).asOf;
    expect(await asOf('/v1/alerts')).toBe('2026-10-11');
    now.v = IST_0500;
    expect(await asOf('/v1/alerts')).toBe('2026-10-11');
    now.v = IST_0600;
    expect(await asOf('/v1/alerts')).toBe('2026-10-12');
  });

  it('/v1/parties/outstanding defaults to the same business date', async () => {
    const now = { v: IST_0030 };
    const { app, auth, repo } = await world(now);
    await seedDay(repo);
    const r = await app.inject({ method: 'GET', url: '/v1/parties/outstanding', headers: auth });
    expect(JSON.parse(r.body).asOf).toBe('2026-10-11');
  });
});
