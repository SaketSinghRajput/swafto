# Phase 4 design gate, round 7: customer panel (stage 2 of decision 23)

> **INSTRUMENT: CORE CHANGED vs r6 (J6 not like-for-like).**
> - The design renamed the J6 ids: the "Pay supplier" tile is now the "Supplier" tile flow (picker, "You owe ... first", Bought / Paid). It is the same journey task. This was a forced change.
> - The brief's facts 3-5 and section C (N10, N11, N12) changed. Personas, model (sonnet on every spawn), `sus.mjs`, the anchor brief and the counting rules are unchanged.
> - Persona sha256 was not re-checked this round; the persona files were not edited by me.
> - See `design/gate/panel/swafto/INSTRUMENT.md` (r7 change-log entry).

> **SYNTHETIC PANEL, ROLE-PLAYED, NOT MEASURED WITH REAL USERS.**
> - Nine persona agents predicted their reactions from screenshots. Every success rate, SUS answer, severity and score below is a hypothesis.
> - The only measured items are: the output of `design/contrast-v3.mjs`; what I read on the PNGs I opened; what I read in `prototype.html`.
> - Context I did not re-judge: the LOCAL pre-screen found 0 S1/S2 and its 4 S3s were fixed in round 7b. The personas judged the screens fresh.

**Date:** 2026-11-28. **Lead:** customer-panel-lead. **Judged:** the prototype design (round-7 render), not the built app.

## 1. Gate (PLAN.md decision 17)

| # | Criterion | Result | Verdict |
|---|---|---|---|
| 1 | Zero design S1/S2 (lead-verified) | **0.** No persona claim at severity 3 or higher survived my check on the PNG or in source (section 3). N10, N11 and N12 (the round-6 S2s) are closed: N10 9/9 and N11 9/9 RESOLVED, N12 7 RESOLVED and 2 PARTLY (both PARTLY are about the tile name, severity 2) | **PASS** |
| 2 | Predicted task success >= 95 % (yes + with difficulty) | **J1-J14: 126/126 = 100 %** (CORE J1-J12 108/108; J13 9/9; J14 9/9). Done without difficulty: **84/126 = 66.7 %** (CORE 76/108 = 70.4 %; J13 7/9; J14 1/9). No N answers. First taps named correctly: J13 9/9 ("Supplier" tile), J14 9/9 ("Reports") | **PASS** |
| 3 | WCAG AA palette | **Measured.** `contrast-v3.mjs` exits 0: 152 pairs, 0 unexpected. Output: `panel/swafto/round7/contrast.txt` (X1-X3 fail as intended) | **PASS** |
| 4 | Majority prefers it to the baseline | **9 of 9 yes**, each judged against the three opened old-app shots. Objections were about speed on a real phone and a long close, not a preference for the old app | **PASS** |

**Overall: PASS on all four criteria (synthetic).** This is the first round with zero lead-verified S1/S2. Read it with section 6: PASS here means "the synthetic panel found nothing at severity 3 or higher that I could uphold", not "real shopkeepers will succeed".

Two things keep this from being a clean win:
- Task success counts "done with difficulty" as done (as in every round). Without difficulty it is 66.7 %, and J14 is 1/9.
- Four personas rated the Get help dead end at severity 3. I did not count it (H6 and D-4, as in r6), but if H6 is not closed before release it is a trust problem on the very first screens.

## 2. Round-6 S2s (each checked by me on an opened PNG)

| # | Issue | r7 status | Evidence I opened | Panel |
|---|---|---|---|---|
| **N10** | An entry on an earlier closed day could not be corrected (J14) | **RESOLVED** | `round7/x/X06-fri20-detail-en-s1-part2.png`: every row on Fri 20 has "Post a correction": "Purchase · Cash · Biswal Wholesale 11:30 -₹3,000.00 ... Post a correction". The day still says it is closed. Preview and post: NAV-20, NAV-21, J9-07 | 9/9 RESOLVED. Residue (severity 2): only reachable from Reports > Past days; Today gives no hint |
| **N11** | A supplier payment was called an "advance" while the shop owed that supplier | **RESOLVED** | `J6-06-supplier-paid-owed-en-s1.png`: "Saved ₹300.00. Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders." ("advance" appears only for the excess, J6-07) | 9/9 RESOLVED |
| **N12** | No way to start a purchase from Today | **RESOLVED** (7 RESOLVED, 2 PARTLY) | `J6-02-supplier-owed-choices-en-s1.png`: "You owe Mahesh Traders ₹600.00", then "Bought: Goods you got from them" / "Paid: Money you gave them". J13 first tap was right 9/9 (r6: 0/9) | PARTLY: first-time (od) and retiree (hi): the tile says "Supplier" not "Purchase" |

## 3. Every severity >= 3 claim, and my ruling

| Claim (severity) | Persona | Ruling | Evidence I opened |
|---|---|---|---|
| Get help is a dead end (J1-07/J1-08) (3) | CA, homemaker, parlour (dealbreaker for CA and homemaker) | **Not counted as S1/S2; recorded as S3 and as an open dependency.** The missing officer is human action H6 and the restore is D-4; lead fact 9 says do not score them. What I did verify: the filled primary button is "Get help", which leads to a page with no contact; the outlined "Start a new book on this phone" is the real way on | `J1-07-book-found-en-s1.png`, `J1-08-get-help-en-s2.png` ("Grievance officer · Not yet published ...") |
| Same screen alarms at 2.0 (3) | retiree | **Downgraded to 2.** At 2.0 the banner is very large and bold (`J1-07-book-found-hi-s2.png`), but the new-book button below is separate and states what happens ("your old entries and udhar will not show on this phone. They stay on the server") | `J1-07-book-found-hi-s2.png` |
| Retyping the shortfall at J8-12 (3) | gig (others 1 or 2: kirana, manager, first-time, CA, parlour) | **Downgraded to 2.** True that the field is empty and the figure "Short by ₹50.00" is not on that screen (`J8-12-adjustment-amount-en-s1.png`: "Fake note received · Takes it off the cash you should have." and "Type the amount"). But the typed amount is by design: the adjustment is a typed entry (decision 2), and the no-inference rule forbids pre-filling a figure. Fix is to show the difference as read-only text, not to pre-fill | `J8-12`, `J8-11-reason-screen-en-s1.png`, `prototype.html` R.adjamt (line 2129) |
| Business-day sheet unintelligible (3) | first-time (od) | **Downgraded to 2.** Both boxes default to the midnight value and "Save" is one tap; the persona says she would not touch it. Draft Odia copy (H13) | `J1-11-bizday-sheet-od-s1.png` |
| Week report is a wall of sums (3) | first-time (od) | **Downgraded to 2.** Every line adds up (Sales 12,000 - Purchases 4,400 - Expenses 1,020 - 50 + 20 = 6,550), and "Money you took" is boxed apart. The difficulty is jargon (draft Odia, H13) | `NAV-02-reports-week-od-s1.png` |
| Expenses have no category or note (3) | manager (dealbreaker) | **Downgraded to 2, product call.** True: the entry screen is mode, amount, Add only. The seed data carries expense labels, so this is a scope decision, not a defect in what was specified | `round7/x/X01b-expense-typed-en-s1.png` |
| "Record it on today" cut off at 2.0 (3) | low vision | **Downgraded to 2 (same ruling as r6).** The label is readable and the sheet is a scroll container (`.sheet{max-height:85%;overflow:auto}`). It is clipped at its bottom edge, so add foot room; it recurs from r6 | `J11-08-sync-sheet-refused-en-s2.png` |
| Entry list hidden at 2.0 (3) | low vision | **Downgraded to 2 (same as r6).** "Entries today" is visible and the list scrolls (`.main{overflow:auto}`) | `J2-02-today-box-shown-en-s2.png` |
| Get help text clipped at 2.0 (3) | low vision | **Downgraded to 2.** Text continues under the pinned Back button and scrolls | `J1-08-get-help-en-s2.png` |

Rejected: nothing was rejected outright. No claim rested on a screen I had not opened.

## 4. S3 findings (lead-verified, Nielsen 2): 10 clusters

Top 3 by number of personas:
1. **J8-12 shows no figure.** The count screen showed "Short by ₹50.00"; the next screen asks for the amount with no figure on it. Raised by 6 of 9 (kirana, manager, first-time, CA, parlour, gig). Fix: show the difference as read-only text above the field. Do not pre-fill (no inference).
2. **J6-04 "Saved ₹200.00." says nothing else.** After Supplier > Bought the confirmation names no supplier, mode, or drawer effect, unlike J8-21 ("Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer."). Raised by 7 of 9. Seen on `J6-04-supplier-bought-saved-en-s1.png`. Fix: reuse the J8-21 sentence.
3. **A closed day's correction is found only through Reports > Past days.** J14 was done with difficulty by 8 of 9 for this reason; nothing on Today points to it. Fix: a "Yesterday" link on Today's closed-day card.

The other seven:
4. Get help (J1-08) has no contact route (H6, D-4); the filled primary button leads there.
5. J8-06 shows "UPI you confirmed today: ₹0.00" before the UPI step.
6. At scale 2.0: foot room on sheets (J11-08), Today entry list squeezed (J2-02), Get help clipped (J1-08). J11-08 recurs from r6.
7. Naming: "Supplier" tile vs "Pay supplier" header vs "Paid"; the "Other" mode is unexplained; the tile does not say "buy".
8. Expense has no category or note (product call).
9. Sync chips use four wordings (not sent / sending / not accepted) and a refused sale carries yesterday's date.
10. Jargon in the draft Hindi and Odia (समायोजन, प्रयुक्त, ସମନ୍ୱୟ; H13).

## 5. Scores (synthetic)

| Persona | Lang/scale | J1-12 Y/D/N | J13 | J14 | SUS r7 | r6 | Beats baseline | Dealbreaker named |
|---|---|---|---|---|---|---|---|---|
| Kirana owner | od 1.0 | 10/2/0 | Y | D | 57.5 | 60.0 | yes | none (profit looks high, severity 2) |
| Store manager | en 1.0 | 9/3/0 | Y | Y | 75.0 | 75.0 | yes | no expense category (ruled 2) |
| First-time user | od 1.0 | 7/5/0 | D | D | 45.0 | 45.0 | yes | J8-12 retype (ruled 2) |
| Retiree | hi 2.0 | 7/5/0 | D | D | 52.5 | 45.0 | yes | J1-07 alarm (ruled 2) |
| Homemaker | hi 1.0 | 8/4/0 | Y | D | 57.5 | 52.5 | yes | J1-08 no contact (S3) |
| Low vision | en 2.0 | 8/4/0 | Y | D | 72.5 | 52.5 | yes | J11-08 clipped (ruled 2) |
| Parlour retailer | en 1.0 | 9/3/0 | Y | D | 70.0 | 70.0 | yes | no service name on a sale (scope) |
| *Stretch:* CA | en 1.0 | 10/2/0 | Y | D | 72.5 | 70.0 | yes | J1-08 (S3) |
| *Stretch:* gig rider | en 1.0 | 8/4/0 | Y | D | 70.0 | 70.0 | yes | J8-12 retype (ruled 2) |

**SUS (trend only, never a gate):**
- Mean **63.6** (round 6: 60.0, +3.6); target personas 61.4 (round 6: 57.1); median 70; range 45 to 75.
- Answers: 90 in all, distributed 1:1, 2:30, 3:30, 4:29, 5:0. One 1 and no 5s: the same compression as before.
- The per-persona changes are mixed: low vision +20.0, retiree +7.5, homemaker +5.0, CA +2.5, kirana -2.5, five unchanged or equal. A +20.0 on one persona is inside the noise this method produces.

**Anchor (frozen brief, the same 3 old-app screens):**

| Persona | Round 7 | Round 6 | Change |
|---|---|---|---|
| Kirana | 42.5 | 52.5 | -10.0 |
| Manager | 67.5 | 62.5 | +5.0 |

- The screens and the brief did not change, so these moves (-10.0 and +5.0, mean -2.5) are method noise.
- The panel mean rose by 3.6, which is smaller than the spread the anchor shows (15 points between its two moves).
- **No part of the SUS change is credited to the design.** The comparison with round 6 is also not like-for-like on J6 (CORE changed).

**CORE vs CORE+EXT:**

| Set | S1/S2 (upheld) | Task success |
|---|---|---|
| CORE | 0 | 100 % (Y 70.4 %) |
| CORE+EXT | 0 | 100 % (Y 66.7 %) |

**Coverage (self-reported):**
- All 9 personas and both anchors ran. Three personas (retiree, homemaker, parlour) failed once with an API connection error (ECONNRESET) and were re-spawned once with the identical brief, as the resume rule allows; none failed twice.
- Each persona listed every file it was given (92 at scale 1.0; 94 at scale 2.0). Low vision flagged that about 19 CORE shots exist only at scale 1.0 in its list and could not be checked at 2.0.
- All personas wrote their own files.
- Lowvision and the persona agents cannot check TalkBack labels from a picture; that remains untested.

## 6. Idea and app (synthetic)

- **Idea: pursue with fixes.**
  - Scores: 3, 4, 3, 3, 3, 4, 3, 3, 2. Mean 3.1, median 3 (round 6: 3.1).
  - Sean Ellis: 0 of 9 very disappointed (8 somewhat, 1 not: the gig rider), far below the 40 % bar. The manager said "very" if expense categories and restore worked.
  - Willingness to pay is hypothetical only: the manager gave a conditional yes at the Premium preview price; the rest said no.
  - The job is unchanged: "know at night whether the drawer matches, and who owes me".
- **App: ship-with-fixes (design gate PASS).** The cash logic, the close and the profit bridge hold; every figure the personas re-added adds up. What remains is S3: one missing figure on J8-12, a thin confirmation on J6-04, and the hidden route to yesterday.
- **Champion:** English-reading counter managers and owners (manager 75.0, CA 72.5, low vision 72.5, parlour and gig 70.0).
- **"Not for", as designed today:** low-literacy Odia and Hindi first-time users (first-time 45.0, retiree 52.5). Their blockers are the first-run book-found screen, the close vocabulary and the length of the close.
- **Riskiest assumption, to test with at least 5 real shopkeepers:** that they will count the drawer blind each night, give a true reason for a shortfall instead of tapping "Leave it unexplained", and record purchases when goods arrive rather than at the close. Synthetic personas cannot test any of these.

## 7. Fixes for the next round

1. J8-12: show "Short by ₹50.00" as read-only text above the amount field (no pre-fill).
2. J6-04: use the J8-21 sentence ("Saved ₹X owed to <supplier>, nothing from the drawer").
3. A route from Today to yesterday's correction (the Reports > Past days path stays).
4. Foot room on sheets at 2.0 (J11-08; second round in a row); the 2.0 shots of J1-08 and J2-02.
5. Name the Supplier flow consistently ("Pay supplier" header vs "Paid"), explain "Other", and consider "Buy" wording on the tile; decide whether expenses get a category (product call).
6. Listed, not counted: H6 (grievance officer), D-1, D-4, O-10, O-5, H13, the Odia digits (decision 12). H6 and D-4 are rated 3 by four personas and need closing before real users see the first run.

Files:
- `design/gate/panel/swafto/round7/` (9 verdicts, 2 anchors, BRIEF, ROUND-PLAN, lists/, x/, contrast.txt, sus.txt, panel-to-ceo.md);
- `design/gate/panel/swafto/INSTRUMENT.md`.
