# Wave 2 — independent verifier and simplicity gate

2026-11-17 · diff `37c9676..d1c2ffd` · branch `productionize` · no Postgres in this session.
I did not write any of this code. Every command below was run by me, and the output is quoted.

## 1. Runs

- `npx vitest run`: `Test Files 126 passed (126)`, `Tests 3861 passed | 103 skipped (3964)`, exit 0.
- `npm run check:all`: exit 0. 26 `check:*` scripts ran, including `check:money` ("no float arithmetic, no coercion") and `check:generated` ("15 artifacts … every artifact matches its authoring script").
- `npm run prove:verifiers`: exit 0. 26 verifiers `ok`, the rest are "not plantable". Last line: "verifiers: every cited command exists, every benchmark is accounted for".

## 2. Weakened tests or checks?

| Edit | Verdict | Why |
|---|---|---|
| `session.spec.tsx` digit cap | **Stricter** | The old test asserted only the length (10). The new one asserts the exact paise, the refusal field, and both sides of the ₹1 crore edge. |
| `host.spec.tsx` refused row | **Equivalent** under the new design | The test still requires that the row stays on the phone and is not acked. It now also requires the parked reason. |
| `api.spec.ts`, `auth-flow.spec.tsx`, `pipeline.spec.tsx` (requests spaced 61 s) | **Equivalent** | The same burst limit and the same 429 are asserted. Four requests 61 s apart still fall inside the registry burst window. The new cooldown behaviour has its own tests (`auth-otp.spec.ts` path 2/3). |
| Store constructors given `() => T0` (5 files) | Equivalent | A clock is injected. No assertions changed. |
| `postgres.spec.ts` | Stricter | It applies both migrations and expects `otp_pending`. |
| `tools/check-generated.mjs`, `tools/emit-sql.mjs` | Stricter | The two 0002 files were added to the generated set. |
| `ci.yml` "Golden vectors" step removed | **Equivalent** | `check:all` → `check:divergence` = `test:vectors:node && test:vectors:hermes && test:vectors:diff`, the same three commands. Actions are now SHA-pinned and the history scan was added. |
| `.github/gitleaks.toml` | Acceptable | It covers one rule (`generic-api-key`) and one line shape, with a written reason. The pattern is unanchored, so a secret on the same line as a `labelKey:` would be missed (low risk). |
| `package.json` overrides | Acceptable | Patch/minor bumps only, no major-version change in the lockfile: zod 4.6.5→4.6.7, vite 8.3.0→8.3.8, qs 6.15.1→6.17.1, shell-quote 1.10.0→1.12.0, joi, source-map-js. |

**One threshold was loosened.** TB6 (SECURITY-AUDIT) says "verify attempts: 5 per code". That limit is cited by B37. `verifyPerCode` was replaced by 5 per (number, IP), with `MAX_TOTAL_VERIFY_ATTEMPTS = 15` per code. That is three times the guesses per code. It is logged as a "reversible decision" in RUNLOG, not as a TB6 change. The old tests still pass only because they use a single source address.

## 3. Fails-without-fix (reverted, run, restored with `git checkout --`; afterwards `git diff --stat -- apps packages tools` showed only Saket's gradle file)

| C-ID | Line reverted | Result |
|---|---|---|
| C-05 | `WHERE NOT EXISTS` in `postgres.ts:319` | 2 failed: "acks the identical entry…", with `WriteRefused: that day is closed`. The memory-twin case still **passed** without the fix, so the only local proof is a regex model of the SQL text. Real semantics: UNVERIFIABLE-NO-PG. |
| C-09 API | `maximum` on the entry `amount` (`sync/routes.ts:109`) | "expected 200 to be 400" |
| C-09 keypad | `overEntryMax` guards | "expected 1234567800 to be 123456700"; "expected 1000000100 to be 100000000" |
| C-17 | stale guard `session.tsx:1219` | "a new entry is refused … expected true to be false" |
| C-03a | `pg_advisory_xact_lock` `store.ts:211` | "two limiter instances … expected length 3 but got 4" (only against the in-memory lock model) |

## 4. Invariants

Money goes only through the helpers (the reports range uses `add`). The engine has no `Date.now` and no `new Date`. Every new route takes the shop from `shopOf`. No stored totals were added. D2 is untouched. Generated files regenerate identically.

## 5. Correctness

- `scoped`: one reserved connection; `BEGIN` → `set_config(…, true)` → work → `COMMIT`, with `ROLLBACK` on any throw. The connection is released in `finally` and destroyed on an infrastructure error. Because `is_local=true`, the GUC cannot leak to the next user of the connection. Note: after the first transaction on a connection, the GUC reads back as `''` rather than NULL, so `''::uuid` errors. That fails closed. The PG spec accepts "an error or no rows".
- C-05 race: two concurrent pushes both pass `NOT EXISTS`. One inserts, and the other hits `ON CONFLICT DO NOTHING`, reads the row back, compares it and acks. A foreign id is invisible under RLS, conflicts, and is refused. Sound on reading.
- C-11: the IST wall clock plus `businessDate` is correct at 00:30 IST and with a 05:00 start.
- **C-19 × C-23 defect.** After a forward jump, `sqlite.ts` opens `latest.date + 1`, a day that is still in the future. Every later day continues that fictitious calendar. The server refuses to create any day beyond today+1, so those rows are rejected → **parked for ever**.
- **Parking has no way back.** Nothing ever unparks a row. A refusal that a later push or deploy would accept stays stranded on the phone.
- The `values` comment "a thousand of them a day for ten thousand days stays inside a safe integer" is false: 1e9 × 1e3 × 1e4 = 1e16 > 2^53 − 1 ≈ 9.007e15.
- C-01 deploy: `infra/cloud-init.yaml` neither creates the two roles nor supplies `SYSTEM_DATABASE_URL`, and there is no grant SQL or runbook. Production will refuse to boot.

## 6. Simplicity

Kept as the smallest change that works: `pool.ts`, `errors.ts`, `roles.ts`, `business-date.ts`, `phone.ts`, `otp-flow.ts` (one copy instead of two, C-10), `backoff.ts`.
Should be cut or smaller:
- The limiter's in-process `#tails` queue, plus the no-`reserve` fallback. Production always has `reserve`. Require it and delete the queue.
- The `outbox_parked` table duplicates each row's JSON. Use a `parked_reason` column on `outbox`, cleared when the row is replaced.
- The second pool and credential: six `SECURITY DEFINER` lookup functions on one pool would avoid a second role and pool. This is optional.

## Round 2 — diff `3b8ef4a..9c39cdd` (re-verified 2026-11-17)

**Runs, all at 9c39cdd and all by me:**
- `npx vitest run`: `Test Files 127 passed (127)`, `Tests 3876 passed | 108 skipped (3984)`.
- `npm run check:all`: exit 0, 26 checks.
- `npm run prove:verifiers`: exit 0, 26 `ok`.

**Fails-without-fix.** These were run in a separate `git worktree`, after the incident below.
- C-19: with the misdated-day branch disabled, 4 tests fail ("expected { date: '2026-12-10' … } to match { date: '2026-11-17' }").
- Unpark: with `unparkOutbox()` removed from `syncLatest`, 2 tests fail ("expected [ { id: 'ob-e1' … } ] to deeply equal []").
- takeAttempt: with the memory store's cap removed, 2 tests fail ("expected 500 to be less than or equal to 5").

| Item | Verdict |
|---|---|
| C-19: the book moves to the real date | **CONFIRMED, with a residual defect.** I probed it: jump to 11-20, close, correct the clock, then trade 11-17 to 11-19. **When the real date reaches 11-20, the book loads the closed misdated day.** `dayStatus` is `current` and `misdatedDate` is null, so no notice shows, and every entry is refused with `DayClosedViolation` for that whole day. 11-21 then opens normally. Short forward jumps are the common case, so this needs either a fix or an explicit product decision plus a notice. |
| Unpark on launch/foreground | CONFIRMED. `INSERT OR REPLACE` also clears `parked_reason` when a row is re-queued. |
| 5 per code (TB6/B37) | CONFIRMED. `takeAttempt` is one `UPDATE … WHERE attempts < cap`, so it is atomic. The verify limit per (number, source) is gone, and only per-IP verify limiting plus the code cap remain. |
| Role SQL, `swafto-db-roles`, H22 | CONFIRMED on reading. The grants match every table and write path I checked. The passwords never appear on a command line. UNVERIFIABLE-NO-PG (`roles-sql.spec.ts` skips). **Uncertain, not researched here:** whether the RDS master user may set `BYPASSRLS` on a role. Confirm this on the target RDS before relying on the script. |
| Values comment | CONFIRMED. 9.007e15 / 1e9 ≈ 9.0 million maximum-size entries. |
| Limiter queue removed | CONFIRMED. The constructor now refuses a runner without `reserve`. |
| `outbox_parked` → columns, with migration | CONFIRMED. The migration probes with `SELECT`, then runs `ALTER` + fold + `DROP` in one transaction, and is a no-op on a fresh or already-migrated install. A pre-parking install (the phone's current build) only gains two nullable columns, so no queued row is touched. The tests cover both upgrade paths. |

**Edited tests in the round-2 diff.** `rate-limit.spec.ts` adds `reserve` to its runner: equivalent, since `reserve` is now required. `auth-ratelimit-atomic.spec.ts` replaces the fallback test with "refuses a runner without reserve": that matches the removed code. `auth-otp-pg.spec.ts` changes from `bumpAttempts` to `takeAttempt` and is equivalent or stricter. `auth-otp.spec.ts` loses "a stranger's guesses don't stop the owner", which is the intended consequence of restoring TB6, and gains RT2-1/RT2-2 tests. `repo-equivalence` now asserts `revokeDevice`'s return value, which is stricter. **None is weakened.** Two behaviour changes are worth a reviewer's eye, both logged as CTO decisions: the global SMS breaker now counts only unregistered numbers, and a known, unrevoked device of the account skips the per-number send budget.

**`docs/governance/REVIEW.md` and `docs/spec/SMS-TEMPLATES.md`** were changed by no Wave 2 commit (`37c9676..15c563c`). Their last commits are 2026-09-21 (Build Loop). REVIEW.md only appears in prove's "STALE judgement" list, which is a reminder, not a change.

**INCIDENT: a planted defect was committed.** My `prove:verifiers` run planted the layout defect `flexBasis: '30%'` in `apps/mobile/src/components/Shell.tsx` at about 09:50. Commit **15c563c** ("close RT3-1 membership oracle", 09:50:22) was made concurrently and captured that planted line plus the regenerated `reports/.layout-entry.mjs`. The harness then restored the file, so the working tree now differs from HEAD in exactly those two files, and is byte-identical to 9c39cdd (`git diff --stat 9c39cdd` is empty for both). **Fix: commit the working-tree versions of those two files.** Lesson: do not commit while a prove or revert run is in progress. I ran every later revert in an isolated worktree.
