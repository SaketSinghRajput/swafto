# Verified design, round 7

**Date:** 2026-11-28
**Status:** Phase 4 design gate PASS, round 7 (synthetic). Hindi and Odia copy is a draft awaiting native review (H13). Nothing here is marked reviewed.

> **Synthetic warning.** Every panel and shark figure in this record is synthetic and role-played. Nine persona agents and eight shark agents predicted reactions from screenshots. None of it was measured with real shopkeepers. Do not write these figures into `BENCHMARKS.md`. Synthetic SUS is a trend only. SUS >= 80 is measured with >= 5 real shopkeepers before launch (PLAN.md decision 17).

## What was verified

- Prototype: `design/proposals/prototype.html` (585521 bytes, round 7b build).
- Renders: 468 PNGs in `design/proposals/shots/`.
- Sources: `design/gate/PHASE4-PANEL-ROUND7.md` (sections 1-4), `design/gate/SHARKS-ROUND7.md`, `design/proposals/RENDERING-FIXES.md` ("Round 7" and "Round 7b"), `design/PLAN.md` (decisions 17, 20, 22, 23).

## Gate (PLAN.md decision 17)

| # | Criterion | Result | Verdict |
|---|---|---|---|
| 1 | Zero design S1/S2 (lead-verified) | 0. Round-6 S2s N10, N11 and N12 closed | PASS |
| 2 | Predicted task success >= 95 % (yes + with difficulty) | J1-J14: 126/126 = 100 %. Done without difficulty: 84/126 = 66.7 % | PASS |
| 3 | WCAG AA palette | `contrast-v3.mjs` exits 0: 152 pairs, 0 unexpected | PASS |
| 4 | Majority prefers it to the baseline | 9 of 9 yes | PASS |

**Overall: PASS on all four criteria (synthetic).**

Caveats from the panel report:
- Task success counts "done with difficulty" as done. Without difficulty it is 66.7 %, and J14 is 1/9.
- Four personas rated the Get help dead end at severity 3. The lead did not count it (H6 and D-4 are out of scope). It must be closed before real users see the first run.
- Round-6 S2s: N10 9/9 resolved; N11 9/9 resolved; N12 7 resolved and 2 partly (both about the tile name, severity 2).

## Shark summary (synthetic, advisory)

- All 8 sharks ran on sonnet (decision 20). Two spawns were re-run with the same brief after tool or API errors.
- First impression mean 7.1; flow mean 7.0 (round 6: 6.6 and 6.6).
- 8 of 8 called the design fundable-grade (round 6: six of 8). Shown for the record, not part of the gate.
- Managing Partner verdict: "Fundable-grade design; one short copy round left, and no S1/S2."
- Every round-6 item is resolved (N11, N12/N27, N10, N28, the money sign, O2).

## Measured figures (copied from RENDERING-FIXES, Round 7 final and Round 7b)

- PNGs 468; problem entries 0; unreachable 0; console errors 0; keypad findings 0.
- Today tiles: scale 1.0, 63 shots, all six in view in 63; scale 2.0, 36 shots, the four most used in view in 36, all six in view in 36. Today still has exactly six tiles.
- Consistency: 9 days, 2 combinations, 4748 comparisons, 60 bridge-sum checks, 0 mismatches.
- `story-figures.mjs`: all checks passed.
- Tapped close vs the story's close checked in 6 combinations.

Planted defects, each run of `consistency.mjs --plant-defect=...` (all exit 1):
- reports: 2026-11-14 bridge lines add up to 3350.00, total shows 3351.00.
- daydetail: 2026-11-19 bridge lines add up to 2269.00, total 2270.00 (sales 2,399.00 vs 2,400.00).
- zerodiff: 2026-11-15 "difference is missing".
- bridgesum: Reports week lines add up to 15350.00, the bridge shows 6550.00.
- paycopy: Wed 18 Nov payment e18-2 shows an advance for a payment within what was owed (owed 2000.00, advance 0.00); 3 mismatches.
- moneyout: Wed 18 Nov Day detail, the visible parts add up to 100.00 and the visible money out is 2100.00; 4 mismatches.

## Carried into the build (S3, not blocking)

Panel findings (PHASE4-PANEL-ROUND7 sections 4 and 7):
1. **J8-12** adjustment amount. No figure on the screen (6 of 9 raised it). Fix: show "Short by ₹50.00" as read-only text above the field. Do not pre-fill.
2. **J6-04** Bought saved. "Saved ₹200.00." names no supplier, mode or effect (7 of 9). Fix: reuse the J8-21 sentence. Same screen as shark N31 (item 12).
3. **Today closed-day card; NAV-03** Past days. A closed day's correction is found only through Reports > Past days (8 of 9 needed difficulty). Fix: a "Yesterday" link on Today's closed-day card. Keep the Past days path.
4. **J1-08** Get help. No contact route. Depends on H6 (name the grievance officer) and D-4. Out of scope for this gate.
5. **J8-06** count result. "UPI you confirmed today: ₹0.00" appears before the UPI step. The report gives no fix.
6. **J11-08, J2-02, J1-08** at scale 2.0. Foot room on sheets (J11-08); the 2.0 shots of J1-08 and J2-02 need re-checking. The report gives no other fix.
7. **Supplier flow** (Today tile; J6-01 to J6-03). Naming: "Supplier" tile, "Pay supplier" header and "Paid" differ; the "Other" mode is unexplained; the tile does not say buy. Fix: name the flow consistently, explain "Other", consider "Buy" wording on the tile.
8. **X01b-expense-typed-en-s1** expense entry. No category or note (manager, a dealbreaker for them). Product call, not decided. Fix: decide whether expenses get a category.
9. **Sync chips** (J11-08 is the refused sync sheet). Four wordings (not sent / sending / not accepted); a refused sale carries yesterday's date. The report gives no fix.
10. **Draft Hindi and Odia copy** (समायोजन, प्रयुक्त, ସମନ୍ୱୟ). Fix: native review (H13). No wording changed.

Shark findings (SHARKS-ROUND7, "Accepted, design-fixable" and "Still to fix", all S3):
11. **J8-17, NAV-04, NAV-06, NAV-17** (N29). A credit purchase is unnamed beside Money out. Fix: name it, for example "Purchases on credit ₹600.00, not paid out of the drawer".
12. **J6-04** (N31). Same as item 2. Fix: echo the mode and the owed effect, as J8-21 does.
13. **NAV-16** (N30). "These scores are a judgement, not yet tested with shops." has no score on the screen. Fix: the sentence must refer to something shown. The report gives no wording.
14. **J9-07**, credit correction preview (N32). The supplier balance is not shown moving. Fix: show the balance before and after (Mahesh Traders ₹600.00 → ₹750.00 in the report's example).
15. **J9-07 od-s2** (2.0 layout). The first-row label pushes the figures under the pinned buttons. Fix: shorten the first-row label.
16. **J6-01** supplier picker. No owed amount per supplier (5 personas raised it). Fix: show each supplier's owed amount in the picker.

Cosmetic, not labelled S3 by the shark report: NAV-19 "You owe" vs "owes" and no chevron; Supplier and Money you took tiles share one grey style; NAV-21 "+" breaks from "₹150.00"; "Post another correction" is a small bare-text tap target; NAV-09 and NAV-03 dense at large text.

## Out of scope, still open

- **N3**: mixed digit scripts in the Odia copy (J2-01, od).
- **D-1**: listed as out of scope in both reports.
- **D-4**: restore on a new phone.
- **O-10**: where a correction posts when today is closed (the next business day).
- **O-5**: the closed-day correction question (PLAN.md decision 11, under D1/D7).
- **H6**: name the grievance officer (HUMAN-ACTIONS).
- **H13**: native review of the Hindi and Odia copy.

## Notes

- The two-stage gate (decision 23): the local pre-screen found 0 S1/S2. It is background only. This record uses only the Sonnet gate.
- The shark view is advisory. The gate is decided under decision 17.
- The Odia nine (U+0B68) and digit questions are not part of this record. They stay with H13 and Saket.
- The synthetic panel found no S1 or S2 it could uphold. That does not mean real shopkeepers will succeed.
