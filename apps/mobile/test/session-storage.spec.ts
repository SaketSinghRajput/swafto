/**
 * F3 (MASVS-STORAGE-1): the session tokens were a plain row in the ledger's
 * `meta`, and a sign-out "deleted" a token SQLite left readable in the file.
 *
 * What these hold, on the real SQLite engine (node:sqlite through the same `Db`
 * port the app uses):
 *   - a signed-out or rotated refresh token is not in the session file's bytes,
 *     and the same steps WITHOUT `sessionStorage` leave it there (the control
 *     that shows the assertion can fail);
 *   - an older install's token moves out of the ledger, and no token - the
 *     current one, or one an older sign-out left in free space - is left in
 *     the ledger file;
 *   - the move is kill-safe and never overwrites a newer session.
 *
 * Not held here: encryption. There is none (docs/security/F3-SESSION-KEYSTORE.md).
 */
import { describe, it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Db } from '../src/store/sqlite.ts';
import { secureTokenStore } from '../src/host.tsx';
import {
  SESSION_DB_NAME,
  moveLegacySession,
  sessionStorage,
  sqliteStorage,
} from '../src/platform/storage.tsx';

const tokens = (refreshToken: string) => ({
  accessToken: 'access-' + refreshToken,
  refreshToken,
  deviceId: '33333333-3333-4333-8333-000000000001',
  shopId: '11111111-1111-4111-8111-000000000001',
});

function file(name: string): string {
  return join(mkdtempSync(join(tmpdir(), 'swafto-f3-')), name);
}

function open(path: string): Db & { close(): void } {
  const db = new DatabaseSync(path);
  return {
    executeSync(sql, params = []) {
      const st = db.prepare(sql);
      if (/^\s*select/i.test(sql)) return { rows: st.all(...(params as never[])) };
      st.run(...(params as never[]));
      return { rows: [] };
    },
    close: () => db.close(),
  };
}

const bytes = (path: string) => readFileSync(path).toString('latin1');

describe('F3: a signed-out token is gone from the session file', () => {
  /** Sign in, rotate once, sign out - what client.ts does to the token store. */
  function signInRotateSignOut(path: string, harden: boolean) {
    const db = open(path);
    const store = secureTokenStore(harden ? sessionStorage(db) : sqliteStorage(db, 'session'));
    store.write(tokens('REFRESH-FIRST-0000000000000000'));
    store.write(tokens('REFRESH-ROTATED-111111111111'));
    store.write(null);
    expect(store.read()).toBeNull();
    db.close();
    return bytes(path);
  }

  it('control: a plain SQLite row leaves the deleted token readable', () => {
    // If this ever stops holding, the test below proves nothing - say so here.
    expect(signInRotateSignOut(file('plain.db'), false)).toContain('REFRESH-ROTATED-111111111111');
  });

  it('sessionStorage zeroes it: neither the rotated nor the signed-out token is in the file', () => {
    const raw = signInRotateSignOut(file(SESSION_DB_NAME), true);
    expect(raw).not.toContain('REFRESH-FIRST');
    expect(raw).not.toContain('REFRESH-ROTATED');
  });

  it('a live session round-trips and survives a reopen', () => {
    const path = file(SESSION_DB_NAME);
    const a = open(path);
    secureTokenStore(sessionStorage(a)).write(tokens('REFRESH-LIVE-2222222222'));
    a.close();
    expect(secureTokenStore(sessionStorage(open(path))).read()).toEqual(tokens('REFRESH-LIVE-2222222222'));
  });
});

describe('F3: an older install\'s token moves out of the ledger', () => {
  /** An install from before F3, signed in: rotated in the ledger's meta, beside the book. */
  function signedInLedger(path: string) {
    const db = open(path);
    const meta = sqliteStorage(db, 'session');
    meta.write(JSON.stringify(tokens('REFRESH-OLDER-4444444444444')));
    meta.write(JSON.stringify(tokens('REFRESH-CURRENT-55555555555')));
    sqliteStorage(db, 'account').write(JSON.stringify({ phone: '9876543210', shopId: 'shop-1' }));
    return db;
  }

  /** An install from before F3 that signed out (offline, so never revoked): no row, but the bytes. */
  function signedOutLedger(path: string) {
    const db = open(path);
    sqliteStorage(db, 'account').write(JSON.stringify({ phone: '9876543210', shopId: 'shop-1' }));
    const meta = sqliteStorage(db, 'session');
    meta.write(JSON.stringify(tokens('REFRESH-SIGNEDOUT-7777777777')));
    meta.write(null);
    return db;
  }

  it('moves the current session, leaves no token in the ledger file, and keeps the book', () => {
    const ledgerPath = file('swafto-ledger.db');
    const sessionPath = file(SESSION_DB_NAME);
    const ledger = signedInLedger(ledgerPath);
    expect(bytes(ledgerPath)).toContain('REFRESH-CURRENT');

    const sessionDb = open(sessionPath);
    const session = sessionStorage(sessionDb);
    expect(moveLegacySession(ledger, sessionDb)).toBe(true);

    expect(secureTokenStore(session).read()).toEqual(tokens('REFRESH-CURRENT-55555555555'));
    expect(sqliteStorage(ledger, 'session').read()).toBeNull();
    expect(sqliteStorage(ledger, 'account').read()).toContain('9876543210');
    ledger.close();
    sessionDb.close();

    expect(bytes(ledgerPath)).not.toContain('REFRESH-');
    expect(bytes(sessionPath)).toContain('REFRESH-CURRENT'); // it moved, it was not lost
  });

  it('scrubs the bytes an older sign-out left in the ledger, though there is no row to move', () => {
    const ledgerPath = file('swafto-ledger.db');
    const ledger = signedOutLedger(ledgerPath);
    // The control: the "deleted" token is readable before the scrub.
    expect(bytes(ledgerPath)).toContain('REFRESH-SIGNEDOUT');

    const sessionDb = open(file(SESSION_DB_NAME));
    expect(moveLegacySession(ledger, sessionDb)).toBe(true);
    expect(sessionStorage(sessionDb).read()).toBeNull();
    expect(sqliteStorage(ledger, 'account').read()).toContain('9876543210');
    ledger.close();
    expect(bytes(ledgerPath)).not.toContain('REFRESH-');
  });

  it('runs once: a second launch has nothing to do', () => {
    const ledger = signedInLedger(file('swafto-ledger.db'));
    const sessionDb = open(file(SESSION_DB_NAME));
    expect(moveLegacySession(ledger, sessionDb)).toBe(true);
    expect(moveLegacySession(ledger, sessionDb)).toBe(false);
    expect(secureTokenStore(sessionStorage(sessionDb)).read()?.refreshToken).toBe('REFRESH-CURRENT-55555555555');
  });

  it('a kill after the copy and before the scrub: the newer session in the session file wins', () => {
    const ledger = signedInLedger(file('swafto-ledger.db'));
    const sessionDb = open(file(SESSION_DB_NAME));
    const session = sessionStorage(sessionDb);
    // This build already rotated it once in the session file; the ledger's copy is stale.
    session.write(JSON.stringify(tokens('REFRESH-NEWER-66666666666')));
    expect(moveLegacySession(ledger, sessionDb)).toBe(true);
    expect(secureTokenStore(session).read()?.refreshToken).toBe('REFRESH-NEWER-66666666666');
    expect(sqliteStorage(ledger, 'session').read()).toBeNull();
  });

  it('a fresh install: no session is invented, and the one-time pass does not repeat', () => {
    const ledger = open(file('swafto-ledger.db'));
    const sessionDb = open(file(SESSION_DB_NAME));
    expect(moveLegacySession(ledger, sessionDb)).toBe(true);
    expect(sessionStorage(sessionDb).read()).toBeNull();
    expect(moveLegacySession(ledger, sessionDb)).toBe(false);
  });
});
