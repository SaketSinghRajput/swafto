# C-22 (assess only): encrypting the phone's ledger with SQLCipher

Status: assessment, nothing implemented. GC-REVIEW item. Author: MOBILE, Wave 2. Everything below was read from `node_modules/@op-engineering/op-sqlite` (18.2.5) and this repo. **No build was made and nothing was measured on a handset**; every cost figure is marked as an estimate or as not measured.

## 1. What is at risk (FE-15)
`apps/mobile/src/store/sqlite.ts` opens `swafto-ledger.db` with no key. The same file holds the ledger (customer names, phones, udhar balances, every entry), the outbox, and, through `platform/storage.tsx`, the access and 180-day refresh token and the account record. `allowBackup="false"`, so the file is not in cloud backup. A second-hand or stolen handset that is rooted, or a forensic image of a lost one, gives away the ledger and a live session together. Release builds are not debuggable, so a non-root attacker cannot `adb pull` it.

## 2. Does op-sqlite 18.2.5 support SQLCipher by configuration? Yes.
- `README.md:20`: "SQLCipher is supported as a compilation target".
- The switch is a key in the **app's** `package.json`: `"op-sqlite": { "sqlcipher": true }`. `android/build.gradle:93-111` reads it (`useSQLCipher = !!opsqliteConfig["sqlcipher"]`), defines `OP_SQLITE_USE_SQLCIPHER=1`, compiles the bundled `cpp/sqlcipher/sqlite3.c` (SQLCipher **4.19.0 community**, over SQLite 3.53.4, per `sqlite3.c:110884` and `sqlite3.h:149`) instead of `cpp/sqlite3.c`, and adds the dependency `io.github.ronickg:openssl:3.3.2-1` (`build.gradle:304-306`).
- The key is passed at open: `open({ name, encryptionKey })` (`src/types.ts:17`, `cpp/OPSqlite.cpp:75`, applied with `sqlite3_key_v2` in `cpp/OPBridge.cpp:123`).
- It is a **build-time** choice: the engine is either SQLCipher or plain SQLite. A SQLCipher build opens an unkeyed file as plaintext, which is what makes migration possible (section 3). iOS: the podspec refuses SQLCipher with the "phone" variant; not relevant, Android only.
- Not verified here: that Gradle 8.14.3 + AGP 8.11 + NDK 27.1 builds it cleanly, and that the OpenSSL artefact carries both ABIs we ship (arm64-v8a, armeabi-v7a). That is the first thing to try in Wave 5.

## 3. Migration path for existing installs
Existing installs hold a plaintext file with data nobody may lose (D1). Proposed, in order, run once at launch before the store opens:
1. Detect: open the file with no key and `SELECT count(*) FROM sqlite_master`. Success means plaintext; "file is not a database" with a key means already migrated. Persist the result in a marker (not in the DB).
2. Create the 32-byte random key (section 4).
3. `ATTACH DATABASE '<new file>' AS enc KEY '<hex key>'; SELECT sqlcipher_export('enc'); DETACH enc;` into a **new filename**. The original is not touched.
4. Verify on the new file, with the key: `PRAGMA integrity_check`, and the row count of every table equals the old one (`day`, `entry`, `party`, `outbox`, `outbox_parked`, `meta`, the day-fact tables). Any mismatch aborts and the app keeps running on the plaintext file.
5. Atomic `rename` of the new file over the old name, then delete the old file. Freed flash pages are not securely wiped on a phone; the plaintext may linger physically until overwritten (state this in the privacy notice rather than claim erasure).
6. A kill at any step leaves either the intact plaintext or a finished keyed file; step 5's rename is the only commit point.

Prerequisite: a schema `user_version` and migration runner (F-37). They should land first so the encryption step is one numbered migration, not an ad-hoc pass.
Tests: the vitest suite uses `node:sqlite` through the narrow `Db` port, so it stays plaintext and unchanged; the migration needs its own device test and a Node test of the export logic only if a SQLCipher build is available in CI (it is not today).

## 4. Key storage (Android Keystore)
- Generate a random 32-byte database key once. **Never derive it from the phone number or OTP**: they are guessable and change.
- Keep an AES-256-GCM key in the Android Keystore (`AndroidKeyStore` provider, `setUserAuthenticationRequired(false)`, so the app opens without a prompt; the app lock (R5 FR-3) stays a separate, optional layer). Use it to encrypt the database key; store the ciphertext + IV in a private file (`filesDir`). At launch decrypt and pass to `open({encryptionKey})`. This is about 60 lines in `SwaftoDeviceModule.kt` or a sibling module; no new dependency.
- Hardware-backed (TEE/StrongBox) on most devices with Android 7+ (our `minSdk 24`); on the cheapest handsets it may be software-backed. Not verified on the target handset.
- Honest limit: the key lives on the same device. This defeats an offline copy of the file (lost/second-hand phone, forensic image, a leaked backup) but **not** an attacker running code as the app on an unlocked, rooted phone.
- Losing the Keystore key (factory reset restores nothing; some OEMs invalidate keys after a lock-screen change) makes the ledger unreadable. The server is a copy of everything synced, so the recovery story is "sign in again and pull", which the client **does not have yet** (the privacy page's "restore" claim, FE-16). Encryption without a restore path turns a lost key into data loss for unsynced rows. This is the real decision for the GC and CTO.

## 5. Cost
Not measured; engineer's estimates, to be replaced by measurements in Wave 5.
- **APK size**: the debug APK is 57,368,318 bytes (measured, Oct 26, unminified, both ABIs). SQLCipher replaces the bundled SQLite and adds OpenSSL's libcrypto per ABI. My estimate is a few MB per ABI; unverified. Measure `bundleRelease` with and without.
- **Open time**: SQLCipher 4 defaults to PBKDF2-HMAC-SHA512 at 256,000 iterations on **passphrase** keys. A raw 32-byte hex key (`x'...'` form) skips the KDF, so use the raw form and open stays cheap. If the op-sqlite call passes a plain string, SQLCipher treats it as a passphrase and runs the KDF (hundreds of ms on a Rs 7,000 SoC is plausible; unmeasured). Settle which form `encryptionKey` takes before measuring.
- **Throughput**: per-page AES-256-CBC + HMAC. Upstream describes a modest overhead; for this app (hundreds of rows, tiny writes, one SQLite write per keypress for the draft, FE-20) it is unlikely to matter, but the launch `load()` (FE-6, which reads the whole book) is the number to measure.
- **Licences**: SQLCipher community (BSD-style) and OpenSSL 3 (Apache-2.0) must appear in `LICENCES.md` via its generator; not checked.

## 6. Recommendation
1. **Do not implement in Wave 2.** It needs a device build, a measured cost, and a restore story first.
2. **Cheaper first step, worth doing now-ish**: take the refresh token and account record out of the ledger file into a Keystore-wrapped store. That removes the worst combination (a 180-day session next to the data) and is a small, local change.
3. **Then SQLCipher before public launch**, if counsel reads DPDP Rule 6 ("reasonable security safeguards") as expecting encryption at rest for a ledger of customers' names, phones and debts. I cannot settle that; it is the GC's question, and the conservative reading is yes. If the GC accepts the risk instead, write the acceptance down (FE-15's alternative).
4. Order of work: `user_version` + migration runner, then the Keystore key, then the migration, then measure on the target handset, with the rollback in step 3.4 (abort on any mismatch) tested by planting a corrupt export.

Open questions for the founder/GC: (a) is encryption at rest required for V1, or an accepted, written risk? (b) is "sign in again to restore" an acceptable recovery for a lost Keystore key, given unsynced rows would be lost? (c) is a software-backed Keystore acceptable on the cheapest handsets?
