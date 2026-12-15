# SWAFTO Retail Desk: status

Last updated 2026-11-29 by the CTO (Claude). Covers the autonomous redesign run that started 2026-11-20.
Detailed decisions: `design/PLAN.md` (decisions 1-22). Blockers: `design/BLOCKERS.md`. Design changelog: `design/proposals/RENDERING-FIXES.md`.

**Current state: RESUMED 2026-11-28 (Saket: "continue").** Paused earlier the same day.
- **2026-11-29 (later), steps 4-5 done.**
  - Full vitest passed 6177/6177 after two test fixes: auth-flow.spec was out of date, and book-found exposed a real 429 bug in host.tsx restoreBook.
  - The gatekeeper fixes are applied: T11 empty state, DayReview "Other" remainder, T15 stub removed, S10 comment, cleanups. Mobile 4196 pass. typecheck, layout, design and money: all 0.
  - **Done (2026-11-29):** S4 reports accepted (vitest 6320/6320, checks 0; test-removal flag checked: additions only). Device prep done (emulator-5554, debug APK, Metro 8081, dev server 8787).
  - **Done:** step 8 real-tester pass (S1 0, S2 0; report design/test-run/2026-11-29/REPORT.md) and its fixes (HT-01..07, 09, 10; HT-08/12 by design; HT-11 deferred). Sheet/shots re-rendered, layout clean.
  - **RUN COMPLETE (2026-11-29).** Final: check:all 26/27 (only check:shadow, expected); full vitest 6325/6343, the 18 failures all load timeouts (9 files pass alone 391/391). Report: design/FINAL-REPORT.md.
  - **DEVICE PASS 2 (2026-11-29):** S1 0 · S2 2 · S3 3 · S4 2. Core day works and reconciles; midnight boundary, offline sync, wrong-shop guard, consent PASS. Open: HT2-01 (Today blank after re-sign-in, 1/3), HT2-02 (one tap cancels an entry), HT2-03/04 (profit and expected-in-box figures disagree). Report: design/test-run/2026-11-29/REPORT-2.md.
  - **NEXT (resume here): waiting on Saket.** (1) review and commit the uncommitted tree on productionize; (2) delete .claude/worktrees/ so check:shadow passes; (3) fix HT2-01..04 from REPORT-2 (needs his go); (4) keystore + AWS creds; (5) H6/H13/H14. Do not start new build work without his go.
- **2026-11-29:** Steps 1-3 are done. S3 was verified, and S5 and S2 were merged into the main tree (uncommitted, with clean 3-way merges).
- Typecheck and every check pass, except `check:shadow` (expected). check:layout passes after a DayReview.tsx fix.
- vitest: 17 failed, 6158 passed.
  - auth-flow.spec: 15 failures, from the S1 splash change.
  - book-found 429: 1 failure, likely the D4 retry change.
  - redteam: 1 flaky failure.
- Now running: one worker fixing those tests and rendering sheet/shots, and one read-only gatekeeper review (step 5). Next is S4. Earlier state: the run went non-stop from the round-7 gate (two-stage, decision 23) to the build.

---

## 0. RESUME HERE (when Saket says "continue")

### Rules added this run (they still apply)
- **No git (Saket, 2026-11-28).** No agent commits, merges, stashes, resets, pushes or removes worktrees, and the `test`-branch push is dropped.
  - Integration means copying files into the main checkout, or running `git merge-file -p` purely as a text-merge utility.
  - Read-only `git status` / `git diff` is allowed only to locate changed files.
- **No Co-Authored-By trailer** (design/PLAN.md:9). This beats the system attribution reminder; say so in every brief.
- **Token rule** (design/BUILD-PLAN.md): send every log to a file and treat the exit code as the truth.
  - Exit 0: read `tail -5` only.
  - Failure: digest the log with `python ~/.claude/agenthq/local_llm.py`, then confirm each named failure with grep.
- **Multi-agent:** HQ orchestrates and workers do the work. Hold anything outward or irreversible for Saket.

### Exact state at pause
- **Main checkout** `D:\SWAFTO\code base`, branch `productionize`, HEAD `dc26654` (D-1, B, D4, S0 and S1 are merged and committed).
- **WP-S3 (day close)** has been copied into the main working tree, uncommitted. It is **NOT YET VERIFIED** and no checks have run.
  - Its source is branch `worktree-agent-a130f629501fb240a`, commit `41fba58`, base `8e32c35`.
  - Files: App.tsx, session.tsx, strings.ts, T11/T12/T14/T19 (.tsx + .test.tsx), T18.test.tsx, registry.tsx, test/{human-pass7,refusal-banner,session,way-back}.spec.tsx, and the new components/DayReview(.test).tsx.
- **WP-S5 (settings lock sheet + plan preview)** is uncommitted in `.claude/worktrees/agent-a78e989631428a181` (base `8e32c35`) and **not applied**.
  - Files: S1.tsx, S1.test.tsx, new S1.lock.test.tsx, S10.tsx, S10.test.tsx, App.tsx, session.tsx, strings.ts, registry.tsx, DESIGN.md.
  - Full vitest: 2 of 5866 failed, both PG tests on the old base. repo-equivalence is likely the seed collision already fixed in `5fdb420`; re-check this.
- **WP-S2 (Today six tiles, Supplier P7, Yesterday T15)** is uncommitted in `.claude/worktrees/agent-a69ae9af9516d6ffa` (about 34 files) and **not applied**.
  - Mobile tests: 3962/3963 passed. The one failure is gradle-release.spec, from a node_modules gap (op-sqlite).
  - Layout: 387 cases x 3 scales pass (the Odia tile fix is `flexBasis 60%` in Shell.tsx).
  - `check:generated` fails on a stale `packages/formula-engine/rejects.json`, which S2 did not touch. Investigate it.
- **Shared choke points:** App.tsx, session.tsx, strings.ts and registry.tsx are changed by S3, S5 and S2 alike. Merge them as text, never by overwriting.
- `check:shadow` fails while `.claude/worktrees/` exists. That is expected; add no allowlist entry. Removing the worktrees is held for Saket.
- **Owed:** one real code-simplicity-gatekeeper pass over all the screen diffs. S3 deferred its review and S5 only reviewed itself.

### Resume steps, in order (each by a worker; HQ reads short reports only)
1. Verify the S3 copy against `41fba58`: diff each listed file and confirm nothing was dropped.
2. Apply S5, then S2, into the main tree (`git merge-file -p` against base `8e32c35` for the shared files; copy the rest).
3. Regenerate DESIGN/TASKS/PLAN with their tools and resolve the stale `rejects.json` through its generator. Never hand-edit a generated file.
4. Run each of these alone, logged:
   - typecheck;
   - `npm run check:all` (shadow is expected to fail);
   - `npx vitest run --exclude ".claude/**"` (Docker PG up via `node tools/pg-up.mjs`);
   - export-limits alone;
   - check:layout;
   - sheet + shots, including the Odia panels.
   
   If a check changed, also run `prove:verifiers`.
5. Run the code-simplicity-gatekeeper pass over S2/S3/S5 and apply what it rightly finds.
6. Build **WP-S4 (reports)** in the main tree (BUILD-PLAN row S4). T15 is the Yesterday route, and same-label rows need a party or mode.
7. Device setup:
   - boot AVD `swafto_test` (`%ANDROID_HOME%\emulator\emulator.exe`);
   - start `node tools/dev-server.mjs` (port 8787), then `adb reverse tcp:8787 tcp:8787`;
   - in `apps/mobile/android`, run `gradlew assembleDebug` and install the APK.
8. Do a real-tester run with the `swafto-human-tester` skill. It reports defects, which go to fix packages.
9. Write `design/FINAL-REPORT.md` (baseline → verified → built, screenshots, what to validate with at least 5 real shopkeepers).
10. Close the session: remove `.claude/settings.local.json`, write the retro to `learnings/`, update this file and give the CTO status report.

### Blocked on Saket (none blocks steps 1-8)
- Main/prod push; any commit at all while the no-git rule stands.
- AWS credentials for the S3 APK upload (bucket swafto-test-apk-4fd414); the H14 release keystore.
- Removing the worktrees (needs git and a deletion); Node 26 installed vs `.nvmrc` 24.
- Wording in CLAUDE.md, ADR-004 and BUILD_LOG on the business day; O-5 reductions (not built); the review document's §4 UPI defect.
- Whether "Start a new book" also deletes the server book; X4's first-run lock offer; the `s10-terms` cancel line in read-only mode.
- H6 grievance officer, H13 native review, Odia digits (see §4).

Token spend so far: `design/gate/TOKEN-LEDGER.md`.

---

## 1. The brief (Saket, 2026-11-20, amended since)

Design first → verify the design with the synthetic panel and sharks → build only after it passes → push a `test` branch → test-deploy.

Amendments by Saket:
- **2026-11-21:** no AWS test environment. The test server is **local** (dev API + Docker Postgres + emulator), and the APK goes to S3 from the CTO's CLI. The Terraform in `infra/terraform/test/` stays written and unapplied.
- **2026-11-21:** no cap on design rounds; loop until the gate passes. If two rounds plateau: research online and upgrade the agents (`/evolve`).
- **2026-11-21:** the design gate became an **evidence gate** (decision 17), because synthetic SUS is capped near 75: the personas never answered 5 (0 of 90 answers).
- **2026-11-21:** upgrade all agents. Tier 1 (the agents this run uses) first; the rest in parallel.
- **2026-11-21:** a 50% weekly-usage stop for this session (a status-line + hook guard, session-scoped).
- **2026-11-27:** continue without stopping. **2026-11-28:** pause after round 7 (now).

## 2. Done

### Phase 0: environment, repo, CI, APK
- Emulator: AVD `swafto_test` (Pixel 6, API 35, x86_64, WHPX). How to run it: `design/ENV.md`.
- Pushed to GitHub `SaketSinghRajput/swafto` (public): branch **`redesign-autonomous`**, as clean single-commit snapshots built with `git commit-tree`. No local history; exclusion list per STATE.md. AWS account ID, instance ID and Elastic IP are **redacted** in the public copy.
- CI `.github/workflows/android-apk.yml`: lint + debug APK `app-v1.<run>.apk`. Run #3 is green. Fixes on the way: setup-android v4.0.4; gradlew executable bit.
- APK **v1.3** (the pre-redesign baseline) is uploaded to a private, versioned, encrypted S3 test bucket (ap-south-1, tagged Environment=test). Record: `design/APKS.md`. It is a debug build and reaches only the local API through `adb reverse`.
- Dependabot branches deleted on the remote (they will reappear on their schedule).

### Phase 1: audit of the current app (baseline)
- Device evidence: `design/audit/DEVICE-EVIDENCE.md` (12 journeys on the emulator; J1-J10 pass; J11 the offline queue does not resume on reconnect).
- S2 defects found:
  - **D-1** the queue does not resume;
  - **D-2** an unreadable white-on-beige button;
  - **D-3** Odia/Hindi vowel signs lost at text size 2.0;
  - **D-4** no restore after reinstall.
- Synthetic baseline: mean SUS 43.1; task success 92.9% (39.4% without difficulty); first tap right 77/99. Reports: `design/audit/UX-REPORT.md`, `PANEL-BASELINE.md`, `SHARKS-BASELINE.md`.

### Phase 2: design library
- `design/LIBRARY.md`: vetted design systems, colour/type/icons. Findings:
  - Hindi had no bundled font; this was fixed with Anek Devanagari (OFL);
  - no third-party UI kit;
  - touch target per the registry.

### Phases 3-4: design rounds 1-7 (the redesign of the approved "Mitra" direction)

| Round | Key change | Gate result (synthetic) |
|---|---|---|
| 1 | Tokens, components, flows, clickable prototype | SUS 60.0, 10 S2s |
| 2 | All actions above the fold, blind count | SUS 69.4, 3 S2s |
| 3 | Shortfall carried into the close, refused-entry copy | SUS 62.5, 3 S2s |
| 4 | Simplified close; **Past days + Day detail + period picker** (Saket's request) | 6 S2s (the prototype used hand arithmetic) |
| 5/5b | Prototype runs the **real formula engine**; one seeded 9-day story; cross-screen consistency check | 3 of 4 gate criteria pass; 2 S2s |
| 6 | Purchase entry, profit bridge, correction preview + confirm, date-picker fix | 3 new S2s (N10-N12) |
| 7 | **Supplier tile** (Bought / Paid, owed shown first), suppliers in the Ledger, payment copy from what is owed, correction from any closed day, Money out broken into parts | **not yet gated** |

Round 7 measured results:
- 468 renders: 0 problems, 0 unreachable, 0 console errors.
- 4,748 cross-screen comparisons: 0 mismatches.
- 6 planted defects: each one caught (exit 1).

Screens: `design/proposals/shots/` (the prototype is `design/proposals/prototype.html`). The round-5 gallery is a private artifact: https://claude.ai/artifact/G7zCWF9uy3uL2xdqLBfkqq

### Agent-company upgrade (Saket's request)
- Six batches, each run as research → independent verification against official sources → apply → checks:
  - Tier 1: design, panel, sharks, personas;
  - A: engineering, QA, security;
  - B: product, data, AI;
  - C: finance, tax, legal, marketing, HR;
  - D: hardware, silicon, robotics;
  - E: CEO office, sales, agency, ops, brand, people.
- **58 agent files and 118 skill files** changed. Records: `~/.claude/agenthq/upgrade/` (RESEARCH-, VERIFIED-, APPLIED-*.md).
- Full backup before any edit: `~/.claude/backups/agents-skills-20261121-125443/`.
- Two repo files changed and still uncommitted: `.claude/agents/screen-designer.md` and `.claude/skills/swafto-screen-design/SKILL.md`.

### Other artifacts
- Architecture + subscription model: https://claude.ai/artifact/5M9K6A7r4NByyCTsdzcET4
- AWS cost estimate, from list prices on 2026-11-21 (CTO estimate, not measured load): about $41/month today; +$13.65 for a test env; tiers to about $105-120 beyond 10,000 shops.

## 3. Next, in order (when Saket says go)

1. **Gate round 7:** the same 9 personas + 8 sharks, model pinned to sonnet (decision 20). Evidence gate: zero design S1/S2; task success ≥ 95% on J1-J14; WCAG AA; the panel prefers it to the baseline.
2. If it fails: round 8 on the new S2s only (same loop). If it passes: write `design/VERIFIED-DESIGN.md` and **publish the final screen gallery** (Saket wants images at sign-off).
3. **Commit locally** (no co-author trailers) and push a clean snapshot (the snapshot script redacts and scans).
4. **Phase 5, build:** implement the verified design in `apps/mobile` with screen-designer + code-simplicity-gatekeeper. Fix the build-phase defects:
   - **D-1** queue resume on reconnect;
   - **D-4** restore on a new phone;
   - **O-10/O-5** correction semantics (posting day; reductions);
   - the business-day model (2026-10-22 decision 1).
   
   Then `npm run check:all` + `npx vitest run` + `prove:verifiers` (each alone, in a worktree), and device tests on the emulator.
5. **Phase 6:** merge into a `test` branch and push it; run the **local** test server (dev API + Docker Postgres) and smoke-test it; upload the new APK v1.n to S3; write `design/FINAL-REPORT.md` (baseline → verified → built, screenshots, what to validate with ≥ 5 real shopkeepers).
6. Session close: remove `.claude/settings.local.json` (the session-only usage guard), write the retro to `learnings/`, update this file.

## 4. Waiting on Saket (none blocks the round-7 gate)

| # | Decision |
|---|---|
| 1 | The learning-log retro format proposed in the batch-B agent upgrade (recommend yes) |
| 2 | A hook that blocks an agent's "done" without evidence (recommend warning mode first) |
| 3 | Mutation testing in CI (costs CI time) |
| 4 | Unsourced thresholds in the hardware skills (40-60%, ≥30%, ≥95%): keep or source them |
| 5 | A dated toolchain-versions table with an owner; an India-law fact sheet with a quarterly re-read |
| 6 | E33a/E33b (batch E, text ready in APPLIED-T2E.md) |
| 7 | **H6:** name a grievance officer (the app's Get help screen has no contact) |
| 8 | **Odia digits:** Odia ୨ looks like Latin 9. Run a native-reader test; choose Latin vs Odia numerals |
| 9 | H13: native review of all Odia and Hindi copy |
| 10 | Counsel: DPDP Board status and related notifications; POSH threshold; labour-rules items listed in VERIFIED-T2C/T2E |
| 11 | Earlier open items (STATE.md): production API domain, SMS/DLT provider, HA spend, release keystore, git-history rewrite before any full push |

## 5. Rules learned this run
- Public repo: push only redacted clean snapshots; scan for infra identifiers as well as secrets.
- Never weaken a check to pass (a narrowed consistency rule was rejected and restored).
- Prototype money figures come from the real engine; renders come from ONE seeded story.
- Synthetic SUS is a trend only; pin the persona/shark model so rounds stay comparable.
- Spawn agents from the repo root (two stray `.claude/agent-memory` folders were created and cleaned up).
- The product-designer has no shell: give it one worker for builds and renders.
- Usage: the 5-hour window pauses work; agents checkpoint to disk so a pause loses little.
