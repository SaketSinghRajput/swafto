# Token ledger: autonomous run from round 7 (decision 23)

Each Claude row is the `subagent_tokens` figure the harness reported in that agent's completion notice. Local rows come from Ollama's own counters and cost no Claude tokens.
Not covered: the main (orchestrating) session's own tokens, which I cannot read from inside the session.
Caveat: when an agent is resumed, its later notices appear to report a cumulative total. Only the last notice per agent is counted below.

| Date | Phase | Agent / tool | Model | Claude tokens | Local tokens (prompt / output) | Notes |
|---|---|---|---|---|---|---|
| 2026-11-28 | Pre-screen tooling | worker: verifier + bake-off (resumed 3x) | haiku | 96,719 (last notice) | (bake-off, uncounted) | ended on a network error; its background run was duplicated and stopped |
| 2026-11-28 | Stage 1 pre-screen | `prescreen.py`, 5 en personas + 8 sharks | qwen3.5:4b local | 0 | 940,305 / 43,122 | 55.1 min on the RTX 3050 |
| 2026-11-28 | Stage 1 lead check | customer-panel-lead, 54 clusters, ~30 PNGs | sonnet | 170,450 | — | 0 S1/S2, 4 S3; the lead judged 6 of 54 clusters (11%) to be real |
| 2026-11-28 | Build D-1 (logic) | worker: startAutoSync + 6 tests | sonnet | 45,267 | — | branch worktree-agent-ac5009a3ee42d9220; native wiring still to do |
| 2026-11-28 | Round 7b fixes | worker: 4 S3 copy fixes + checks + re-render | sonnet | 84,968 | — | 468 PNGs 0 problems; 4748 comparisons 0 mismatches; 6/6 planted caught |
| 2026-11-28 | Stage 2 gate: sharks | managing-partner + 8 sharks (2 re-runs) | sonnet | 176,355 | — | lead notice only; whether the shark children are inside this figure is not shown. 0 S1/S2; FI 7.1 / flow 7.0 synthetic |
| 2026-11-28 | Stage 2 gate: panel | customer-panel-lead + 9 personas + 2 anchors | sonnet | 234,960 | — | lead notice only (children possibly separate). PASS 4/4, 0 S1/S2 |

**Round 7 reading (CTO):** stage 1 Claude cost (tooling worker 96,719 + lead check 170,450) was spent on a round that passed the Sonnet gate anyway, so in this round the two-stage design **cost more** than the gate alone (lead notices: 411,315). Stage 1 only saves tokens in a round that would fail. Its precision was 6 of 54 clusters (11%) by the lead's judgement.
| 2026-11-28 | Build D-1 (wiring) | worker: autosync.tsx + CRLF .gitattributes | sonnet | 44,562 | — | branch worktree-agent-ac2b7339c35c17b54; its worktree lacked apps/mobile/android, so the shell call is still missing |
| 2026-11-28 | Sign-off | worker: VERIFIED-DESIGN.md + gallery | haiku | 86,188 | — | gallery published (private artifact) |
| 2026-11-28 | Build plan | Plan agent: gap inventory + packages | sonnet | 95,851 | — | condensed to design/BUILD-PLAN.md |
| 2026-11-28 | Build WP-B | backend-engineer: business-day boundary tests (resumed once) | sonnet | 117,766 | — | no gaps; pg twin skipped (Docker down) |
| 2026-11-28 | Build D-1 (integrate) | worker: merge + Root wiring | sonnet | 39,366 | — | commit 7532e42 |
| 2026-11-28 | Build WP-D4 | backend-engineer: restore pull endpoint + client + threat model (resumed once) | sonnet | 231,195 | — | commit e7c036f; awaiting security review |
| 2026-11-28 | D4 security review | appsec-engineer | sonnet | 91,317 | — | APPROVE; 2 low findings |
| 2026-11-28 | Build WP-S0 | screen-designer: strings + SavedLine + sync words | sonnet | 111,212 | — | merged 8e32c35 |
| 2026-11-28 | D4 retry fix | backend worker: restore 429 retry + cursor test | sonnet | 64,642 | — | fix 2 blocked on routes.ts scope; scope widened, resumed |
| 2026-11-28 | Build WP-S1 | screen-designer: first run A1/A9/A10/X1 | sonnet | 39,893 (last notice, cumulative) | — | 8ff5bee, no trailer, tree clean; final vitest result not delivered; check:layout deferred to WP-Z |
| 2026-11-28 | D4 retry fix (resumed) | backend worker: 429 retry + invalid_cursor 400 | sonnet | 98,971 (last notice, cumulative) | — | 98aab42 + 5fdb420 (seed collision fixed, 59/59 PG); interrupt test load-only 3/3 |
| 2026-11-28 | Build WP-S3 | screen-designer: day close T11/T12/T14/T19 | sonnet | 61,039 (last notice, cumulative) | — | 41fba58 (amended, no trailer); fail-first 22/106 failed reverted, 116/116 restored; gatekeeper deferred to WP-Z |
| 2026-11-28 | Phase 6 preflight | worker: device/server/bucket readiness (read-only) | haiku | 81,662 | — | AVD swafto_test, no device; PG up; no AWS creds (S3 upload blocked); Node 26 vs .nvmrc 24; skill adb path stale |
| 2026-11-28 | WP-Z merge (stopped) | worker: merge S1+S3 | sonnet | 65,533 (last notice) | — | stopped on Saket no-git instruction; S1 already in dc26654, S3 not merged; typecheck exit 0 |
| 2026-11-28 | Build WP-S5 | screen-designer: settings lock sheet (S1) + plan preview (S10) | sonnet | 33,912 (interim notice) | — | uncommitted in worktree (no-git); 3887 mobile pass; full vitest 2/5866 PG fails (old base 8e32c35); gatekeeper self-review only |
| 2026-11-28 | Build WP-S2 | screen-designer: Today six tiles, Supplier P7, Yesterday T15 | sonnet | 66,656 | — | uncommitted (no-git); 3962/3963 mobile (1 env gap op-sqlite); layout 387x3 ok after Odia tile fix; check:generated stale rejects.json |
| 2026-11-29 | WP-Z integrate (no git) | worker: verify S3, apply S5+S2, regenerate, checks | sonnet | 107,869 (final notice) | — | uncommitted; typecheck 0; checks pass except shadow (expected); layout fixed in DayReview.tsx; vitest 17 fail / 6158 pass (auth-flow 15, book-found 1, redteam flaky) |
| 2026-11-29 | Gatekeeper review (read-only) | code-simplicity review of S2/S3/S5 diffs | sonnet | 68,340 | — | 0 rule breaks; T11 ₹0.00 before typing; DayReview silent key drift; T15 stub copy; S10 purchaseOpen fixture-only; fixes sent to a screen-designer |
| 2026-11-29 | Vitest fixer | worker: auth-flow stale spec, book-found 429 host bug + tests, sheet/shots | sonnet | 92,826 | — | full vitest 6177/6177; host.tsx restoreBook unwraps cause; fail-first shown on the host fix |
| 2026-11-29 | Review fixes | screen-designer: T11 empty state, DayReview "Other" remainder, T15 stub out, S10 comment, cleanups | sonnet | 67,062 (last notice) | — | mobile 4196 pass; typecheck/layout/design/money 0; DayReview fail-first by mutation only; restore.spec load timeout, 7/7 alone; prop-drilling collapse skipped |
| 2026-11-29 | Device prep | worker: AVD boot, dev server, adb reverse, assembleDebug x86_64, install | haiku | 99,684 (last notice) | — | com.swafto installed on emulator-5554; first launch shows A5-style "device signed out" (cause unverified: leftover data or seed) |
| 2026-11-29 | Build WP-S4 | screen-designer: reports R1/PeriodReport/bridge, T15, T16 NAV-20 preview, P1 NAV-19, store | sonnet | 70,159 (final notice) | — | uncommitted (no-git); full vitest 6320/6320; typecheck/design/money/generated/layout 0; harness "test removal" flag checked by CTO: additions only, no assertion dropped; shots not re-run |
| 2026-11-29 | Sheet + shots re-render | worker: npm run sheet/shots, check:generated, gen-tasks | haiku | 77,768 (final notice) | — | sheet 0, shots 0 (237 PNGs), check:generated 0 (24), TASKS.md regenerated: S-190-SHOTS backed by fresh shots; check:layout clean, 1326/1326 pages, nothing overflows |
| 2026-11-29 | Real-tester pass (step 8) | swafto-human-tester on emulator-5554, debug build via Metro | sonnet | 100,524 | — | clean first launch shows A1; S1 0, S2 0, S3 6, S4 6; report design/test-run/2026-11-29/REPORT.md; not run: app lock, delete account, consent withdrawal, airplane, od/hi on device, day boundary |
| 2026-11-29 | Tester-defect fixes | screen-designer: HT-01..07, 09, 10 fixed; HT-08/12 by design; HT-11 deferred | sonnet | 94,624 | — | mobile 4362 pass; typecheck/money/design/generated/layout 0; 2 full-run timeouts pass alone; CTO checked rewritten tests: stricter, none loosened |
| 2026-11-29 | Real-tester pass 2 | swafto-human-tester on emulator-5554: untested areas, regression, full day | opus | 91,564 | — | S1 0, S2 2, S3 3, S4 2; all pass-1 fixes hold; day reconciles by hand; report saved by CTO to design/test-run/2026-11-29/REPORT-2.md (subagent file write blocked) |
