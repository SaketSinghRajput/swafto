/**
 * D4 · RESTORE A SHOP'S BOOK ONTO THIS PHONE (defect D-4).
 *
 * After sign-in with the same number on a fresh install, the server may already hold the shop's book. This
 * pulls it, page by page, into the local store. What it holds on the way matters more than what it does:
 *
 *  - APPEND-ONLY FACTS ONLY. Days, entries (corrections and cancellations are entries, restored as the facts
 *    they are), parties, items, item lines, UPI confirmations, adjustments, credit limits, and two settings:
 *    the shop's name and the day start. NO TOTAL is pulled or stored; every figure recomputes from the entries.
 *  - THE SESSION'S SHOP ONLY. This file never names a shop. The server takes it from the session (`shopOf`).
 *  - IDEMPOTENT AND RESUMABLE. Each page is applied with its cursor in one transaction (`restorePage`), rows
 *    go in insert-if-absent, so a kill, a dropped network or a second run completes it with no duplicates.
 *  - NEVER OVERWRITES. A row this phone already holds, an unsynced entry above all, is left exactly as it is,
 *    and a local day is not replaced. Nothing restored is queued to be sent back.
 *  - BOUNDED. One kind and `pageSize` rows at a time (RESTORE_PAGE_SIZE, a chosen figure, not a measured one).
 *
 * WHERE THE SCREEN CALLS IT (WP-S1, J1-07 / J1-08): after a successful `verify`, call `findBook(client)`;
 * if `found`, show "Book found" and, on his confirming, `await restoreBook(client, port, { onProgress })`
 * then `store.reload()` (or rebuild the Store from the port). On `Offline` the same call, made again,
 * resumes. No text lives here.
 */
import { ApiError, type ApiClient } from './client.ts';
import { RESTORE_KINDS, type PersistencePort, type RestoreCursor, type RestoreKind } from '../store/index.ts';

/** Rows per request. Server cap is 200; half of it keeps one page's JSON small on a low-end phone. */
export const RESTORE_PAGE_SIZE = 100;

/** A guard against a server that never says it is finished. 10 000 pages x 100 rows is far past any shop. */
const MAX_PAGES = 10_000;

export interface RestoreProgress {
  /** The kind being pulled now. */
  readonly kind: RestoreKind;
  /** 1-based position among the kinds, and how many there are, for a progress bar. */
  readonly kindIndex: number;
  readonly kindCount: number;
  /** Rows newly written to this phone so far in this run (re-seen rows do not count). */
  readonly rowsRestored: number;
  readonly pages: number;
  /** Set while the server asked us to wait (429): seconds being waited. Absent on a normal page. */
  readonly waiting?: { readonly seconds: number; readonly attempt: number };
}

export interface RestoreResult {
  readonly complete: true;
  /** New rows written, per kind, by THIS run. A run that only finished a resumed restore counts its own. */
  readonly restored: Readonly<Record<RestoreKind, number>>;
}

export interface RestoreOptions {
  readonly pageSize?: number;
  readonly onProgress?: (p: RestoreProgress) => void;
  /** Injectable so tests never wait. Defaults to a real timer. */
  readonly sleep?: (ms: number) => Promise<void>;
  /** Give up after this many 429s in a row (default 5). The restore is resumable from its cursor. */
  readonly maxConsecutive429?: number;
}

/** The server's own wait, from `retryAfterSeconds` (body, else the Retry-After header, which ApiClient folds in). */
const realSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const MAX_WAIT_SECONDS = 60;
const DEFAULT_MAX_429 = 5;

/**
 * IS THERE A BOOK FOR THIS SESSION'S SHOP? One request for one day, plus the shop's name for the "Book found"
 * line. A shop with no days has nothing to restore.
 */
export async function findBook(client: ApiClient): Promise<{ found: boolean; shopName?: string }> {
  const days = await client.pullPage('days', null, 1);
  if (days.rows.length === 0) return { found: false };
  const shop = await client.pullPage('shop', null, 1);
  const name = (shop.rows[0] as { name?: string } | undefined)?.name;
  return name ? { found: true, shopName: name } : { found: true };
}

export async function restoreBook(
  client: ApiClient,
  port: PersistencePort,
  options: RestoreOptions = {},
): Promise<RestoreResult> {
  const pageSize = options.pageSize ?? RESTORE_PAGE_SIZE;
  const sleep = options.sleep ?? realSleep;
  const maxRetries = options.maxConsecutive429 ?? DEFAULT_MAX_429;
  let rowsRestored = 0;
  let pages = 0;

  /** One request, waiting out a 429 for as long as the server says and retrying the SAME page. */
  const pull = async (kind: 'shop' | RestoreKind, after: string | null, limit: number, kindIndex: number) => {
    for (let attempt = 1; ; attempt++) {
      try {
        return await client.pullPage(kind, after, limit);
      } catch (e) {
        if (!(e instanceof ApiError) || e.status !== 429) throw e;
        if (attempt >= maxRetries) {
          throw new Error('restore paused: the server is rate-limiting; try again shortly, it will resume where it stopped', { cause: e });
        }
        const seconds = Math.min(MAX_WAIT_SECONDS, Math.max(1, e.retryAfterSeconds ?? 1));
        if (kind !== 'shop') {
          options.onProgress?.({ kind, kindIndex, kindCount: RESTORE_KINDS.length, rowsRestored, pages, waiting: { seconds, attempt } });
        }
        await sleep(seconds * 1000);
      }
    }
  };
  const restored = Object.fromEntries(RESTORE_KINDS.map((k) => [k, 0])) as Record<RestoreKind, number>;

  const start: RestoreCursor = port.restoreCursor() ?? { kind: RESTORE_KINDS[0], after: null };
  if (start.kind === 'done') return { complete: true, restored };
  const resuming = port.restoreCursor() !== null;

  // Settings. The shop's name and the day start are adopted only where this phone has none of its own,
  // unless this is a resumed restore (then what is there may be our own earlier write).
  const local = port.load();
  const adoptName = resuming || !local?.shopName;
  const adoptStart = resuming || local?.dayStartsAt === undefined;
  if (adoptName) {
    const shop = await pull('shop', null, 1, 0);
    const name = (shop.rows[0] as { name?: string } | undefined)?.name;
    if (name) port.putShopName(name);
  }

  let index = RESTORE_KINDS.indexOf(start.kind);
  let after = start.after;
  while (index < RESTORE_KINDS.length) {
    const kind = RESTORE_KINDS[index]!;
    const page = await pull(kind, after, pageSize, index + 1);
    if (++pages > MAX_PAGES) throw new Error('restore did not finish: the server kept returning pages');
    if (page.next !== null && page.next === after) throw new Error('restore stalled: the cursor did not move');

    const last = page.next === null;
    const nextKind = RESTORE_KINDS[index + 1];
    const cursor: RestoreCursor = last
      ? nextKind === undefined
        ? { kind: 'done', after: null }
        : { kind: nextKind, after: null }
      : { kind, after: page.next };

    const added = port.restorePage(kind, page.rows, cursor);
    restored[kind] += added;
    rowsRestored += added;

    // The day start is the newest day's rule: each days page overwrites, the last one wins.
    if (kind === 'days' && adoptStart && page.rows.length > 0) {
      const newest = page.rows[page.rows.length - 1] as { startsAt?: string };
      if (newest.startsAt) port.putDayStart(newest.startsAt as never);
    }

    options.onProgress?.({ kind, kindIndex: index + 1, kindCount: RESTORE_KINDS.length, rowsRestored, pages });

    if (last) {
      index += 1;
      after = null;
    } else {
      after = page.next;
    }
  }
  return { complete: true, restored };
}
