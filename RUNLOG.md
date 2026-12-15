# RUNLOG — productionize

Append-only log of what was done and the evidence for it. Times are IST.
Plan: docs/audit/PLAN.md · Findings: docs/audit/REPORT.md

## 2026-11-17 — Wave 0: setup

**Agent mapping (reversible decision, logged).** The brief names roles that have no
agent definition in this workspace. They are mapped as follows:
- code-simplicity-gatekeeper → `Plan` agent with a simplicity brief
- red team → `appsec-engineer` with an adversarial brief, scoped to this repo and localhost
- worker-verifier → a separate `general-purpose` verifier that re-runs evidence and is never the agent that wrote the code
- cdo / data-platform-architect → `data-engineer`
- product-designer / user-researcher / design-system-lead → `ux-designer` + `screen-designer`

**Conflicts with CLAUDE.md, resolved in CLAUDE.md's favour (logged):**
- `TASKS.md` is generated → the plan is in `docs/audit/PLAN.md`.
- `BENCHMARKS.md` is SHA-locked → the brief's targets are reported against it and never written into it.
- The brief says to commit after each wave → commits go to the local `productionize` branch only. Nothing is pushed.

**Environment repairs (local, reversible):**
- `node_modules/@swafto/*` symlinks pointed at `/g/SWAFTO/...`, a drive that no longer exists after the repo moved to `D:`. 92 of 120 test files failed on `Cannot find package '@swafto/values'`. Re-linked as directory junctions to `D:\SWAFTO\code base\...`.
- The PATH has Node v26.13.1, but `.nvmrc` and `engines` require 24. Downloaded node-v24.22.3-win-x64 into the session scratchpad and checked it against the published SHASUMS256 (`OK`). All runs in this log use v24.22.3 unless stated otherwise.
- Docker Desktop was not running, so `pg-up` failed with "Docker daemon not reachable". Started Docker Desktop.

**First baseline (broken environment, Node 26, no DB) — recorded so the record is honest:**
`npx vitest run` → Test Files 92 failed | 28 passed (120); Tests 667 passed | 29 skipped. `check:all` → exit 1 (`ERR_MODULE_NOT_FOUND @swafto/values`).

**Phone:** `adb devices` → `10BE6H031T000BN device`. Model I2219, Android 16, 1080x2408. `com.swafto` versionName 1.0 is installed, last updated 2026-10-26 19:53. The app has existing test data ("TEST STORE D"). It will **not** be cleared: installs use `adb install -r`, which keeps data.
Before-screenshot: `docs/ui/before/01-launch.png` (Today screen).

**Untouched pre-existing working-tree changes:** `apps/mobile/android/gradle/wrapper/gradle-wrapper.properties` (Gradle 8.14.3 → 9.7.1, uncommitted, not mine) and the untracked `reports/.ht51/`. Neither is staged in any commit of mine unless a later entry says so.

**Baseline on Node 24.22.3, environment repaired, Docker not yet up (07:53):**
`npx vitest run` → **Test Files 120 passed (120); Tests 3720 passed | 87 skipped (3807)**. The 87 skips are the suites that need Postgres.
`check:all` → exit 1. The cause was environmental: the repo's tools shell out to `git ls-files`, and git refuses with "dubious ownership" because the folder's owner SID differs from the current user. Fixed **without** touching global git config: the helper `scratchpad/env.sh` sets `GIT_CONFIG_COUNT=1 safe.directory=D:/SWAFTO/code base` for the session only. A permanent fix (`git config --global --add safe.directory`) is left for Saket.

**Wave 1 audit launched (08:0x):** 8 auditors in parallel, under the shared brief `docs/audit/AUDIT-BRIEF.md`: architecture+data, devops-sre, backend, mobile, security-architecture, red-team, ux, simplicity. Findings go to `docs/audit/findings/`.

**Postgres is unavailable for this session.** Docker Desktop cannot run its Linux engine because WSL is not installed (`wsl -l -v` → "The Windows Subsystem for Linux is not installed"). Installing WSL needs admin rights and a reboot, so it was not attempted unattended. I downloaded portable PostgreSQL 17.9 binaries into the scratchpad, but **starting them was refused by the session's permission policy**. I have not worked around that refusal. Consequence: the 87 Postgres-gated tests skip, and DB-level claims can't be reproduced here. This is a request for Saket (see STATE/summary).
`check:layout` needed Playwright's headless Chromium → `npx playwright install chromium-headless-shell` (local download, free).

## Wave 1 — AUDIT: progress note
1. 8 auditors finished. Raw findings: S1 1 · S2 43 · S3 ~80 · S4 ~20 (`docs/audit/findings/*`), consolidated into 24 S1/S2 rows C-01…C-24 in `docs/audit/REPORT.md`.
2. Clean: no secret in the tree or its history (`check:secrets` → "none found"), no auth bypass, no cross-tenant path (red-team PoCs `p1_tenant.mjs` etc. all failed to cross).
3. One S1: C-01, RLS is inert (needs Postgres to verify the fix).
4. Biggest launch risks: the OTP layer (memory store, race, pumping), day boundaries (open day never rolls over — live on the phone), a release build pointing at localhost, and topology (HUMAN: spend).
5. Evidence: `docs/audit/evidence/baseline-*.txt`; `check:prose`, `check:governance` and `check:secrets` all pass on the new docs.

## 2026-11-17 — Wave 2: FIX S1/S2 (commit d1c2ffd, pre-retest)

Four owners worked in parallel, one per folder (`docs/audit/FIX-BRIEF.md`): API-AUTH, API-DATA, MOBILE, PLATFORM.

**Evidence (re-run by the CTO, Node 24.22.3):**
- `npx vitest run` → **Test Files 126 passed (126); Tests 3861 passed | 103 skipped (3964)**, exit 0. The baseline was 120 files and 3720 passed. Skips went from 87 to 103 because the new Postgres specs skip without a DB. Full output: `docs/audit/evidence/wave2-vitest.txt`.
- `npm run check:all` → exit 0 (`docs/audit/evidence/wave2-checkall.txt`). Before that, `check:registry` failed on five audit-doc lines, which stated measured values in units the registry treats as claims about its minimums. I reworded those lines to cite the token or registry name. The check was **not** exempted or changed.
- `npm audit --audit-level=high` → exit 0. `npm audit --omit=dev` → 7 moderate (before: 1 critical, 1 high, 7 moderate). The remaining moderates carry written exceptions in PLATFORM's report: `fast-xml-parser` via RN CLI build tooling, and dev-only `minimatch`.
- Fails-without-fix: each engineer reverted the key line and quoted the failing test (API-DATA: 25 RLS cases, 2 replay, 2 bound, 1 range, 1 business-date. API-AUTH: atomic limiter 4/5. MOBILE: 4/2/1/3/1/2). An independent verifier is re-checking a sample.

**Status per C-ID:**
- FIXED: C-03, C-04 (boot guard), C-06, C-08, C-09, C-10, C-11, C-17, C-18, C-19, C-23, C-24 (critical/high).
- FIXED in code but UNVERIFIED-LOCAL because no Postgres: C-01 (S1), C-02, C-05, C-07.
- PARTIAL: C-16 (the release guard needs a build and the production domain, both HUMAN) and C-21 (device list done; refresh rotation deferred).
- ASSESSED: C-22 (`docs/audit/findings/mobile-sqlcipher.md`, GC-REVIEW).

**Reversible decisions taken (logged so they can be revisited):**
| Decision | Value | Why |
|---|---|---|
| Per-entry money bound | ₹1 crore (`MAX_ENTRY_PAISE` in `@swafto/values`), on every money field | Small-shop ceiling; keeps sums far below MAX_SAFE |
| OTP cooldown / caps | resend cooldown 60 s; 60 sends/h per IP; 500 sends/h global with a 1 h pause; verify 5 per source, 15 per code, 100/h per IP | Close the pumping and lockout paths found by the red team |
| DB timeouts | statement 5 s, request 30 s, connection 60 s, `/ready` 2 s, `Retry-After` 5 s | Fail fast, and never hang a 3G client |
| Date window | entries/days at most today+1; a new day at most 366 days back | Allows clock skew and late offline sync; blocks far-future dates |
| Report span | at most 366 days | Bounds the cost of a read |
| Stale open day | blocks new entries from Today and parties; never auto-rolls or auto-closes; entries from the day-close list are still allowed | D7, and closing needs his cash count |
| Forward clock jump | the next day opens after the misdated closed day, with a notice | Makes the book usable without editing a frozen day |
| Refused sync row | parked, visible on Today, not resent | Stops infinite resends |
| trustProxy | loopback by default (Caddy on the same box) | The per-IP caps need the real client IP |
| Billing data on erasure | export masks the token; purge deletes the billing rows | **GC-REVIEW**: Play is merchant of record; GC to confirm retention |

**Two-role DB model (C-01):** production needs `DATABASE_URL` (NOBYPASSRLS) and `SYSTEM_DATABASE_URL` (BYPASSRLS, used for 6 pre-tenant lookups). The server refuses to boot otherwise. → HUMAN at deploy.

**Wave 2 gate, first pass → BLOCKED.**
- Red-team retest (`docs/audit/findings/red-team-retest.md`): RT-1, RT-2, RT-4 and RT-6 PASS. Three S2 FAILs:
  - RT2-1 (new): the OTP attempt cap is checked after the compare, so 2000 concurrent guesses at 1 ms simulated latency were all compared.
  - RT2-2 (new): the 500/h global breaker is a free denial of sign-in and of deletion.
  - RT-3: partial.
  - RT-5 stays open, scoped to Wave 3.
- Verifier (`docs/audit/findings/verifier-wave2.md`): re-ran vitest (3861 passed / 103 skipped), `check:all` exit 0, `prove:verifiers` exit 0 (26 ok). Spot-checked fails-without-fix for C-05, C-09, C-17 and C-03a: all failed as claimed.
  - REFUTED C-19 in effect: it recovered onto a future calendar the server refuses.
  - Flagged TB6: verify attempts were loosened from 5 to 15 per code, while B37 cites 5. CTO ruling: **revert to 5** (CLAUDE.md: never move a threshold).
  - Must-fix: unpark path, DB roles in deploy, a false overflow comment. Simplicity cuts: limiter queue, `outbox_parked` table.
- CTO decisions for round 2 (reversible, logged):
  - The global SMS ceiling counts only sends to numbers without an account.
  - A known device bypasses the per-number send budget, but not the cooldown.
  - C-19 recovers onto the REAL business date, carrying cash.

**Process defect (CTO's own error, logged):** commit 15c563c was made while the verifier's `prove:verifiers` run had a defect planted (`Shell.tsx` `flexBasis: '30%'`), so the commit captured it. The verifier caught it. Fixed in the next commit: `git diff 9c39cdd HEAD -- Shell.tsx .layout-entry.mjs` → 0 lines. **Rule from now on: no commit while any verifier or prove run is live.** Verifiers run reverts in a separate git worktree.

**Wave 2 gate rounds 2–2c:**
- Round 2 (9c39cdd) closed RT2-1, RT2-2 and RT S4. The verifier confirmed all 7 must-fixes, re-ran fails-without-fix for C-19/unpark/takeAttempt in a separate worktree, and found no test weakened. New S2 RT3-1 (membership oracle while the breaker is tripped) → fixed (15c563c). RT3-1b (cooldown oracle) → fixed with a decoy pending code (427a73d). The C-19 residual, when the real date reaches a misdated closed day, now shows an explicit notice (one day per date is a data-model limit; decision 1's migration must lift it).
- Final evidence at 427a73d: `npx vitest run` → **127 files passed; 3877 passed | 108 skipped**. `check:all` → exit 0 (`docs/audit/evidence/wave2r3-checkall.txt`). Red team "Round 2c": six rapid requests → `202×6` for both registered and unregistered (before: `202,202,202,429,429,429`); 200 concurrent guesses at a decoy → all 401; no SMS, no account.

## Wave 2 — progress note
1. **Gate: PASS** (red team Round 2c + verifier Round 2). No open S1/S2 in Wave 2 scope. RT-5 is scoped to Wave 3.
2. Fixed: C-03, C-04, C-06, C-08, C-09, C-10, C-11, C-17, C-18, C-19, C-23, C-24, plus RT2-1/RT2-2/RT3-1/RT3-1b. C-01 (S1), C-02, C-05 and C-07 are fixed in code but **UNVERIFIED without Postgres**; their Postgres specs are written and run in CI.
3. Tests: 3720 → 3877 passing; `check:all` and `prove:verifiers` green; `npm audit --audit-level=high` exit 0.
4. HUMAN: H22 (DB role secrets), H23 (RT-3 residual decision + support recovery), the production domain (C-16), DLT/SMS (C-04), GC-REVIEW on C-07/C-10/C-22. Open question to check on RDS: can the master user grant BYPASSRLS?
5. Process error logged and fixed: a commit captured a verifier-planted defect. No commits while verifiers run.

## 2026-11-17 — Wave 3: SCALE (commit 1ec132a)

**Tooling:** `tools/load/` (dependency-free generator plus a load server; `--pg` mode documented in `tools/load/README.md` but **unrun here**, because there is no Postgres). Evidence is in `docs/audit/evidence/load/`.
**Environment, stated plainly:** one Windows laptop (i5-13420H, 12 threads), with the server and 4 generator processes on the same machine. **In-memory repo, so these figures exclude Postgres entirely.** The idle event-loop floor on Windows is ~16 ms p50, so read loop-delay figures against that.

**Realistic mix** (each VU = one shop; 15 s mean think time; mix justified from `client.ts`/`host.tsx`): **p95 ≤ ~6 ms and 0 errors at every step from 100 to 2000 VUs**; ~70 req/s at 1000 VUs, using ~10 % of one core. This meets the brief's target **for the API process alone**.

**Stress mix (1 s think, ~60× harsher)**, `before-curve.md` vs `after-curve.md` (after = memo + limiter + shutdown, measured before ARCH-08):
| VUs | before req/s / p95 / err | after req/s / p95 / err |
|---|---|---|
| 600 | 593 / 6.9 ms / 0 % | 596 / 7.6 ms / 0 % |
| 750 | 748 / 7.8 ms / 0 % | 639 / 379 ms / 2.3 % |
| 900 | 874 / 9.8 ms / 1.2 % | 663 / 710 ms / 1.7 % |
The after-build saturated earlier and used more server CPU per request (54 % at 437 req/s vs 27 % at 445). SCALE attributed this to machine noise. **The CTO does not accept that without an A/B**: an interleaved, repeated before/after run on the final code is scheduled after the Wave 3 reviews (they would contend for CPU).

**Postgres round trips (counted, not timed; includes the auth lookup):** 100-entry push 401 → 9; 1-entry push 5 → 9; summary 18 → 9; alerts 22 → 10; outstanding 26 → 11 (set-based push ARCH-08, and one scoped transaction per read request).
**Read fold, CPU only:** warm read at 109.5k rows 6.4 ms → 0.88 ms (closed-day memo). The audit's 230 ms / 1406 ms did not reproduce on this machine.
**Uptime:** not measurable here. Code-level support added: graceful shutdown (`/ready` → 503 while the listener is open, drain, deadline, pools closed last). The service is stateless now that OTP is in Postgres. 99.9 % still requires the HA topology (C-13, HUMAN: spend).

**Wave 3 gate rounds (26516cd, bc78ec0):**
- Round 2 fixed RT-W3-2: parse-time validation plus bisection, so 1 bad row in 1000 costs 72 statements, down from 3010.
- Round 2 fixed RT-W3-1: a heavy per-shop bucket plus chunked export, so 40 concurrent exports block the loop for 4 ms instead of 5.3 s.
- Round 2 also fixed ARCH-09 (migration 0003, `FOR SHARE` in the day triggers) and RT-W3-3/4/5.
- A/B load (interleaved, 3 reps each, `ab-summary.md`): CPU per request at the 750 step was 0.788 ms before and 0.755 ms after, −4.2 %, **within noise**. The earlier suspected regression is not real.
- The verifier found an outbox livelock: past the cap, the whole push returned 503. Fixed in bc78ec0 with per-row retryable `push_deferred`. The verifier confirmed it: 4/1000 and 6/200 → 200, and the phone parks deferred rows and retries once per launch.
- Evidence: vitest 132 files / **3937 passed / 111 skipped**; `check:all` exit 0 (`wave3r3-checkall.txt`).

## Wave 3 — progress note
1. **Gate: PASS** (red team Round 2, verifier Round 3), conditional on CI Postgres passing the 0003 and set-push specs (UNVERIFIED-LOCAL here).
2. API process, realistic mix, memory repo: p95 ≤ ~6 ms and 0 errors from 100 to 2000 VUs. **Postgres latency is unmeasured.** Round trips (counted on a fake client): 100-entry push 401 → 9, summary 18 → 9.
3. Scale fixes: closed-day memo, per-shop and heavy-route limits, set-based push with bisection, one scoped transaction per read, graceful shutdown, `FOR SHARE` day triggers.
4. Remaining: run `tools/load` in `--pg` mode on real Postgres (needs DB access); 99.9 % needs the HA topology (HUMAN, C-13). RT-5 is reduced: an open day's read is still 20–39 ms at 100k entries (CPU).
5. Process: two agent crashes on network errors were recovered with no loss; a contention-induced flaky run was caught before commit. Three tests run near the 5 s timeout and go into Wave 4.

## 2026-11-17 — Wave 4: INDUSTRIAL STANDARDS (pre-verification commit)
Three owners (API, MOBILE, PLATFORM). Reported, and partly re-run by the CTO:
- Coverage, business logic: API src 87.5 → 88.81 % lines (B5 ≥ 85 % met), branches 77.94 → 81.2 %, with every business directory ≥ 80/80. Mobile store/app/net/host 91.29 % lines / 86.80 % branches, whole suite. Engine 96.15 % statements / 91.91 % branches (B3 asks 100 % branch: still a reported MISS, not gated, not moved). CI gates coverage at 80/80.
- OpenAPI 3.1, generated: `docs/api/openapi.json` (33 routes), checked by `check:generated`.
- Logging: one `request completed` line per request; one level-50 event per 5xx/unhandled; redaction of phone/OTP/tokens/amounts. CloudWatch filter `{ $.level >= 50 }` in `docs/runbooks/error-tracking.md` (HUMAN to apply; alarm cost ~$0.10/month, an estimate by PLATFORM).
- Config: validated at boot; `docs/infra/CONFIG.md` + `check:config-docs` (with a `--prove` plant).
- Engine purity check `check:purity` (ADR-012) in `check:all`, registered with `prove:verifiers` (Date.now plant).
- Refresh-token rotation with reuse detection, plus a CTO-mandated **120 s grace** for a lost-response retry on 3G (reversible decision). Mobile client stores the rotated token, single-flight.
- Mobile error boundary; release build refuses the debug key; `versionCode` from env; R8 + shrinkResources (UNVERIFIED-BUILD: no SDK, H14).
- CTO run: `npx vitest run` → **144 files passed; 4117 passed | 114 skipped**. The CTO's `check:all` + `prove:verifiers` run was **killed by Claude Code for low system memory** and is not yet re-proven by the CTO. Gate review (verifier + red team) is pending.

## 2026-11-17 — Postgres available (Saket installed WSL) — the DB-level claims, finally run
- Docker Desktop now runs on WSL 2; `node tools/pg-up.mjs` → `swafto-pg-test` on :55432.
- **First real run of every Postgres-gated spec: 23 failed / 4210 passed.** Everything marked UNVERIFIED-LOCAL had been unproven, and this run says so plainly.
- Root causes (PG-FIX):
  - **1 real product defect:** `migration4Down` lacked `ALTER TABLE IF EXISTS`. Fixed in the generator.
  - **22 harness defects:**
    - the OTP spec applied only migration 0001;
    - the race tests shared one pg Client between two "concurrent" connections, so the races were never real;
    - invalid-UUID seeds;
    - two stale expectations, after FE-11 parking and C-06's infra-error class;
    - SQLite per-append journalling made one spec slow.
  - One assertion was rewritten to the accepted grace semantics (gens [1,2], no reuse); the CTO reviewed it. No timeout was raised and no assertion was loosened.
- **CTO re-run with DATABASE_URL set: `npx vitest run` → 144 files, 4233 passed / 4233, 0 skipped. `check:all` exit 0.**
- Now proven against real Postgres 17: C-01 RLS (non-superuser role cannot see a foreign shop), C-05 replay after close, OTP `takeAttempt` atomicity and single-use `clear`, refresh-rotation race and grace, 0003 `FOR SHARE` (a close waits for an in-flight insert).
- Still unmeasured: Postgres **latency** under load. `tools/load --pg` is now runnable; it goes into Wave 6.
- H23 decided by Saket (accept + support recovery path); recorded in HUMAN-ACTIONS.

**Correction (found by the Wave 4 verifier, logged rather than silently edited):**
- The Wave 4 entry's "API src 87.5 → 88.81 % lines, branches 77.94 → 81.2 %" came from the API engineer's report and was **not re-measured by the CTO**. The verifier measured `coverage:api` (whole suite, DATABASE_URL set) at **93.51 % lines / 87.5 % branches / 92.12 % statements**, and API-only at 93.47 / 87.37.
- The engine "91.91 % branches" is the **whole-suite** figure. The CI engine gate runs engine tests only and measures **88.49 % branches**. Both pass the 80 % gate; B3 (100 % branch) remains a reported MISS.

## Wave 4 gate
- **worker-verifier:** PASS WITH FIXES (`verifier-wave4.md`). No test weakened; 8/8 plants failed their tests in a worktree; coverage gates enforced (probe at 95 → exit 1); vitest 4233/4233 with Postgres; `check:all` exit 0; `prove:verifiers` 27 ok.
- **redteam-access-control:** **0 S1 / 0 S2, PASS** (`red-team-wave4.md`); 4 S3 + 4 S4 to fix before GA.
- **code-simplicity-gatekeeper:** PASS, 14 cuts (`simplicity-wave4.md`). One is a behaviour bug: the "heavy" bucket is built in two files, so the limit is doubled.

**Wave 4 hardening round (red-team S3/S4 + simplicity + verifier items):**
- NUL/invalid input → 400, never 500 or level 50 (50 NUL renames → 50×400, 0 level-50 lines).
- Unsafe `TRUST_PROXY` / `LOG_LEVEL` and unset `NODE_ENV` refused in production.
- A grace refresh is logged (`refresh_grace_used`), and a second consecutive grace revokes.
- Client text is no longer echoed in logs; redaction goes 5 levels deep.
- Stub SMS store is bounded.
- The heavy bucket is truly one per shop (it was two).
- `_deps.ts` replaces 10 copies of the test deps block.
- The redaction test now runs through real requests; the race test is tightened.
- Fails-without-fix: 16 failures against HEAD src in a worktree.
- `CONFIG.md` updated with the new production rules by the CTO (`check:config-docs` OK).
- CTO run with DATABASE_URL: **`npx vitest run` → 145 files, 4253/4253 passed**. The CTO's `check:all` was **killed by Claude Code for low system memory** before finishing. The engineer reported `check:all` exit 0 on the same tree, but the CTO has not re-proven it. **Re-run `npm run check:all` on resume.**
- Accepted residual (3G): two consecutive lost refresh responses force a re-login. The base rotation design already behaves this way; watch it in beta.

## Wave 4 — progress note
1. **Gate: PASS** (worker-verifier, redteam-access-control 0 S1/S2, code-simplicity-gatekeeper).
2. Coverage (verifier-measured): API 93.51 % lines / 87.5 % branches; mobile 91.29 / 86.80; engine whole-suite 96.15 % statements / 91.91 % branches (engine-only gate 88.49 % branches). CI gates at 80/80, enforced. B3 is a reported MISS, not moved.
3. Shipped: OpenAPI (33 routes, staleness-checked), structured logs + one level-50 event per 5xx, validated and documented config, engine purity check, refresh rotation with 3G grace, mobile error boundary, release-signing guard + R8 (UNVERIFIED-BUILD, H14).
4. Postgres now runs locally. The first real run found 1 migration defect and 22 harness defects; all fixed, 4253/4253.
5. Pending re-proof: `check:all` on this exact tree (memory). Next: Wave 5 (phone UI; needs H14 steps 1–5 from Saket), then Wave 6.

## 2026-11-18 — H14 (Android build environment), steps 1–5
- Saket installed JDK 17 (`openjdk 17.0.21`, user `JAVA_HOME` = Eclipse Adoptium; a Microsoft JDK 17 is also set machine-wide — harmless, user wins) and Android Studio, and set `ANDROID_HOME`.
- **SDK licences: accepted by the CTO on Saket's explicit instruction** ("can u do that", in reply to the CTO noting the acceptance is legally his). `sdkmanager --licenses` → "All SDK package licenses accepted" (8 licence files in `%LOCALAPPDATA%\Android\Sdk\licenses`).
- Installed and verified by `source.properties`: platforms;android-36, build-tools;36.0.0, ndk;27.1.12297006 (the first download was corrupt and was retried), cmake;3.22.1, platform-tools.
- `apps/mobile/android/local.properties` (gitignored, machine-local) now points at the new SDK.
- Not done, and not needed for a debug build: the release keystore and the signing properties (H14 steps 6–7, Saket's).

## 2026-11-18 — Wave 5 incident INC-01 (see qa/swafto-retail-desk/RESULTS.md)
The `com.swafto` package and its synthetic "TEST STORE D" data were **uninstalled on the phone at 10:11:01** (`deletePackageX`); the caller is unrecorded. No session command uninstalls; the CTO's commands at that minute were a read-only backup attempt. **CTO miss:** an empty `pm path` at 10:12 was not noticed, and the CTO installed fresh at 10:32 instead of stopping. Now an abort condition. QA-02 (the "splash hang") is therefore not a defect: it is the first-run A1 screen waiting for a tap. QA-01 (debug build treated as release → launch crash) was real, fixed, and verified on the device.
**INC-01 closed:** Saket confirmed he uninstalled the app himself at 10:11. No product or tooling fault. The abort condition "an empty `pm path` means stop and report" stays. Sign-in for device testing: the local API on the laptop + test Postgres + stub SMS, with the OTP read from the server log (Saket's choice).

## 2026-11-18 — Wave 5, device round 1 (mobile-realworld-tester)
- Fresh install (INC-02 closed: Saket uninstalled it himself; reinstalled on his approval). Test shop "QA Kirana" signed up on +919999900001 through the local API (stub SMS, OTP read from the server log).
- About 34 PASS, 4 FAIL, 1 partial, about 45 not yet run (of 88). **Every money figure reconciled by hand in integer paise, including a ₹1 crore sale. No P0 money mismatch. No FATAL/ANR in logcat across the run.** Close, offline sync, next-day opening cash, a correction, kill-mid-entry, double-taps, the ₹1 crore bound, the stale day and network blackhole/drop/flap all behaved as specified.
- Defects: QA-03 (P1) silent over-collection; QA-04 (P1) a ₹0 entry is saved; QA-06 (P1) entries saved while the phone clock is behind the book; QA-05/07 (P2); QA-08/09/10 (P3). Details in `qa/swafto-retail-desk/RESULTS.md`.
- **CTO decisions (reversible, 2026-11-18):** QA-03: confirm and record as an advance (shown as "Advance ₹X"), never silent. QA-04: refuse ₹0, in the app and on the server. QA-06: refuse entries when the phone is behind the book (consistent with C-17). QA-09: an expense on credit requires a supplier.
- Privacy: the tester deleted three early screenshots that caught the owner's wallpaper and a notification showing an email address. Evidence folder checked for the address: none left.

**Wave 5 fix round 1:**
- QA-03, 04, 05, 06, 07 and 10 FIXED, with tests that fail without the fix (23 of 24 cases fail with the source stashed).
- QA-04 is now also refused by the server.
- QA-08 left (needs a new refusal path).
- QA-09 BLOCKED → backlog: it needs an engine and schema change (a party on an expense).
- Full vitest with DATABASE_URL: 146 files, 4281 passed.
- `check:all` exit 0 (`docs/audit/evidence/wave5-fix1-checkall.txt`). Before that, `check:registry` caught the QA failure catalog testing touch targets against the generic WCAG floor instead of the project's stricter registry floor `TOUCH_TARGET_MIN_DP`. **Corrected in the catalog and in the usability tester's brief.**

## 2026-11-18 — Wave 5, usability redesign (USABILITY.md §4), mobile only
- **CTO decision (reversible, 2026-11-18):** Today promotes "Continue day close" to its one marigold button from the shop's closing time. The store holds only the business day's START (decision 1), never a closing time, so the time defaults to **20:00 wall-clock** (`DEFAULT_CLOSES_AT`, `apps/mobile/src/store/index.ts`), measured from the day's own start so a day trading past midnight is still "past closing". A placeholder for "evening", not a measured fact about any shop; Today takes a `closesAt` prop for when a setting exists.
- Undo for "Nothing today" (`Store.unskip`): a skip is day state, not an entry, and the server never stores it, so taking one back is a local write; a closed day refuses it (D7).

**Wave 5 verifier (17400e1..6f8a4b0): PASS WITH FIXES** (`docs/audit/findings/verifier-wave5.md`). In a worktree: vitest 4421/4421, `check:all` green, `prove:verifiers` exit 0. All 8 planted defects failed their tests. Invariants hold: "In the box now" is the engine's expected cash; UPI doesn't move the box; advance sign is correct; `unskip` respects D7. Test gaps to close in M3: no guard against the box-working terms wrapping mid-number; hi/od titles for the Pay/Udhar segments no longer asserted.
**Privacy:** `R1-DV-06-2359.png` showed the owner's Amazon app (its no-internet page, captured while the network was cut). It held no account data, but it isn't SWAFTO evidence → removed from the tree. It remains in local git history (commit 5a028d2, never pushed); scrubbing it means rewriting the branch, which is Saket's call before any push. About 30 of ~220 evidence PNGs had been privacy-checked; a full sweep is commissioned.

## 2026-11-18 — CPO redesign M3 build (Mitra)
- Icon pipeline: a Lucide subset (ISC) of 32 glyphs, 10,816 B measured, rebuilt byte for byte by `tools/build-icon-font.py --check`. `check:font` has an icon block; `check:licences` is per-file and licence-aware. Three new plants fail as required.
- Screens: v2 tokens, restyled primitives, new state components, Today/consent/Settings hub/S13 Your data/S14 Signed-in phones/exit sheet, 75 new strings (hi/od DRAFT, H13 not marked).
- Reported: vitest 153 files / 4708 passed; `check:all` exit 0 (layout 310 cases × 3 scales); `prove:verifiers` 30 ok.
- Deferred: FlatList (needs a list slot in Shell), the "More" sheet wiring, a v2 pass over onboarding/reports/error screens, contact-sheet shots.
- **Process incident:** the icon engineer's `prove:verifiers` run, in the main tree, wiped the screen designer's in-progress `Shell.tsx` edits during its restore step. They were re-applied and confirmed by checksum. **Rule: plant-and-restore harnesses (`prove:verifiers`, revert tests) run only in a separate worktree, or when no one else is editing.**

## 2026-11-18 — AWS (Saket signed the CLI in via SSO, profile `saftwo`, account …0836, ap-south-1)
- Read-only survey: root MFA on, no access keys on any IAM user. 3 budgets, each with 3 alert subscribers. Budgets report $20.10 actual this month, over the $10 one; Cost Explorer net is about $0, likely credits.
- **Already existed from 15 Oct:** RDS `swafto-db` (Postgres **18.3**, db.t4g.micro, 20 GB, encrypted, private, deletion protection on, Single-AZ), S3 `swafto-backups-001`, and 3 SSM params. **No SWAFTO API server yet, and no GitHub OIDC role.**
- **Not SWAFTO:** EC2 "shipzens" (t3.micro, launched 2026-11-18) with port 22 open to 0.0.0.0/0. **Saket: his own, leave it.** Recorded as an accepted risk on his side.
- **Changes made, each approved by Saket:**
  1. RDS backup retention 1 → 7 days, applied, no downtime.
  2. H22 secrets, as above (HUMAN-ACTIONS H22): RDS master password reset to a generated value held only in SSM.
- Postgres 18 compatibility test running locally (the repo was only ever tested on 16/17).
- **Postgres 18.3 compatibility: PASS.** Local `postgres:18.3-alpine` container: `npx vitest run` → **153 files, 4708/4708 passed**, exit 0 (`docs/audit/evidence/pg18-vitest.txt`). Follow-up (Wave 6): CI's Postgres service image is 16-alpine; align it with prod (18.3).
- **Deploy access, AWS side (Phase B3, free; Saket asked for GitHub + deploy access first):** created the GitHub OIDC provider (`token.actions.githubusercontent.com`, aud `sts.amazonaws.com`, no thumbprint, per AWS guidance) and the role `swafto-github-deploy`. Its trust is pinned to `repo:SaketSinghRajput/swafto:ref:refs/heads/main`; max session 1 h. Inline least-privilege policy: `s3:PutObject` on `swafto-deploy-artifacts-…/releases/*` (bucket to be created in Phase C), `ssm:SendCommand` only with `AWS-RunShellScript` and only on instances tagged `Project=swafto`, and reading command results. No PassRole, no IAM, no keys.
- **GitHub repo finding:** `SaketSinghRajput/swafto` was **PUBLIC** (unauthenticated API returned 200). Already public: old `main` (a975f1f, 11 Nov) incl. `docs/spec/source/` and `PRODUCT-REVIEW.md`. **Not yet pushed:** 94 local `main` commits + 38 `productionize` commits (co-founder review PDF, chat.md, design zip, evidence). Saket chose: **make the repo private, then push.** Nothing pushed until private is confirmed from outside.
- **Publishing decision (Saket, 2026-11-18):** keep the repo public and push a **clean snapshot**: one commit on top of public `main` (a975f1f) holding the current tree MINUS the co-founder review PDF, `chat.md`, the design zip, `qa/swafto-retail-desk/evidence/` + `PRIVACY-SWEEP.md`, `docs/audit/findings/` and `docs/audit/REPORT.md`, which stay local until the fixes are deployed. Local history is untouched. It is pushed first to the remote branch `productionize`; `main` only after CI is green.
- **Pushed (2026-11-18):** the clean public snapshot `9572b11` (parent: public main `a975f1f`; tree = local `productionize` minus 241 excluded files, all deletions, verified) → **remote branch `productionize`**. Remote `main` untouched. Saket signed in to GitHub via the Git Credential Manager browser login.
- **Saket's instruction: commits carry NO Claude co-author/session trailers from now on.** The snapshot was recreated without them (identical tree, same parent: was ae8c589 → now 9572b11). Local history keeps its old trailers; it is never pushed.
- CI started on push: https://github.com/SaketSinghRajput/swafto/actions/runs/44343844200
- **CI run 44343844200 FAILED at `check:generated`**: DESIGN.md was generated on Windows with `apps\mobile\...` paths, and Linux CI produced `apps/mobile/...`. A pre-existing platform bug in `tools/gen-design.mjs`. Fix: POSIX join/relative (8435f7d); output verified byte-identical in a node:24-alpine container; `prove:verifiers` 30 ok.
- **Leak found by the CTO and fixed:** the first public snapshot (9572b11) included RUNLOG.md/STATE.md, which named the owner's other server "shipzens" as having SSH open to 0.0.0.0/0, plus RDS details and the last digits of the account. The CTO's error: logs were wrongly judged safe to publish. A first force-push attempt failed silently (the worktree checkout aborted, so the commit landed on top of old history). Corrected: **remote `productionize` = 809d5f9, ONE commit on public main a975f1f, no RUNLOG/STATE, and no "shipzens" anywhere**, verified before the forced push (with lease). RUNLOG.md and STATE.md are now permanently excluded from public snapshots.
- **shipzens SSH restricted (Saket approved):** sg-009cd55fccbbc38cf port 22 changed from 0.0.0.0/0 to Saket's IP /32 (added first, then removed, so there was no lockout window). 80/443 untouched. Note: a dynamic home IP will need the rule updated, or move to SSM.

## 2026-11-18 — Phase C (Saket approved spend)
- Provisioned (details and IDs in `infra/PHASE-C-LOG.md`, local only): EC2 `swafto-api` t3.small (Ubuntu 24.04, encrypted gp3, IMDSv2, no key pair, no port 22, termination protection; SSM managed), IAM `swafto-ec2` (least privilege), S3 `swafto-deploy-artifacts-…` (private, 30-day releases), SG `swafto-web` reused (80/443), 11 alarms → SNS `swafto-alerts` (email confirmation pending with Saket). Price check passed against list prices. Estimate ~$22/month on top of RDS (~$40 total, excluding GST), including $3.65 for the public IPv4 that HOSTING.md omitted.
- The first boot found 6 repo defects, all fixed in a347f6c: Caddy dpkg prompt, user data too big (gzip), pg client 17 vs RDS 18.3, `NOSUPERUSER`/`NOREPLICATION` refused by RDS, backups using the app role, plus the domain placeholder (H4). Roles verified live on RDS.
- `BACKUP_DATABASE_URL` created on Saket's approval; the `swafto_backup` login was tested OK (SSM command 423b9193…).
- Layout instrument defect found by the screen designer: `check:layout` never loaded the shipped fonts (Chromium blocks file:// @font-face), so each OS measured its fallback fonts. Fix commissioned.

## 2026-11-20 — Sign-in until DLT: beta invite codes (Saket's decision)
- Saket asked to replace OTP with phone+password "for now". The CTO advised against it (number ownership unproven, so accounts can be squatted and DPDP export/erase rely on an unverified number; elderly users forget passwords; password resets need SMS anyway; new attack surface) and offered three options. **Saket chose beta invite codes:** an admin issues a one-time code bound to a shopkeeper's number and hands it over in person or by WhatsApp; number + code signs in (180-day session + PIN lock). Delivery moves to SMS once DLT is approved.
- Pipeline: security-architect design + threat model → code-simplicity-gatekeeper → backend + mobile build → red team (access control) + API abuse + worker-verifier + device test → staging deploy with Saket's OK.

## 2026-11-20 — Live demo test (Samsung A36, Airtel 4G) + decision
- The mobile-realworld-tester ran journeys 1–5 against api.rohinova.com: figures correct, D2/D3/D7 hold, no crashes or PII in logcat, saves <1 s. The USB link dropped at 12:45; journeys 6–7 (offline, rotation, hi/od, PIN, devices) are not run. Report: qa/swafto-retail-desk/LIVE-DEMO-TEST.md.
- Defects: S2 supplier mode keeps a customer; S3 sign-in digit wording and wrong-code dead end, ledger -₹300 vs Advance ₹300, no open-day fix path, return display, draft lost on kill, PIN prompt not seen; S4 segmented overflow, no privacy link on consent.
- **Saket decided:** an open-day mistake is fixed with **"Cancel this entry"**, a linked reversing entry (D1 append-only), shown struck through. There is no "goods came back" semantics and no edit.
