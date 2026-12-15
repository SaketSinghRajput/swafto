/**
 * THE PHONE'S KEY-VALUE ROWS, AND WHERE THE SESSION TOKENS LIVE.
 *
 * WHAT WAS HERE BEFORE. An in-memory store, because `react-native-mmkv` v4 - the
 * only mainstream key-value store with a SYNCHRONOUS api - crashed the app on
 * launch: MMKV v4 is a Nitro module, mmkv 4.3.2 ships C++ generated against
 * `react-native-nitro-modules` 0.35.9, npm hoisted 0.37.1 (peer range `"*"`) and
 * declined an `overrides` pin across three reinstalls, and Nitro's
 * `getHybridObjectConstructor` read `.prototype` of an undefined constructor
 * (`TypeError: Cannot read property 'prototype' of undefined at mmkvSecureStorage`).
 * The cost of the in-memory store was that closing the app signed him out.
 *
 * WHY SQLITE. `@op-engineering/op-sqlite` is already installed, already compiled
 * into the APK and already holds the ledger (`store/sqlite.ts`), and its
 * `executeSync` keeps this interface synchronous - which `KeyValueStorage`
 * requires (host.tsx): the session is read while the first screen decides whether
 * to ask for a phone number, and an await there is a frame where the app does not
 * know who it is. No new dependency, no new native module.
 *
 * WHAT ACTUALLY PROTECTS THE TOKENS, STATED PLAINLY: THEY ARE NOT ENCRYPTED.
 * (Security finding F3, MASVS-STORAGE-1.) The interface used to be called
 * `SecureStorage`, which promised something this file never did. What is true:
 *
 *   - The tokens are in their OWN file, `swafto-session.db` (`sessionStorage`),
 *     not in the ledger's `meta` table. A copy of the ledger - an export, a
 *     future SQLCipher migration, a forensic image of only that file - no longer
 *     carries a live 180-day refresh token beside the shop's customers.
 *   - That file runs with `PRAGMA secure_delete = ON`, so a sign-out, a
 *     server-refused refresh (client.ts writes null) or a rotation overwrites the
 *     old token's bytes with zeros. Without it SQLite leaves a deleted row in the
 *     page's free space and the "signed-out" token is still readable in the file;
 *     `test/session-storage.spec.ts` shows both halves.
 *   - A token found in the ledger's `meta` (every install before this change) is
 *     copied across, and the ledger is scrubbed once - including the bytes an
 *     older sign-out left behind (`moveLegacySession`).
 *   - The rest is the Android sandbox (app-private data directory) and
 *     `android:allowBackup="false"` (S-02), which keeps both files out of adb and
 *     cloud backups; file-based encryption covers a powered-off phone.
 *
 * A rooted handset, or anything running as this app, can still read the row.
 * The step that would change that - the value encrypted under a non-exportable
 * Android Keystore key - needs a native module and an on-device check, and is
 * specified, not shipped: docs/security/F3-SESSION-KEYSTORE.md.
 *
 * Flash storage keeps physical copies a filesystem cannot reach (wear
 * levelling); zeroing a page is what software can do, not an erasure claim.
 */
import type { KeyValueStorage } from '../host.tsx';
import type { Db } from '../store/sqlite.ts';

/** The file the session tokens live in. Never the ledger's file. */
export const SESSION_DB_NAME = 'swafto-session.db';

const CREATE_META = 'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)';

/**
 * One value under one key in the `meta` table.
 *
 * The table is created here as well as in `sqlitePort`, so the two can be opened
 * in either order - `CREATE TABLE IF NOT EXISTS` is the same statement both use.
 */
export function sqliteStorage(db: Db, key: string): KeyValueStorage {
  db.executeSync(CREATE_META);

  return {
    read(): string | null {
      const v = db.executeSync('SELECT v FROM meta WHERE k = ?', [key]).rows[0]?.v;
      return v === undefined || v === null ? null : String(v);
    },

    write(next: string | null): void {
      /*
       * A null write is a sign-out and DELETES the row, never stores an empty
       * string. An empty string is a value, and a value is something a later
       * reader can mistake for a session.
       */
      if (next === null) db.executeSync('DELETE FROM meta WHERE k = ?', [key]);
      else db.executeSync('INSERT OR REPLACE INTO meta (k, v) VALUES (?, ?)', [key, next]);
    },
  };
}

/**
 * @deprecated The old name, kept so existing imports compile. It promised
 * encryption; there is none. Use `sqliteStorage`.
 */
export const sqliteSecureStorage = sqliteStorage;

/**
 * Best-effort: a PRAGMA that an engine refused must not stop the app opening -
 * the cost of that would be a shop that cannot record a sale. The property it
 * buys is asserted on the Node engine by the test, and on the handset by the
 * emulator step in docs/security/F3-SESSION-KEYSTORE.md.
 */
function pragma(db: Db, sql: string): void {
  try {
    db.executeSync(sql);
  } catch {
    /* see above */
  }
}

/**
 * The session tokens, on a connection of their own (`SESSION_DB_NAME`) with
 * deleted bytes zeroed, so a sign-out leaves no readable token in the file.
 */
export function sessionStorage(db: Db): KeyValueStorage {
  pragma(db, 'PRAGMA secure_delete = ON');
  return sqliteStorage(db, 'session');
}

/**
 * ONE-TIME MOVE AND SCRUB of the session an older build kept in the ledger's
 * `meta`. `sessionDb` is the session file's connection; the marker that this
 * has run lives there, never in the ledger.
 *
 * Order is kill-safe: the copy lands in the session file BEFORE the ledger row
 * goes, so a kill between the two leaves the token in both places (moved again,
 * harmlessly, next launch) and never in neither (which would cost him an SMS).
 * If the session file already holds a session, that one is newer - it was
 * written by this build - and the ledger's copy is only scrubbed.
 *
 * The scrub runs once even when there is no row to move: an older build's
 * sign-out "deleted" the token and SQLite left its bytes in the ledger's free
 * space, and an offline sign-out never revoked it on the server. It zeroes the
 * row (`secure_delete`, on just for that delete - the ledger's per-keystroke
 * draft writes do not pay for it), then VACUUMs, which rebuilds the file without
 * its free space. VACUUM is best-effort: on a full disk it fails, the row is
 * still zeroed, and the marker is not written, so it is tried again next launch.
 * Its time on the target handset is NOT MEASURED.
 *
 * Returns true when the scrub ran on this call.
 */
export function moveLegacySession(ledger: Db, sessionDb: Db): boolean {
  const done = sqliteStorage(sessionDb, 'ledger-scrubbed');
  const legacy = sqliteStorage(ledger, 'session');
  const found = legacy.read();
  if (found === null && done.read() !== null) return false;

  if (found !== null) {
    const target = sqliteStorage(sessionDb, 'session');
    if (target.read() === null) target.write(found);
    pragma(ledger, 'PRAGMA secure_delete = ON');
    try {
      legacy.write(null);
    } finally {
      // OFF is op-sqlite's compiled default (no SQLITE_SECURE_DELETE in its flags).
      pragma(ledger, 'PRAGMA secure_delete = OFF');
    }
  }
  try {
    ledger.executeSync('VACUUM');
    done.write('1');
  } catch {
    /* tried again next launch; the row itself is already zeroed */
  }
  return true;
}
