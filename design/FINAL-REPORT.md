# Final report: autonomous redesign run (2026-11-20 to 2026-11-29)

Written by the CTO (Claude) on 2026-11-29 for Saket. Every figure below was measured in this run and has a stated source. Nothing here is committed: per Saket's no-git instruction (2026-11-28), the work sits uncommitted in the main checkout on branch `productionize`, on top of HEAD `dc26654`.

## 1. Outcome

| Area | Result | Source |
|---|---|---|
| Design gate, stage 2 (Sonnet) | Sharks: 0 S1/S2. Customer panel: PASS 4/4, 0 S1/S2 | `design/gate/TOKEN-LEDGER.md` rows 14-15 |
| Build | D-1 autosync, WP-B, D4 restore (security review: APPROVE, 2 low), S0, S1, S2, S3, S4, S5 | ledger; `design/BUILD-PLAN.md` |
| Real-device test (emulator-5554, debug build) | S1 0 · S2 0 · S3 6 · S4 6 | `design/test-run/2026-11-29/REPORT.md` |
| Tester defects | HT-01..07, 09, 10 fixed. HT-08 and HT-12 are by design. HT-11 deferred | ledger row "Tester-defect fixes" |
| `check:all` | 26 of 27 checks pass. `check:shadow` fails, as expected while `.claude/worktrees` exists (section 3) | final run, 2026-11-29 |
| Full vitest (`--exclude ".claude/**"`) | 6325 passed, 18 failed (6343 tests). The 18 failures, in 9 files, all timed out under load. Rerun alone, those 9 files pass 391/391 | final run plus rerun, 2026-11-29 |
| Real-device test, pass 2 (untested areas + regression + full day) | S1 0 · S2 2 · S3 3 · S4 2. All 9 pass-1 fixes hold. Full day reconciles by hand (4,800 + 1,107 − 723 = 5,184) | `design/test-run/2026-11-29/REPORT-2.md` |
| Layout | Nothing overflows, 442 cases x 3 font scales, fonts loaded on 1326 of 1326 pages | `check:layout` |

## 2. What the device test found, and what was done

| ID | Sev | Finding | Action |
|---|---|---|---|
| HT-01 | S3 | Back from a Today tile form went to the Day-close list | Fixed: `openSection` returns to the origin screen |
| HT-02 | S3 | "Continue day close" buried at the bottom of Today | Fixed: footer-pinned close button |
| HT-03 | S3 | T12 says "count again", but there is no recount path | Fixed: copy corrected (hi/or drafts, H13) |
| HT-04 | S3 | Pay supplier listed customer entries | Fixed: lines filtered by party type |
| HT-05 | S3 | A day closed with an adjustment was labelled "Matched" | Fixed: adjustment type and counted/book/difference shown |
| HT-06 | S3 | "Adds to" preview unreadable at font scale 2.0 | Fixed: the card leads |
| HT-07 | S4 | "-₹0.00" | Fixed: zero prints unsigned. Tests now assert that no sign is shown |
| HT-08 | S4 | Money-out breakdown omits the withdrawal | By design (D3: a withdrawal sits outside profit). The total is correct |
| HT-09 | S4 | T14 summary lacks counted/difference/adjustment | Fixed with HT-05 |
| HT-10 | S4 | Period pill overlaps its border | Fixed: Segmented padding |
| HT-11 | S4 | Uneven card padding, teal sheet backdrop | **Deferred** |
| HT-12 | S4 | Phone number stays filled in after logout | Observation, kept. Revisit for shared phones |

## 3. Open items (none closed on inference)

**Needs Saket**
1. **The tree is uncommitted.** S2-S5, the test fixes, the tester fixes and the regenerated docs exist only in the working tree. Committing, merging and pushing are for Saket.
2. **`.claude/worktrees/` still exists.** It makes `check:shadow` fail and puts duplicate test files in front of vitest. Deleting it is held for Saket.
3. **Release:** there is no release keystore, and no AWS credentials, so the S3 upload is blocked.
4. **Human items:** H6, H13 (native Odia/Hindi review; all hi/or copy, including this run's, is DRAFT) and H14 are in `docs/handover/HUMAN-ACTIONS.md`.

**Device pass 2 (2026-11-29):** business day past midnight, offline + kill + sync, consent withdrawal, wrong-shop guard and the Odia/Hindi layout PASS. In-app delete passed up to the final step, which was not pressed. **Open defects, not fixed:**
- HT2-01 (S2): Today blank after logout → wrong number → sign-in. Seen 1 time in 3; a relaunch recovers.
- HT2-02 (S2 candidate): one tap on an entry row cancels it, with no confirmation and no undo.
- HT2-03 (S3): Reports shows two profit figures for the same days.
- HT2-04 (S3): Yesterday's "Expected in box" shows the counted figure.
- HT2-05 (S3): a correction held to the next day is unmarked.
- HT2-06 (S4): `/delete-account/` with a trailing slash returns 401.
- HT2-07 (S4): Hindi "शुरुआती नकद" is clipped.

**Still not tested on the device:** actual app lock and unlock (the emulator has no device credential), a completed account deletion, and a logcat sensitive-data sweep.

**Not built:** O-5. HT-11 is deferred.

**Environment:** Node 26 is installed, but `.nvmrc` says 24. Free RAM was too low to run the emulator and the full test suite together: the first final run was stopped for low memory.

## 4. Token reading (honest)

- Claude tokens in the ledger: 2,917,340 across 31 agent rows. That figure excludes the main orchestrating session, which cannot be read from inside it.
- Local tokens: 940,305 prompt and 43,122 output, all from the stage-1 qwen pre-screen.
- **The 80% reduction target was not shown to be met.** The ledger has no baseline to measure it against.
- In round 7, stage 1 cost **more** Claude tokens than the gate alone would have. That round passed anyway, and the lead judged 6 of 54 pre-screen clusters (11%) to be real.
- Stage 1 saves tokens only in a round that would fail.
- Recommendation: keep local models for log digests and pre-screens, and stop counting them toward a savings figure without a baseline.

## 5. Recommended next steps

1. Saket reviews the diff, then commits on `productionize`.
2. Saket deletes `.claude/worktrees/`; then rerun `check:all`, which should then pass 27 of 27.
3. Run a device pass on the untested list in section 3. The business-day boundary and airplane mode come first.
4. Get the native-speaker review for H13 before any Odia/Hindi release.
