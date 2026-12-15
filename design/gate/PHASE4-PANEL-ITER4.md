# Phase 4 design-acceptance gate, iteration 4: customer panel

> **SYNTHETIC PANEL, ROLE-PLAYED, NOT MEASURED WITH REAL USERS.**
> Nine persona agents predicted how they would react to the re-rendered prototype screens. Nobody used a phone.
> Every SUS score, success rate, first-tap count and severity in this file is a role-played estimate. Each is a
> hypothesis to test, not evidence, and none of them belongs in `BENCHMARKS.md`. The only measured figures are:
> - the contrast ratios from `design/contrast-v3.mjs`;
> - the screens-per-page ratios from `render-shots.mjs`;
> - facts I read directly from screenshots or from `prototype.html`.
>
> Each of these is cited where it is used.

- **Date:** 2026-11-21.
- **Panel lead:** customer-panel-lead.
- **Judged:** the design, not the built app. The evidence is `prototype.html`, rendered as 369 repo PNGs on a 360x800
  frame, plus the supplementary captures listed below.

**Inputs:**
- `design/gate/PHASE4-PANEL-ITER3.md`;
- `design/proposals/RENDERING-FIXES.md`, the iteration 4 section;
- `shots/SCREENS-PER-PAGE.md`;
- `design/PLAN.md` decisions 12 to 16;
- `design/proposals/shots/`.

## Method

**The panel.** The same 9 persona agents as iterations 0 to 3, with the same language and font scale each:

| Persona | Language | Scale |
|---|---|---|
| Kirana owner | od | 1.0 |
| Store manager | en | 1.0 |
| First-time user | od | 1.0 |
| Retiree | hi | 2.0 |
| Homemaker | hi | 1.0 |
| Low vision | en | 2.0 |
| Parlour retailer | en | 1.0 |
| CA (stretch) | en | 1.0 |
| Gig rider (stretch) | en | 1.0 |

**Journeys.** J1 to J11 are unchanged. J12 is new: "Find what you sold last Wednesday, and whether the cash matched"
(Past days, then Day detail).

**Screens.** Each persona opened 76 to 80 PNGs: 76 at scale 1.0 and 80 at scale 2.0. Iteration 3 used 52 to 56. Every
persona stated that it opened every file on its list.

**Supplementary captures.** The repo shots show only the top of a screen, so I made 234 extra captures from the same
`prototype.html`. I used the same viewport and frame, and reached every screen by clicking the prototype's own controls:
- `X01` to `X03`: the Review and Day closed details, and the Premium card, all scrolled;
- `X04`: the "Leave it unexplained" path;
- `X05`: J10, before and after the switch;
- `X06`: the refusal sheet and J11-09, scrolled;
- `X07`: J12, covering Reports, the basis sheet, Wed 18 and Fri 20;
- `X08`: the Expense entry, which was missing from iteration 3's lists.

These captures live in the session scratchpad (`it4/x/`), not the repo, and should move into `render-shots.mjs` (§8).

**Brief.** One shared brief with 8 lead-verified facts. Out of scope:
- the Odia digit question (decision 12);
- the D-1 sync stall and the D-4 restore, which are build defects.

**What each persona returned:**
- for each journey: success, first tap and a reason;
- up to 12 frictions, each with a Nielsen severity and a file;
- a status for G7, N3 and N4;
- ten raw SUS answers;
- whether it beats the baseline and iteration 3;
- its biggest dealbreaker.

I scored SUS myself from the raw answers with the same formula as every earlier round. Odd items score the answer minus
1, even items score 5 minus the answer, and the sum is multiplied by 2.5.

**Counting rules (unchanged).**
- A journey that was not judged, or only partly judged, counts as "with difficulty".
- A first tap counts as right only if the persona named the correct control.

**Lead errors, disclosed.**
1. **The X06 capture path did not match the repo's J11.** My script recorded only the refused ₹90 sale. The repo's J11
   also records two offline cash sales, ₹80 and ₹60. So X06b shows "Came in +₹1,140" where the repo sequence gives
   ₹1,280.
   - The repo sequence is internally consistent: +₹1,190 offline (J11-02), +₹1,280 with ₹90 queued (J11-05), +₹1,190
     once refused (J11-07), and ₹1,280 after "Record it on today", as verified in iteration 3.
   - Five personas built J11 friction on the ₹1,140 (parlour, gig, CA, retiree, low vision). For the CA and the
     retiree it was the dealbreaker.
   - I rejected those claims (§6). Their J11 "with difficulty" and SUS answers stand as given. I cannot remove the
     effect, so J11 and SUS are biased downward by an unquantified amount.
2. **Lists.**
   - The brief did not say that NAV-01 (Ledger) is re-seeded before opening, so it never shows Sunita Das. Six personas
     flagged that; all claims rejected.
   - The lists dropped J6-02 (supplier typed), and the gig rider then said there was no supplier picker.

## 1. Verdict on each gate criterion

| Gate criterion (PLAN.md Phase 4) | Result (synthetic) | Verdict |
|---|---|---|
| Mean SUS of 80 or more, all 9 | **57.5** (median 62.5, range 40 to 65) | **FAIL** |
| Same, 7 target personas | **56.1** (range 40 to 65) | **FAIL** |
| No design S1 or S2 (Nielsen 3 or 4) | N3 and N4 closed. **G7 still open.** Four new S2s, all lead-verified (§5): N5 to N8 | **FAIL** |
| WCAG AA palette | `contrast-v3.mjs` exits 0, 152 pairs, 0 unexpected. `TOKENS.md` agrees on 152 of 152 values (§7) | **PASS** |
| Panel says it beats the baseline (majority) | **9 of 9 yes; 7 of 7 targets yes.** Against iteration 3: 9 of 9 "unsure" | **PASS** (weak, §10) |

**Overall: FAIL.**

**Plateau rule (PLAN.md decision 15) is triggered.** Mean synthetic SUS by round:
- iteration 2: **69.4**, the best so far;
- iteration 3: 62.5;
- iteration 4: 57.5.

That is two consecutive rounds without an improvement of more than 2 points over the best. The rule says: stop
iterating blind, then run (a) cited research plus an audit of the gate method and (b) `/evolve`, before round 5.
Decision 16's agent upgrade is also due now that round 4 is complete.

**What worked.**
- Both issues that were built to be fixed are fixed, and I verified each on the screens (N3, N4).
- The new J12 works: 8 of 9 found Wed 18 Nov, "Over by ₹20.00", without difficulty.
- Review and Day closed now fit one screen at Hindi 2.0 (measured: 1.00 and 1.21).

**Why the score still fell.** Simplification moved detail behind "Details", and that exposed contradictions in the
money logic itself:
- the profit basis claims a purchases deduction that never happens;
- a correction moves a closed day's box;
- a recount the shop is invited to make cannot change the close;
- leaving a shortfall unexplained yields a higher profit than explaining it.

The panel rated these in its own words, not as copy problems. The two Hindi personas scored lowest (retiree 40,
homemaker 45).

## 2. Per-persona table (synthetic panel, role-played, not measured with real users)

Key: Y = done without difficulty, D = done with difficulty, N = not done. "1st" counts first taps right, out of 12.

| Persona | J1 | J2 | J3 | J4 | J5 | J6 | J7 | J8 | J9 | J10 | J11 | J12 | 1st | SUS it4 | it3 | it2 | base | Beats base / it3 | Biggest dealbreaker (file) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Kirana owner | D | Y | Y | Y | Y | D | Y | D | D | Y | D | Y | 12 | 65.0 | 65.0 | 72.5 | 32.5 | Yes / unsure | Weekly "Estimated profit" ₹10,130 on ₹10,700 sales; the basis claims purchases are deducted (X07a-reports-od-s1-part1, X07b-basis-sheet-od-s1-part1) |
| Store manager | D | Y | Y | Y | Y | D | Y | D | D | Y | Y | Y | 12 | 65.0 | 75.0 | 75.0 | 57.5 | Yes / unsure | A closed day moves: J9-05 says "next business day" and "current business day"; the box goes ₹5,900 to ₹6,050 (J9-06-today-after-reverse-en-s1) |
| First-time user | D | Y | Y | D | Y | D | Y | D | D | Y | D | Y | 12 | 62.5 | 45.0 | 70.0 | 27.5 | Yes / unsure | Book found: the primary "Get help to restore" leads nowhere shown (J1-07-book-found-od-s1) |
| Retiree | D | Y | Y | D | Y | Y | Y | D | D | Y | D | Y | 12 | **40.0** | 55.0 | 57.5 | 32.5 | Yes / unsure | J11 box "does not add up". **Rejected in part, §6** (my X06 artefact); the five sync phrasings stand |
| Homemaker | D | Y | Y | Y | Y | D | Y | D | D | Y | D | Y | 12 | 45.0 | 60.0 | 72.5 | 35.0 | Yes / unsure | Box ₹6,050 after a closed-day reversal while "closed" and "matched" (J9-06-today-after-reverse-hi-s1) |
| Low vision | D | Y | Y | D | Y | Y | Y | D | D | Y | D | D | 12 | 55.0 | 67.5 | 72.5 | 35.0 | Yes / unsure | "In the box now" cannot be trusted (J9-06). The sync half is **rejected, §6** |
| Parlour retailer | D | Y | Y | Y | Y | D | Y | D | D | Y | D | Y | 12 | 60.0 | 60.0 | 72.5 | 52.5 | Yes / unsure | "What you bought is taken off instead" beside Purchases ₹0.00 (X02-dayclosed-details-en-s1-part1/-part2) |
| *Stretch:* CA | D | Y | Y | D | Y | D | Y | D | D | Y | D | Y | 12 | 62.5 | 75.0 | 65.0 | 57.5 | Yes / unsure | "Sales vanish after re-record". **Rejected, §6** (my X06 artefact). Second: day closed with no count (NAV-10) |
| *Stretch:* gig rider | D | Y | Y | D | Y | D | Y | D | D | Y | D | Y | 12 | 62.5 | 60.0 | 67.5 | 57.5 | Yes / unsure | Profit headline ₹10,130 on ₹10,700 (X07a-reports-en-s1-part1) |

Raw SUS answers (items 1 to 10), so the scores can be re-derived:

| Persona | Answers | Persona | Answers |
|---|---|---|---|
| Kirana | 4,2,4,2,3,4,4,2,3,2 | Low vision | 3,3,3,2,3,4,4,3,3,2 |
| Manager | 4,2,4,2,3,4,4,2,3,2 | Parlour | 3,3,4,2,3,4,4,2,3,2 |
| First-time | 4,2,4,4,4,3,4,2,3,3 | CA | 3,2,4,2,3,4,4,2,3,2 |
| Retiree | 3,3,3,4,3,4,3,3,2,4 | Gig rider | 3,2,4,3,4,4,4,2,3,2 |
| Homemaker | 3,3,3,4,3,4,4,3,2,3 | | |

Item 6, "too much inconsistency", got 4 from 8 of 9 personas. In iteration 3 it got 4 from 4 of 9. That shift is the
clearest signal in the data: the panel is reacting to figures that contradict each other.

## 3. Means against the baseline and earlier iterations (synthetic)

| Figure | Baseline | It. 1 | It. 2 | It. 3 | **It. 4** |
|---|---|---|---|---|---|
| Mean SUS, all 9 | 43.1 | 60.0 | **69.4** | 62.5 | **57.5** |
| Mean SUS, 7 targets | 38.9 | 60.0 | 70.4 | 61.1 | **56.1** |
| Mean SUS, 2 stretch | 57.5 | 60.0 | 66.3 | 67.5 | **62.5** |
| Success ("yes" plus "with difficulty"), J1 to J11 | 92.9 % (92/99) | 100 % | 100 % | 100 % | **100 % (99/99)** |
| **Done without difficulty, J1 to J11** | 39.4 % (39/99) | 30.3 % (30/99) | 55.6 % (55/99) | 47.5 % (47/99) | **52.5 % (52/99)** |
| Done without difficulty, J1 to J12 | n/a | n/a | n/a | n/a | 55.6 % (60/108) |
| **First tap right, J1 to J11** | 77/99 | 68/99 | 96/99 | 96/99 | **99/99** (J12: 9/9) |

"Yes" answers by journey:

| Journey | J1 | J2 | J3 | J4 | J5 | J6 | J7 | J8 | J9 | J10 | J11 | J12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Iteration 2 | 5 | 9 | 9 | 2 | 9 | 6 | 8 | 0 | 3 | 2 | 2 | n/a |
| Iteration 3 | 0 | 9 | 9 | 0 | 9 | 0 | 9 | 0 | 2 | 9 | 0 | n/a |
| **Iteration 4** | **0** | 9 | 9 | **4** | 9 | 2 | 9 | **0** | **0** | 9 | 1 | **8** |

Reading:
- **J4 went from 0 to 4.** N3 is fixed. The 5 remaining D answers are about the typed-name detour and the missing way
  to tell two people with the same name apart, plus my Ledger re-seed artefact.
- **J1 stays at 0.** "Start a new book" is no longer first and the loss is stated (N4 fixed), but the primary "Get help
  to restore my book" goes to a destination that is not designed.
- **J8 and J9 stay at 0.**
  - J8: the recount rule, the reason missing from the Review face, and the unexplained-versus-explained profit.
  - J9: the closed-day correction moves the closed box and contradicts itself.
- **J11 at 1** is biased downward by my X06 artefact. If every J11 D that cited the ₹1,140 became Y, done without
  difficulty would rise to at most 58/99. That is an upper bound, not an estimate.
- **First taps are 99/99.** Navigation is no longer the problem. Meaning is.
- **Comparability.** The lists were longer (76 to 80 shots against 52 to 56), J12 was added, and one capture path was
  wrong. With no measured confidence interval, read the change from 62.5 to 57.5 as "did not improve", not as a
  precise regression. Even generous corrections would not reach 80.

## 4. Status of G7, N3 and N4 (lead-verified)

| # | Issue | Status | Evidence (screenshots I opened) | Panel view |
|---|---|---|---|---|
| **G7** | The profit figure overstates | **OPEN, still S2. Worse in one respect** | **Better:** Day closed, Day detail and Review details now show "Includes ₹700.00 sold on udhar; ₹400.00 is still to collect" and "The cost of the goods you sold is not known" (J8-19, X02-dayclosed-details-en-s1-part2, NAV-04-day-detail-en-s1). The face of Review and Day closed no longer shows a profit (J8-16, J8-18). **Worse:** the label went back to "Estimated profit" (J8-17, NAV-02). The basis says "What you bought is taken off instead", but Purchases is ₹0.00 on every day, because `calc()` hardcodes `purchases:0` and profit equals sales minus expenses plus adjustments (`prototype.html` lines 505 to 512). Fri 20 Nov records "Paid supplier · Mahesh Traders -₹600" and shows Purchases ₹0.00 beside that sentence (X07d-fri20-detail-en-s1-part1, -part3). On Reports, the face card reads Sales ₹10,700, Money out -₹1,420, Estimated profit ₹10,130. That does not add up on the card: ₹900 of supplier payments sit in Money out but not in profit (NAV-02-reports-week-en-s1; I summed the seed from lines 525 to 530) | 9 of 9 PARTLY. At severity 3: kirana, manager, parlour, gig, low vision, first-time, CA. It is the dealbreaker for kirana, parlour and gig |
| **N3** | The duplicate-name sheet invites a duplicate customer | **RESOLVED** | J4-04-new-customer-typed-en-s1 and -hi-s2: the filled primary is "Use Sunita Das", the secondary is an outlined "Add as a new person", and Close sits below. Residue: there is no phone number or village to tell two people apart, and no balance shown on the primary (severity 2) | 6 RESOLVED, 3 PARTLY (CA, kirana, first-time: the duplicate is still one tap away) |
| **N4** | Book found puts "Start a new book" first and hides the loss | **RESOLVED as defined. New residue, see N4b** | J1-07-book-found-en-s1 and -hi-s2: the primary is "Get help to restore my book". Above the secondary "Start a new book on this phone" it says "If you start a new book, your old entries and udhar will not show on this phone. They stay on the server." **N4b:** the screen also says "This version cannot bring it back onto this phone yet", and where "Get help" leads is not designed or shown. At 2.0 the secondary button is cut at the fold (J1-07-…-en-s2, scrolls 183 px) | 6 RESOLVED, 3 PARTLY. 9 of 9 raise "Get help" going nowhere. At 3: parlour, gig, low vision, first-time |

## 5. Open S2s after iteration 4 (lead-verified)

An S2 is a Nielsen 3 raised by several personas and confirmed by me on the screens or in `prototype.html`.

| # | Issue | Severity (range) | Raised by (at 3) | Evidence | Verified |
|---|---|---|---|---|---|
| **G7** | Profit basis states a purchases deduction that never happens. The Reports card does not add up | 3 (2 to 3) | 7 of 9 | §4 | Yes, in screens and code |
| **N5** | **A correction to a closed day moves that day's box, and the sheet contradicts itself.** J9-05 says "Reverse an entry here; enter the right figure in your next business day" and "Dated in your current business day". After it, J9-06 shows "Today is closed", "In the box now ₹6,050" (was ₹5,900) and "It matches · book changed since". This is iteration 3's severity-2 item 7, not done, and it now rates higher | 3 (2 to 3) | manager (dealbreaker), homemaker (dealbreaker), kirana, parlour, low vision, first-time, CA | J9-04, J9-05, J9-06 (en, hi, od) | Yes. Copy and figures seen |
| **N6** | **The reason list offers a recount that cannot change the close.** J8-13 lists "I may have miscounted: count again". Under decision 14, the close always uses the first count (`usedCount = counts[0]`, line 489; `miscount` only reopens the count, line 937). A recount of ₹5,900 that matches the book still closes "Short by ₹50.00" (J8-08, J8-16, J8-18), and nothing on J8-08 says the first count stands | 3 (2 to 3) | kirana, homemaker, low vision | J8-08, J8-13, J8-18 | Yes, in screens and code |
| **N7** | **Leaving a shortfall unexplained gives a higher profit than explaining it.** "Fake note received" gives an Estimated profit of ₹1,650 (X02-…-part2). "Leave it unexplained" gives ₹1,700 (X04e-dayclosed-unexplained-details-en-s1-part1), because the unexplained path adjusts nothing. Whether an unexplained cash loss should reduce profit is a product call under decision 2 | 3 (2 to 3) | kirana, CA (gig, first-time and retiree at 2) | X02, X04e | Yes |
| **N8** | **The chosen reason disappears from the face of Review and Day closed.** After "Fake note received ₹50", the face reads exactly as before: "Short by ₹50.00", with the reason only under Details (J8-16 against J8-12; J8-18). Past days then lists Fri 20 as "Short by ₹50.00" while its detail says "Left unexplained ₹0.00" (X07a part2, X07d part1). Details also shows two unlabelled -₹50.00 lines: "Adjustment: Fake note received" for cash and "Adjustment" for profit | 3 (2 to 3) | low vision, CA, parlour | J8-12, J8-16, J8-18, X02, X07d | Yes |
| **N4b** | "Get help to restore my book" is the primary action, but where it leads is not designed | 2 to 3 | parlour, gig, low vision, first-time | J1-07 | Yes. No help screen exists in the prototype |

Severity-2 items (not gate-blocking):
1. **Sync vocabulary.** Six labels ("Nothing sent yet", "On the server", "2 on this phone only", "1 not sent", "Sending 1
   now", "1 not accepted"). J11-05 shows "1 not sent" on the chip and "Sending 1 now" on the row (verified). Raised by
   retiree, gig, kirana and manager.
2. **The refused row shows only a time (12:51) on Sat 21 Nov**, while the sheet says it belongs to Fri 20 Nov. There is
   no "made on" date. The weekday is now right: "Fri 20 Nov" in en, od and hi (X06a), so iteration 3's weekday item is
   closed.
3. **"Shows as paid ahead"** on the supplier payment (J6-03). Raised by 8 of 9 (6 of 9 in iteration 3).
4. **Expense has no note or category** (X08a). Raised by manager, CA, homemaker, kirana, first-time and parlour. This
   is a product call.
5. **The day can close with no count** (NAV-10 "not counted today"; Past days "Not counted"). Closing is allowed:
   `closeIt` only asks for a reason when a count exists (line 983). The CA rated it 4; I downgrade it to 2, because the
   screen states it honestly. Whether a count is mandatory is a product call.
6. **J8-08 after a recount** still shows "You counted ₹5,850" in its top card. The recount appears in the second card
   only.
7. **At 2.0, Today breaks "Went out -" onto two lines**, leaving the minus sign stranded (J2-01-today-en-s2, verified).
   This was unverified in iteration 3.
8. **"5 of 8 steps"** counts read-only rows as steps done (J8-01).
9. **Draft hi and od jargon:** "अपेक्षित", "टाइप किए समायोजन", "पलटें", ଗୃହୀତ (H13).
10. **Details font at 2.0.** The Details rows at Hindi 2.0 render larger than the summary (X07c-wed18-detail-hi-s2-part1,
    seen).
11. **Undo verbs.** Undo, reverse, cancel and वापस लें / पलटें are still mixed (iteration 3 item 10).
12. **Book found says "(sample figures)"**, which makes the retiree doubt the book is real.

## 6. Persona claims rejected or corrected by the lead

| Claim | Persona | Ruling | Evidence |
|---|---|---|---|
| Box goes ₹1,190 to ₹1,140 after the ₹90 is re-recorded; ₹80 and ₹60 sales "vanish"; "drawer moves with the network" | parlour, gig, CA (dealbreaker, rated 4), retiree (dealbreaker), low vision | **Rejected: lead artefact.** My X06 path never recorded the ₹80 and ₹60 sales. The repo sequence is consistent | J11-02, J11-05, J11-07 (+₹1,190); `extra.mjs` X06 step |
| Box "drops ₹230" when the ₹90 is refused | homemaker | **Rejected: misread.** J11-07-hi reads +₹1,190 | J11-07-server-refused-hi-s1 |
| Ledger does not list Sunita Das after the udhar sale | gig, CA, retiree, first-time, homemaker, manager (noted) | **Rejected: re-seed artefact.** NAV-01 re-seeds J4 before opening Ledger. My brief omitted this | `render-shots.mjs`, NAV-01 step |
| No supplier picker shown | gig | **Rejected: list gap** (J6-02 dropped by me) | J6-02-pay-supplier-typed-en-s1 |
| Day closed with no count (rated 4) | CA | **Downgraded to 2** (§5 item 5) | NAV-10; `prototype.html` line 983 |
| "Count again" does not record the ₹5,900 | low vision (rated 3) | **Downgraded to 2.** J8-08 shows "Recount ₹5,900" in the second card | J8-08-count-again-result-en-s1 |
| ₹50 adjustment read as deducted twice | first-time, CA | **Upheld as copy (N8).** Profit takes it once (₹1,850 − ₹150 − ₹50 = ₹1,650). The two lines are cash and profit, unlabelled | X02 |

Upheld after checking:
- G7's false purchases sentence and the Reports card that does not add up;
- N5, N6, N7, N8 and N4b;
- the two sync labels;
- the stranded minus at 2.0;
- "paid ahead";
- the Fri 20 "Short by" against "Left unexplained ₹0.00".

## 7. WCAG AA palette

- **Script run, measured.** After sourcing the session `env.sh`, `node design/contrast-v3.mjs` exits 0 with "TOTAL
  pairs checked: 152; unexpected results: 0".
- **Agreement with `TOKENS.md`.** I parsed every T, N and X row of `TOKENS.md` and compared both modes with the script
  output (`scratchpad/it4/cmp4.mjs`). The result is 76 ids × 2 modes = 152 values, and every T and N value matches
  exactly. The 6 X values are printed in a different column format by the script ("below 4.5"), so I checked them by
  hand: 1.18, 1.07 and 1.00 in light mode, 1.13, 1.08 and 1.02 in dark mode. All agree.
- **Failing pairs.** None fails its floor. X1 to X3 fail as intended, because they document the D-2 pair.
- **Colours outside the token set in `prototype.html`.** The same four as iteration 3:
  - `#D9D2C6`, the page background outside the phone;
  - `#5A4300` on `#FFF3C4` with rim `#B08900`, the DRAFT badge.
- **Not measured.** Text over the sheet scrim, rendered pixels, and outdoor legibility.

## 8. Prioritised fixes for round 5

Round 5 starts after the plateau-rule step and decision 16.

1. **G7: stop asserting what the engine does not do.** This needs Saket's product call. Then:
   - Delete "What you bought is taken off instead", or add a "Stock bought" entry that feeds Purchases.
   - Make the Reports card add up on its face. Either show profit as "Sales − Expenses", with supplier payments shown
     apart, or count supplier payments as purchases.
   - Choose one label and keep it. "Estimated profit" came back this round, after "Sales minus expenses (estimate)" in
     iteration 3.
2. **N5: a closed day never moves.**
   - Post a reversal into the next open business day, never into the closed day.
   - Say one thing on the sheet.
   - If today is the closed day, show "Closed at ₹5,900 · after correction ₹6,050", not "It matches".
3. **N6: reconcile decision 14 with the reason list.**
   - Either remove "I may have miscounted: count again", or let a recount replace the first count with both kept and
     shown. The second option reopens decision 14 for the CTO.
   - At minimum, J8-08 must say "Your first count is used for the close".
4. **N7: unexplained shortfall and profit.** This is a product call under decision 2. The unexplained loss should reduce
   profit at least as much as an explained one, or the card must say why it does not.
5. **N8: the reason belongs on the face.**
   - Show "Short by ₹50.00 · Fake note received" on Review, Day closed and the Past days row.
   - Label the cash and profit adjustment lines.
6. **N4b:** design the "Get help" destination: who answers, by what channel, and what happens to the server book.
   Show the secondary button above the fold at 2.0.
7. **Severity-2 pass (§5):**
   - collapse sync into three states;
   - add a "made on Fri 20 Nov" line on refused rows;
   - replace "paid ahead";
   - J8-08 top card;
   - the stranded minus;
   - the step counter;
   - one undo verb;
   - the Details font at 2.0;
   - remove "(sample figures)".
8. **Evidence (lead and render):**
   - Move the X captures into `render-shots.mjs`, with J11 following the repo path exactly.
   - Seed the Ledger shot from the same state as J4.
   - Put re-seed facts for every NAV shot in the brief.
   - Keep the lists to about 55 shots so rounds stay comparable.

## 9. Idea and app read, for the CEO (synthetic)

- **Idea: pursue with fixes.** It was not re-scored as a question. Unprompted, three personas gave scores:
  - store manager: 4, "somewhat disappointed" without it;
  - CA: 3, "somewhat disappointed";
  - gig rider: 2, "not disappointed".

  None would pay (hypothetical). The job is the same as in every round: "know at close whether the drawer matches and
  who owes me".
- **App (design) verdict: not ready.**
  - Navigation is solved: 99/99 first taps right, and J12 found by 8 of 9.
  - The money logic contradicts itself on screen. That drove SUS down to 57.5 and item 6 ("inconsistency") to 4 for 8
    of 9 personas.
- **Champion segment:** the English 1.0 users who manage a counter (store manager 65, CA 62.5, gig rider 62.5) and the
  kirana owner (65).
- **"Not for" segment, as designed today:** the Hindi users. The retiree (2.0) scored 40 and the homemaker 45. Both
  stop at "which number is my cash".
- **Must-fix dealbreakers:** G7, N5, N6.
- **Riskiest assumption to validate with at least 5 real shopkeepers (not personas):** that a shopkeeper accepts a close
  that uses the first count when a later recount matches the book, and still trusts a profit figure that takes no stock
  cost off.

## 10. Limits

- Nine personas generated by language models, role-playing. They can be plausible and wrong; §6 rejects or downgrades
  claims from 8 of the 9.
- One of my capture paths was wrong (X06), and the brief left out a re-seed fact (NAV-01). Both pushed scores down by an
  amount I cannot measure.
- "Beats baseline" was judged from the brief's description of the old app, not by reopening its screens. Every persona
  said "unsure" against iteration 3. So that PASS is weak.
- The lists were longer than in iteration 3, and J12 is new, so the SUS change is not like-for-like.
- The screens are browser-prototype captures in a 360x800 frame, not the ₹7,000 handset. TalkBack, speed and touch were
  not judged.
- The Odia and Hindi copy is an unreviewed draft (H13), and nothing here marks it reviewed.
- Out of scope and not scored: the Odia digit question (decision 12), D-1 and D-4.
