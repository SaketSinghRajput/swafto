/**
 * J1-07 · WHAT THE SERVER HOLDS FOR THIS NUMBER, as two facts: how many entries, and the day of the last one.
 *
 * READ-ONLY, NOTHING STORED. It pages `GET /v1/sync/pull?kind=entries` and counts what comes back - the
 * same pages a restore would read, so the number on the "Book found" screen is the number the restore will
 * then bring over, not an estimate from a second source. Cancellations and corrections are entries and are
 * counted as the entries they are. No money figure is read, summed or shown.
 *
 * `last` is the largest `dayId` seen (a YYYY-MM-DD string, which sorts as a date), never a guess from the
 * clock. A failure is the caller's: the screen then omits the facts line rather than print a count that was
 * not measured.
 */
import type { ApiClient } from './client.ts';

export interface BookFacts {
  readonly entries: number;
  /** YYYY-MM-DD of the latest entry's business day, or null when the book has days but no entries. */
  readonly last: string | null;
}

const FACT_PAGE = 200;
const MAX_PAGES = 10_000;

export async function bookFacts(client: ApiClient): Promise<BookFacts> {
  let entries = 0;
  let last: string | null = null;
  let after: string | null = null;
  for (let pages = 0; pages < MAX_PAGES; pages++) {
    const page = await client.pullPage('entries', after, FACT_PAGE);
    entries += page.rows.length;
    for (const r of page.rows) {
      const day = (r as { dayId?: unknown }).dayId;
      if (typeof day === 'string' && (last === null || day > last)) last = day;
    }
    if (page.next === null || page.next === after) return { entries, last };
    after = page.next;
  }
  throw new Error('book facts did not finish: the server kept returning pages');
}
