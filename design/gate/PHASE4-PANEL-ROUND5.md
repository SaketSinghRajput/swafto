# Phase 4 design gate, round 5: customer panel

> **INSTRUMENT CHANGED.** This round used the upgraded persona agents and skills (PLAN.md decision 16), a new brief
> that requires a quote for every claim, a CORE/EXTENSION split, and a fixed 59-file CORE list (round 4 used 76 to 80
> mixed files). The instrument is now frozen in `design/gate/panel/swafto/INSTRUMENT.md`. Round 5's SUS is therefore **not**
> like-for-like with rounds 1 to 4.

> **SYNTHETIC PANEL, ROLE-PLAYED, NOT MEASURED WITH REAL USERS.**
> Nine persona agents (Haiku) predicted how they would react to screenshots of the prototype. Nobody used a phone.
> Every SUS score, success rate and severity in this file is a role-played estimate. Each is a hypothesis to test, not
> evidence, and none of them belongs in `BENCHMARKS.md`.
>
> The only measured figures are:
> - the contrast output of `design/contrast-v3.mjs`;
> - facts I read from screenshots I opened, or from `prototype.html`.

**Date:** 2026-11-21. **Panel lead:** customer-panel-lead.

**Judged:** the design (`prototype.html`, round 5b), not the built app.

**Gate:** PLAN.md decision 17.

## 1. Verdict on each gate criterion

| # | Criterion (decision 17) | Result (synthetic unless marked) | Verdict |
|---|---|---|---|
| 1 | Zero design S1/S2 (Nielsen 3 to 4) | **2 open S2s, both lead-verified (§4).** G7, carried over from round 4, is still open in substance. N9 is new | **FAIL** |
| 2 | Predicted task success ≥ 95 % (yes + with difficulty) | **100 % (108/108)**, J1 to J12. Done without difficulty: **72.2 % (78/108)**; on J1 to J11, 71.7 % (71/99), against 52.5 % in round 4. First tap right: 107/108 | **PASS** |
| 3 | WCAG AA palette | **Measured.** `contrast-v3.mjs` exits 0: 152 pairs, 0 unexpected. `TOKENS.md` agrees on 146 of 146 T/N values parsed. The 6 X rows were checked by hand: 1.18/1.13, 1.07/1.08, 1.00/1.02, failing as intended | **PASS** |
| 4 | Majority prefers it to the baseline | **8 of 9 yes, 1 unsure** (first-time user: opened no old-app screen). Weak: judged against the brief's description of the old app | **PASS (weak)** |

**Overall: FAIL on criterion 1 only.** Plateau rule (decision 17: applies to S2 count and task success): the S2 count
went from 6 (round 4: G7, N4b, N5, N6, N7, N8) to 2. That is an improvement, so the rule is not triggered.

## 2. Status of every round-4 S2 (lead-verified on opened PNGs or in the source)

| # | Round-4 issue | Status | Evidence I opened | Panel (9) |
|---|---|---|---|---|
| **G7** | Profit basis claims a purchases deduction that never happens; the Reports card does not add up | **OPEN, still S2** | Copy is now true to the engine, and every day card adds up: J8-15 and X04a: 2,000 − 0 − 150 − 50 = ₹1,800; X03: ₹900. **But the design has no way to record a purchase.** `prototype.html` line 1636 says "purchase has NO entry tile: purchases come only from the seed story", and `stepInfo()` has no purchase step. That contradicts decision 19's "entered through the day-close list". So for a real shop, "Estimated profit" is sales minus expenses, and stock paid by "Pay supplier" is never taken off. The week card reads Sales ₹12,000, Money out −₹6,820, Estimated profit ₹7,150, with the bridge only in prose (NAV-02) | 7 PARTLY, 1 RESOLVED (gig), CA PARTLY. At 3: CA, parlour (dealbreakers). At 2: manager (dealbreaker), homemaker, kirana |
| **N5** | A correction moves a closed day's box | **RESOLVED** | J9-04: "This day is closed and does not change." J9-07: Sun 22 Nov, "Correction posted for Sat 21 Nov." The render's own assertion checks that the closed day's engine record is byte-identical. How the next day opens is O-10 (build) | 4 RESOLVED, 5 PARTLY (the partly answers are "no shot of Sat after the correction", not a defect seen) |
| **N6** | The reason list offers a recount that cannot change the close | **RESOLVED** | J8-11: three reasons, no recount. J8-06 offers only "Continue" | 9 of 9 RESOLVED |
| **N7** | Leaving a shortfall unexplained gives a higher profit | **RESOLVED** | X04a part 1, explained: ₹1,800.00. X05c part 2, unexplained: ₹1,800.00 ("includes −₹50.00 left unexplained") | 7 RESOLVED, 2 PARTLY (could not compare) |
| **N8** | The reason is missing from the face of Review and Day closed | **RESOLVED** | J8-14: "Short by ₹50.00 · Fake note received"; also on J8-16, X05b ("· left unexplained") and NAV-03 | 9 of 9 RESOLVED |
| **N4b** | "Get help" leads nowhere | **Design RESOLVED. Content blocked by a human action (H6)** | J1-08: "Your book is on our server, and nothing is deleted. … Grievance officer: Not yet published." The only action is Back, because no officer or contact has been named (HUMAN-ACTIONS H6). Not counted against the design; it must close before launch | 3 RESOLVED, 6 PARTLY (all citing "no route to a person") |

## 3. New S2 (lead-verified)

| # | Issue | Screenshot I opened | Raised by | Why an S2 |
|---|---|---|---|---|
| **N9** | **"Post a correction" does not show what the amount does.** The screen is titled "Amount that was missed". It shows the original "Expense · Sat 21 Nov 09:45 · ₹150.00" and accepts ₹150, with no resulting total ("₹150 recorded + ₹__ missed = ₹__") and no warning when the typed amount equals the original. J9-07 then shows a second −₹150 on Sunday | `design/proposals/shots/J9-06-correction-typed-en-s1.png`; J9-07 (en); J9-06 (od, hi) | At 3: kirana (dealbreaker), parlour, homemaker, CA. At 2: gig, first-time. At 1: manager | The engine's `buildCorrection` is additive only (RENDERING-FIXES 5b item 2), and the day it corrects is closed. A full amount typed instead of the difference therefore double-counts money with no way back. Note that the render corrected the Sat 21 expense with the story amount meant for the Tue 17 entry; the screen design is what is judged |

## 4. Claims rejected, downgraded or unverified (every severity ≥ 3 claim)

| Claim (severity given) | Persona | Ruling | Evidence |
|---|---|---|---|
| Profit headline has no cost of goods; the week card does not add up (3) | CA, parlour, retiree | **Upheld as G7** | NAV-02; X03 parts 1 and 2; `prototype.html` line 1636 |
| Correction accepts the full amount; double-count risk (3) | kirana, parlour, homemaker, CA | **Upheld as N9** | J9-06, J9-07 |
| Review shows "Short by ₹50.00" with no control for the reason (3) | gig (lowvision 2) | **Downgraded to 2.** The only button, "Close the day", opens the reason screen whenever there is a difference, and that step cannot be skipped. Fix: label it "Explain ₹50 and close" | J8-10, J8-11; `render-shots.mjs` (closeIt goes to reason-screen) |
| Book found: the only forward path forks the book (3) | homemaker, retiree | **Not counted.** Restore is out of scope (D-4). The screen states the loss under the secondary button | J1-07 |
| Get help has no contact (3) | retiree | **Not counted (human action H6).** Listed in §2 | J1-08 |
| "Add as a new person" still offered for an existing name (3) | homemaker | **Downgraded to 2.** This is the deliberate N3 resolution, kept for real namesakes. "Use Sunita Das (owes ₹850.00)" is the primary | J4-04 |
| "Leave it unexplained · nothing is adjusted" hides that profit falls (3) | retiree | **Downgraded to 2.** Profit is ₹1,800 either way, so no choice is distorted. Copy fix | J8-11 (hi s2), X05c |
| Wed 18 "Money out −₹2,100" with no split (3) | retiree | **Downgraded to 2, partly my artefact.** At 2.0 the entries list (with Mahesh Traders −₹2,000) is in part 3, which my CORE list cut off. The bridge belongs to G7 | X03 hi-s2 part 2 |
| Long profit paragraph at 2.0 (3) | retiree | **Downgraded to 2** (copy length, H13). Folded into the G7 fix | X03 hi-s2 part 2 |
| "Close" clipped on the refusal sheet at 2.0 (3) | retiree | **Downgraded to 2.** Seen: "बंद करें" sits cut at the sheet foot. The sheet scrolls, and the render's clip check passes. Add foot padding | J11-08-sync-sheet-refused-hi-s2 |
| Tue 17 page announces a correction "posted on Sat 21 Nov": contradictory (3) | CA (kirana 2) | **Rejected.** It is correct. The story's correction c21-1 fixes Tue 17's entry e17-3 and was posted on 21 Nov. Residue (2): the note does not name the entry or the amount | NAV-09; `seed-story.json` correction |
| An unexplained overage is added to profit (3) | CA (gig 2) | **Downgraded to 2: a product call, not design.** It is the engine's `profitAfterCashDifference` (decision 19). Raised to the CTO for an accounting review | NAV-08 |
| Today shows "आया ₹0.00 · गया ₹0.00" (data note) | homemaker | **Rejected: misread.** It shows "आया +₹1,050.00 · गया −₹150.00" | J2-01-today-hi-s1 |

## 5. Scores (synthetic)

| Persona | Lang / scale | Y of 12 | SUS r5 | r4 | Beats baseline | Dealbreaker |
|---|---|---|---|---|---|---|
| Kirana owner | od 1.0 | 8 | 57.5 | 65.0 | yes | N9 correction (J9-06) |
| Store manager | en 1.0 | 10 | 67.5 | 65.0 | yes | Week profit card (NAV-02), G7 |
| First-time user | od 1.0 | 7 | **35.0** | 62.5 | unsure | Book-found fork plus Get-help dead end (J1-07, J1-08), not counted |
| Retiree | hi 2.0 | 9 | **37.5** | 40.0 | yes | Wed 18 money out unsplit (X03), downgraded |
| Homemaker | hi 1.0 | 7 | 52.5 | 45.0 | yes | Book-found fork (J1-07), not counted |
| Low vision | en 2.0 | 9 | 60.0 | 55.0 | yes | Review reason route (J8-10), severity 2 |
| Parlour retailer | en 1.0 | 10 | 60.0 | 60.0 | yes | Supplier payment and profit (X03), G7 |
| *Stretch:* CA | en 1.0 | 10 | 57.5 | 62.5 | yes | Profit headline (NAV-02), G7 |
| *Stretch:* gig rider | en 1.0 | 8 | 65.0 | 62.5 | yes | Review reason route (J8-10), downgraded |

**SUS trend (synthetic, trend only, never a gate):**
- Rounds: baseline 43.1 → 60.0 → 69.4 → 62.5 → 57.5 → **54.7** (round 5).
- Round 5 detail: target personas 52.9; median 57.5; range 35.0 to 67.5.
- Comparison with round 4: a change of −2.8 points, synthetic, with no CI. Because the instrument changed, read it as
  **"did not improve"**, not as a measured regression.

**Response distribution:**
- 90 answers in all: 0 ones, 17 twos, 41 threes, 32 fours, 0 fives.
- **The response range is compressed.** A synthetic SUS cannot exceed 75 without a 5 or a 1.
- This is a method note for the CTO, not a design result.

**CORE versus CORE plus EXTENSION:**
- Journeys and SUS were judged on CORE only.
- EXTENSION added no severity-3 issue that I upheld. The CA's overage claim was downgraded and the retiree's copy items
  were folded into G7.
- So the S1/S2 count is 2 on CORE and 2 on CORE plus EXTENSION.

**Anchor drift (frozen brief, three baseline screens):**

| Persona | Anchor SUS | Phase 1 baseline | Change |
|---|---|---|---|
| Kirana owner | 45.0 | 32.5 | +12.5 |
| Store manager | 52.5 | 57.5 | −5.0 |

Synthetic, 3 screens against 158. The two personas moved in opposite directions, and one moved by 12.5 points on
unchanged screens. Drift of that size cannot be ruled out, so no change of under about 12 points per persona is
attributed to design. Round 5 now sets the anchor's reference value for round 6.

**Coverage:**
- 9 of 9 personas and 2 of 2 anchors ran. No re-spawns were needed.
- Each persona listed all 73 files (59 CORE and 14 EXTENSION) as opened. That is self-reported.
- 7 persona agents and 1 anchor did not write their own files, citing a harness rule. I saved their returned text:
  marked, condensed, with the quotes kept.

## 6. Prioritised fixes (round 6)

1. **G7 (needs a CTO or Saket product call).**
   - Design the purchase entry that decision 19 describes, a "Stock bought" row in the day-close list, so that
     purchases feed profit.
   - Put the bridge on the Reports card as lines: Sales − Purchases − Expenses ± adjustments = Estimated profit, with
     supplier payments shown apart.
   - Until purchases can be recorded, do not show a profit headline.
2. **N9.**
   - On "Amount that was missed", show "Recorded ₹150 · Missed ₹__ · New total ₹__" before Post.
   - Warn when the typed amount equals the original.
   - Add a confirm step, because a correction cannot be undone.
3. **Severity-2 pass:**
   - label the Review button "Explain ₹50 and close";
   - add foot padding to the refusal sheet at 2.0;
   - "Shows as paid ahead" (raised for the fourth round running);
   - "only on this phone" and "sending now" shown together;
   - "box" versus "drawer";
   - the NAV-09 note should name the entry and the amount;
   - shorten the profit paragraph;
   - draft hi/od jargon: प्रभेद / ସମନ୍ୱୟ / ଗୃହୀତ / टाइप किए समायोजन (H13).
4. **Instrument and lead:**
   - add part 3 of the Wed 18 detail to CORE at 2.0 (an instrument change, to be declared);
   - get personas to write their own files.
5. **Human and build items, not counted:** H6 (the grievance officer, which makes Get help useful), D-1, D-4, O-10,
   H13, and the Odia digits (decision 12).

## 7. Idea and app read (synthetic)

- **Idea: pursue with fixes.**
  - Idea scores: eight 3s and one 2 (gig rider); mean 2.9.
  - Sean Ellis: 0 of 9 "very disappointed" (4 somewhat, 5 not), far below the 40 % bar.
  - None would pay; all willingness to pay is hypothetical.
  - The job is the same as every round: "know at night whether the drawer matches and who owes me".
- **App (design): not ready.**
  - Navigation and the cash logic hold: 100 % success, 107/108 first taps right.
  - The profit figure and the correction amount do not.
- **Champion:** English-reading counter managers (manager 67.5, gig rider 65.0).
- **"Not for", as designed today:** low-literacy Odia and Hindi at large text (first-time user 35.0, retiree 37.5). Both
  stop at jargon and at the first-run fork.
- **Riskiest assumption, to test with at least 5 real shopkeepers:** that they will record stock bought every day, so
  that an "Estimated profit" can mean profit at all.

Files:
- per-persona verdicts: `design/gate/panel/swafto/round5/*.md`;
- method: `design/gate/panel/swafto/INSTRUMENT.md`;
- captures: `design/gate/panel/swafto/round5/x/` (made by `design/gate/panel/swafto/capture-r5.mjs`);
- contrast output: `design/gate/panel/swafto/round5/contrast.txt`.
