# Wave 3 — independent verifier and simplicity gate

2026-11-17 · diff `85eb766..1ec132a` · every run and revert was done in separate git worktrees in the scratchpad. The main tree was never touched.

## Runs (worktree at 1ec132a)

- `npx vitest run`: `Test Files 130 passed (130)`, `Tests 3917 passed | 110 skipped (4027)`, exit 0.
- `npm run check:all`: exit 0, 26 checks. `check:money` linted 326 files, clean.
- `npm run prove:verifiers`: exit 0, 26 `ok`. The first run reported `sms … STILL PASSED`. That was an artefact of my worktree: the `@swafto/*` links resolved to the main tree's `packages/`, so the plant never reached the import. I relinked `@swafto/*` to the worktree, planted the defect by hand (`check:sms` exit 0 → 1), and re-ran the whole proof: exit 0. **Note for anyone using a worktree:** link `@swafto/*` to the worktree, or the proof is not proving anything.

## 1. Weakened tests?

None. `wave2-data.spec.ts` C-06 is **equivalent**. The route now appends through `appendEntries`, so the outage, the constraint refusal and the unknown error are injected at that seam too. Without the stubs, the memory `appendEntries` would succeed and the fault would never be exercised. `repo-equivalence.spec.ts` only **adds** two contract cases, `daysBefore` and a mixed `appendEntries` batch.

## 2. Fails-without-fix (reverted in the worktree, restored by `git checkout -- .`)

| Fix | Revert | Result |
|---|---|---|
| Closed-day memo | `memo.get` → `undefined` | 5 failed, including "a WARM read does not load the ledger" |
| Per-shop limiter | push hook → `false` | "expected 200 to be 429" |
| `/ready` draining | `isDraining` check disabled | 2 failed, "expected 200 to be 503" |
| Set-based push | every row sent down the per-row path | "expected 306 to be 9" statements; fallback case "expected +0 to be 1" |

## 3. Invariants

- **Is the memo a stored total?** In my reading, no, **on one condition.** It is a process-local cache of a pure step (`creditOutstanding` and `supplierOutstanding` read only that day's entries plus the incoming balances, which are in the key). It is bounded, never persisted, and only holds closed days.
- **Invalidation is complete for the inputs that matter.** UPI confirmations, adjustments, item lines and credit limits do not feed the step. Corrections are new entries on the open day. Redaction changes no figure.
- **The condition: D7 must hold.** The `entries_reject_closed_day` trigger reads `days.state` without `FOR SHARE` (ARCH-09). An insert can therefore pass the trigger, a close can commit concurrently, and the entry lands in a closed day after it was memoised. The 1 % shadow re-derive catches that only on 1 % of reads. **Must fix: `SELECT state … FOR SHARE` (or `FOR KEY SHARE`) in both day triggers.** That removes the race at its source, after which the shadow check can go.
- **Purge eviction never fires in production.** `purgeShop` runs in the `purge-due` job, which is a different process with its own memo. The API process keeps the erased shop's steps until LRU evicts them. They are unreachable, because `daysBefore` returns none, but the comment "must not outlive it in memory" is false across processes. Fix the comment, or check deletion state on read.
- Money goes through the engine and `add`. The engine is clock-free (no package changes). The shop limiter uses `shopOf`.

## 4. Set-based push, read only (UNVERIFIABLE-NO-PG)

- Savepoints are balanced on every path. Infrastructure errors are re-thrown, which rolls back the whole push → 503.
- Outcomes are kept by index, so the order of `rejected` is preserved.
- **Concurrent push races are sound.** Rows not returned by `RETURNING` are re-decided by `appendWith`. A close or foreign-id race fails the set statement or the row and falls back to the per-row path.
- **Low:** if one batch carries two copies of an id with *different* content, the first index is reported `inserted` by id alone. Which copy `ON CONFLICT DO NOTHING` actually kept is not determined. Fix: send rows with a duplicated id down the per-row path.
- **Changed semantics, deliberately:** all plain entries of a push are now one transaction, not one per row. Savepoints keep row independence.

## 5. Simplicity

- `shutdown.ts` and `shop-limit.ts`: the smallest change that works. The limiter is per process, so N instances give N× the ceiling. State that.
- `inScope` with AsyncLocalStorage: acceptable for read routes. If a statement errors, the shared transaction is aborted for the rest of that request.
- **Cut** the memo's 1 % shadow re-derive once D7 locks. Until then it is the only guard.
- `tools/load/*` (about 1,100 lines) is reasonable for one-off tooling. The roughly 12k lines of committed JSON could live outside the tree.

## 6. Load evidence

- Every `*.md` table step I compared (8 files) matches its JSON exactly: req/s, p50, p95, p99, max and error %.
- Every load summary states **Mode memory, excludes PostgreSQL**, the shared machine, and the timer floor.
- **`pg-roundtrips.md` has no caveat.** It counts statements against a recording fake (`closedDaysInFake` in the JSON), not a measured Postgres. Add that line.
- No document claims the p95 target is met from these memory-mode runs.

## Round 2 — diff `e0c93ac..26516cd`

Done in two scratchpad worktrees, with `@swafto/*` relinked to the worktree's own `packages/`.

**Runs:**
- `npx vitest run`: `Test Files 132 passed (132)`, `Tests 3933 passed | 111 skipped (4044)`.
- `npm run check:all`: exit 0, 26 checks.
- `npm run prove:verifiers`: exit 0, 26 `ok`.

### 1. Test edits

None is weakened.
- The two shadow-check tests were deleted along with the shadow check itself (`shadowRate`/`shadowMismatches` are gone). Their guarantee now comes from migration 0003 (`FOR SHARE`), which only a database run can prove (the `postgres.spec.ts` cases, CI only).
- The `push-roundtrips` fallback test was replaced and is **at least as strong**. One refused row in 1000 now requires 999 inserted, the exact constraint on the bad row, and fewer than 100 statements. Closed-day rows and duplicate ids get their own case, which fixes the duplicate-id finding from round 1.
- `wave2-data` now finds 0002 right after 0001 rather than last. That is equivalent once 0003 exists.

### 2. Fails-without-fix

All 9 fail when reverted, and each was restored clean.

| Item | Failure |
|---|---|
| Parse-time validation | "expected 1000 to be 995" |
| Bisection | the O(log n) test fails |
| `PushTooHard` cap | "expected null to be an instance of PushTooHard" |
| Heavy bucket | "[200 ×12] to equal [200, 200, 429 …]" |
| Chunked export | "slice 1 …" byte mismatch |
| Shutdown exit 0 | 2 failed, "expected 1 to be +0" |
| Memo TTL | 1 failed |
| Erasure counter | 1 failed |
| 0003 down | "to include 'CREATE OR REPLACE FUNCTION entries_re…'" |

### 3. Migration 0003

`FOR SHARE` requires UPDATE privilege on `days`. `roles.postgres.sql` grants `swafto_app` `SELECT, INSERT, UPDATE, DELETE` on `days`, and the RLS policy has no `FOR` clause, so it covers row locking. **No must-fix.** No transaction both shares and then updates the same day row (`upsertDay` is its own transaction), so I find no deadlock path. A long push can make a close wait, and past `statement_timeout` that returns a retryable 503.

### 4. A/B evidence

- All 12 rows in `ab-summary.md` match the six JSON files.
- The change to the "before" harness (a per-shop index in `memory.ts`) is disclosed, and it makes "before" faster, so the comparison is fair.
- Two wordings should change. "-4.1 %" is (0.755−0.788)/0.788 = −4.2 %, from three runs with overlapping ranges: it is no measurable difference, not a saving. The after rep-3 outlier is called "a host disturbance, not the code" without any evidence; it should say "unexplained".

### 5. Flakiness

Idle durations, with vitest's default 5 s timeout:

| Test | Idle duration |
|---|---|
| RT2-2 in `auth-otp.spec.ts` | 907 ms |
| `auth-flow` A1→T1 | 771 ms |
| `dev-server` entitlement | 521 ms |

That is 5.5–10× headroom. RT2-2 is the most CI-flaky: it is CPU-bound, with hundreds of sequential injected requests, each paying for HMAC plus the rate-limit store. The other two pay first-test cold-start costs. Under contention from parallel workers, a 5–10× slowdown is enough to time out.

### 6. New must-fix: an outbox livelock

I probed it in a test against the push fake.
- 4 database-refused rows in a 1000-row push hit `MAX_INSERT_ATTEMPTS`, giving `PushTooHard`.
- 6 such rows in a 200-row push do the same.
- `PushTooHard` is a 503, so no row is ever parked. The phone resends the same batch for ever, and every later batch waits behind it (FE-5 order).
- Parse validation now removes the known causes, but any unforeseen refusal class wedges the shop.

Fix: past the cap, return the rows still unresolved as per-row `rejected`, with a retryable reason the phone can park. The phone already unparks on launch. Do not 503 the whole push.

## Round 3 — diff `26516cd..bc78ec0`

I verified this in a worktree, with `@swafto/*` relinked.

**Runs:**
- `npx vitest run`: `Test Files 132 passed (132)`, `Tests 3937 passed | 111 skipped (4048)`.
- `npm run check:all`: exit 0.
- `prove:verifiers` was not re-run, because no file under `tools/` changed.

**The livelock probe, re-run against the push fake:**

| Push | Result |
|---|---|
| 4 refused in 1000 | no throw; `stored 996`, `entries_amount_ck 4`; 257 statements |
| 6 refused in 200 | no throw; `stored 194`, `entries_amount_ck 6`; 259 statements |
| 143 refused in 1000 | no throw; `stored 88`, 17 refused, 895 `push_deferred`; 473 statements |

No push becomes a whole-push 503. Rows reported stored are exactly the stored rows.

**On the phone.** A `push_deferred` row is parked and is not resent by the next drain. It is sent once more on launch or foreground. No phone code changed; this uses the existing park and unpark path.

**Fails-without-fix:**
- I made the past-cap path throw an infrastructure error again. The two cap tests fail, with "expected 503 to be 200".
- I removed `unparkOutbox()`. The phone test fails, with "expected length 2 but got 1".
- **Note:** the route test "6 refused rows spread across 200 … (fails when the cap is a whole-batch 503)" did **not** fail under that revert. `MAX_INSERT_ATTEMPTS` went from 64 to 128, so 6 refused rows in 200 no longer reach the cap. Its title overclaims. The far-past-cap test carries that guarantee instead.

**Tests weakened:** none. The `PushTooHard` test was removed together with `PushTooHard` itself, and its successor asserts the new contract. The internal work cap was doubled. It is not a benchmark threshold.

**Verdict: Wave 3 PASS.** This depends on the CI Postgres run of the 0003 `FOR SHARE` and set-push specs, which are UNVERIFIABLE-NO-PG here.
