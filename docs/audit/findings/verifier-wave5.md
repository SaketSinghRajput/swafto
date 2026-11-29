# Verifier report - Wave 5 (17400e1..6f8a4b0)

Method: two detached worktrees (D:/SWAFTO/wt-v5 for the full runs, D:/SWAFTO/wt-v5b for plants), each with its own node_modules/@swafto junctions pointing at its own packages. Main tree untouched except this file.

## Verdict: PASS WITH FIXES (1 privacy must-fix, 2 minor test-coverage notes)

## 5. Full runs (worktree, DATABASE_URL set)
- `npx vitest run`: 148 files, 4421 passed, 0 failed.
- `npm run check:all`: all 25 checks green, including check:money, check:layout (283 cases x 3 scales), check:verifiers.
- `npm run prove:verifiers`: exit 0; layout, money-lint, tooling etc. all "ok".

## 2. Fails-without-fix (each plant applied in wt-v5b, test run, file restored)
| Fix | Plant | Result |
|---|---|---|
| QA-03 advance confirm | advance block disabled in session.commit | 5 tests fail (qa-device x4, usability-entry x1) |
| QA-04 app | `amount === 0` refusal disabled | 9 fail (every form) |
| QA-04 API | `raw.amount === 0` throw disabled | 1 fail (api.spec QA-04) |
| QA-06 clock behind | `#clockBehind` returns false | 3 fail |
| Hindi no-clip | T5 row `minHeight` -> `height` | 4 fail (hi/or x T5 screens) |
| `Store.unskip` D7 | closed-day guard disabled | 1 fail |
| Sync chip never red | waiting bg -> tintRed | 1 fail |
| Unique picker names | balanceName reduced to name | 3 fail |
All 8 fail without the fix. The no-clip test is structural (no numberOfLines/ellipsis/fixed height); it does not measure a draw - its header says so, and check:layout plus the phone are the measurement.

## 3. Invariants
- "In the box now" is `p3ExpectedCashBalance.value` from the engine; terms are P1, P2, stored opening and P3's own adjustment lines. No arithmetic in the component. check:money passed. Test proves terms sum to the hero via `sum`/`subtract`.
- D2: test appends a UPI sale; hero unchanged, net sales moves. Holds.
- Advance: `extra = subtract(amount, max(owed,0))`; balance < 0 shown as `advance.label` with `subtract(0, balance)` - correct sign and magnitude for customer (udhar_collection) and supplier (party_payment), whose sign convention in `PARTY_SECTION_SIGN` is consistent.
- No inference in entry: confirm is an explicit prompt, nothing pre-filled; the amount saved is as typed.
- `unskip`: refuses on closed day with DayClosedViolation; touches day state only, no entry (D1 unaffected).
- Server refuses amount 0 per row (rest of push lands) - tested.
- Note: `DEFAULT_CLOSES_AT = '20:00'` is a labelled, reversible CTO placeholder, not a measured fact. Acceptable under the "never print a number you didn't measure" rule because it is flagged as a decision.

## 1. Test-change classification
- T1 empty-state / loaded / engine-wired / opening: MOVED (ids renamed t1-box-*; same engine figures asserted). Cash-paid negation kept as box-out.
- T1 "six tiles" flexBasis (45%/100%): MOVED to `t1-parties` flexDirection. LOOSER in one respect: the old test guarded the single expected figure against a mid-number wrap in a half-width tile; the hero is now full width and no unit test guards the box-working terms against a mid-number break. check:layout cannot see that (its own comment says so). NOT asserted anywhere now. Low risk, but worth a test.
- P1 "qualifier note" -> balance + label + today line only if non-zero + no `-note` testIDs: replaced, STRICTER (balance equals `partyBalance`; sort order added).
- P2 headline = ledger total: MOVED one line down to `p2-change-today`, plus new hero=balance assertion. Equivalent+.
- T8 title: key `t8.title` -> `t8.title.collect` for the Collect segment in en/hi/or. Pay/Udhar titles asserted in English only (usability-entry). Hi/or titles of the other two segments are no longer asserted - minor gap.
- human-pass2-p3 HT-30: MOVED T1 -> T3 (`SoFarHeader` still shared). Equivalent; T1 separately asserts no so-far row.
- qa-device QA-03 etc.: new, stricter.
- way-back, entry-reachability, party-create, session: setup lines add the advance confirmation (`t8-advance-yes` / `confirmAdvance`). Assertions unchanged. In session.spec the `commit(...) ?? confirmAdvance(...)` form would also pass if commit saved directly - acceptable since those tests are not about the advance; QA-03 tests cover it. Equivalent.
- No assertion was deleted without a replacement except the two gaps above.

## 4. Layout and verifier comment
- check-layout: `effective = isMoney || isBody ? scale : min(scale, cap)`. Never looser; body text carrying `t.bodyText` is now scaled to 2.0. Caveat: only 24 `bodyText` sites (DayParts, EntryForm, PartyPicker, Shell, P1, S8, T5); body copy elsewhere is still capped at 1.5 in the instrument. Stricter, but not "all body text".
- check-verifiers comment: "plant fails 4 cases - Collect on T1-longest and T1-named-longest at 1.5 and 2". Reproduced exactly (4 overflows, 3px). Truthful.

## 6. Privacy (30 PNGs viewed across R1-* and U-*)
- Status bars show only generic icons (battery, vibrate, a few system glyphs); no notification text, shade, or contacts seen. A floating assistant orb at the right edge is a device overlay.
- MUST-FIX: `qa/swafto-retail-desk/evidence/R1-DV-06-2359.png` shows the owner's Amazon shopping app (home, Pay, Wallet, Cart, Rufus, "no internet" page). Not an account detail, but a third-party app from the owner's phone; remove it (and any reference). Also, `-.png` is a mis-named screenshot (a Today screen); harmless, rename.
- R1-EN-06-dialer.png: system dialer with test number 90000 00000, no contacts listed. OK.
- Test phone numbers 99999 00001/2 appear on screen; synthetic. R1-logcat-full.txt: no e-mail addresses or phone numbers.
- Not all 220 images viewed; the remainder were not inspected.

## Must-fixes
1. Remove R1-DV-06-2359.png from the evidence directory (git history will still hold it; decide whether to rewrite or accept).
2. (Optional) add a test guarding the Today working terms against mid-number wrap, and hi/or titles for Pay/Udhar segments.
