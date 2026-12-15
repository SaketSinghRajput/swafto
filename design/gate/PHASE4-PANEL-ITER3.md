# Phase 4 design-acceptance gate, iteration 3: customer panel

> **SYNTHETIC PANEL, ROLE-PLAYED, NOT MEASURED WITH REAL USERS.**
> Nine persona agents predicted their reactions to the re-rendered prototype screens. Nobody used a phone. Every SUS
> score, success rate, first-tap count and severity here is a role-played estimate: a hypothesis to test, not
> evidence. None of it belongs in `BENCHMARKS.md`. The only measured figures are the contrast ratios from
> `design/contrast-v3.mjs`, the weekday of a calendar date (`date -d 2026-11-20 +%A` gives Friday), and facts I read
> directly from screenshots. Each is cited.

Date 2026-11-21. Panel lead: customer-panel-lead. Judged: the design (prototype, 327 PNGs on a 360x800 frame, plus the
supplementary captures listed below), not the built app.

Inputs:
- `design/gate/PHASE4-PANEL-ITER2.md`;
- `design/proposals/RENDERING-FIXES.md`, iteration 3 section (changes A to I);
- `design/PLAN.md` decision 13, `design/FLOW.md`, `design/TOKENS.md`;
- `design/proposals/shots/` and `shots/INDEX.md`.

**Method.**
- **Panel.** The same 9 persona agents as iterations 0 to 2, with the same language and font scale each.
- **Screens.** Each persona opened 52 to 56 screenshots in its own language and scale. At 2.0 it used the `-s2` shot
  where one exists and the `-s1` shot otherwise.
- **Supplementary captures (new this round).** The repo shots capture only the top of each screen. Day closed scrolls
  656 px at 1.0 and 2009 px at 2.0, so the Premium preview and the "Leave it unexplained" path were in no repo PNG. I
  rendered them from the same `prototype.html` by clicking its own controls, using the same viewport and frame as
  `render-shots.mjs`:
  - `X1`/`X2`: Review and Day closed on the reason path, scrolled;
  - `X3`/`X4`: Review and Day closed on the "Leave it unexplained" path;
  - `X5` to `X7`: J10, the language page, the page after switching, and Today after switching;
  - `X8`: J11-09, scrolled.

  Script: `scratchpad/it3/extra.mjs` and `j11.mjs` (session scratchpad, not the repo). These captures should move
  into `render-shots.mjs` (§8).
- **Brief.** One brief with 11 lead-verified facts. The Odia digit question (decision 12), D-1 and D-4 were declared
  out of scope.
- **What each persona returned:**
  - success and first tap for each of J1 to J11;
  - frictions with a Nielsen rating and a screenshot;
  - its view on N1, N2 and G7, and on the eight checks;
  - ten raw SUS answers;
  - whether the new flow beats the baseline and iteration 2;
  - its biggest design dealbreaker.
- **SUS scoring.** Standard: odd items score the answer minus 1, even items score 5 minus the answer, and the sum is
  multiplied by 2.5. Same script as earlier rounds.

**Counting rules, unchanged:**
- A journey not judged, or only partly judged, counts as "with difficulty", never "yes".
- A first tap counts as right only if the persona named the correct target. For J10 that is the Settings path.

**My list error, disclosed.** The shot lists left out the Expense entry screen. Three personas who otherwise said "yes"
to J6 flagged the expense half as not judged (manager, homemaker, CA). By the rule above they count as "with
difficulty". Without this gap, "done without difficulty" would be 50/99 rather than 47/99.

## 1. Verdict on each gate criterion

| Gate criterion (PLAN.md Phase 4) | Result (synthetic) | Verdict |
|---|---|---|
| Mean SUS of 80 or more, all 9 | **62.5** (median 60, range 45 to 75) | **FAIL** |
| Same, 7 target personas | **61.1** (range 45 to 75) | **FAIL** |
| No design S1 or S2 (Nielsen 3 or 4) | 2 of 3 old S2s closed (N1, N2). **3 open:** G7 (still PARTLY), N3 and N4 (new) | **FAIL** |
| WCAG AA palette | `TOKENS.md` and `contrast-v3.mjs` agree on 152 of 152 values; no pair fails its floor (§7) | **PASS** |
| Panel says the new flow beats the baseline (majority) | **9 of 9 yes; 7 of 7 targets yes**. 9 of 9 also say it beats iteration 2. | **PASS** (caveat §6) |

**Overall: FAIL.**

The two S2s this iteration was built to close are closed, and I verified both on the screens:
- **N1.** The shortfall now survives into the close, with the reason or "Left unexplained".
- **N2.** A refused entry now names its day, states its money effect, and records it once.

The panel's predicted ease nevertheless fell from **69.4 to 62.5**. The main reasons:
- The close is longer: two counts, a reason, then an amount.
- Three newly visible screens each carry a serious problem: the duplicate-name sheet, Book found, and the Premium
  preview.
- The renamed profit line still reads as profit to 6 of 9 personas.

## 2. Per-persona table (synthetic panel, role-played, not measured with real users)

Key: Y = yes, D = with difficulty, N = no. "1st" is first taps right, out of 11. D* = counted D because the expense
half of J6 was not in that persona's list (my error, see Method).

| Persona (role-played) | Lang · scale | J1 | J2 | J3 | J4 | J5 | J6 | J7 | J8 | J9 | J10 | J11 | 1st | SUS it3 | it2 | base | Beats base / it2 | Biggest remaining design dealbreaker |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Kirana owner, 45 | od · 1.0 | D | Y | Y | D | Y | D | Y | D | D | Y | D | 10 | 65.0 | 72.5 | 32.5 | Yes / Yes | No "not received" choice for a UPI sale (J8-10-upi-confirm-od-s1) |
| Store manager, 29 | en · 1.0 | D | Y | Y | D | Y | D* | Y | D | D | Y | D | 10 | 75.0 | 75.0 | 57.5 | Yes / Yes | Two ₹90 rows after "Record it on today" (J11-09-recorded-on-today-en-s1) |
| First-time user, 38 | od · 1.0 | D | Y | Y | D | Y | D | Y | D | D | Y | D | 11 | **45.0** | 70.0 | 27.5 | Yes / Yes | Card "counts the refused ₹90" (J11-07-server-refused-od-s1). **Rejected, §6** |
| Retiree, 66 | hi · **2.0** | D | Y | Y | D | Y | D | Y | D | D | Y | D | 11 | 55.0 | 57.5 | 32.5 | Yes / Yes | "बिक्री घटा खर्च (अनुमान)" counts ₹700 udhar and no stock cost (J8-12-review-hi-s2) |
| Homemaker, 34 | hi · 1.0 | D | Y | Y | D | Y | D* | Y | D | D | Y | D | 10 | 60.0 | 72.5 | 35.0 | Yes / Yes | Duplicate-name sheet saves a second customer (J4-04-new-customer-typed-hi-s1) |
| Low vision, 41 | en · **2.0** | D | Y | Y | D | Y | D | Y | D | Y | Y | D | 11 | 67.5 | 72.5 | 35.0 | Yes / Yes | Profit estimate still overstates (J8-17-review-basis-sheet-en-s1) |
| Parlour retailer, 31 | en · 1.0 | D | Y | Y | D | Y | D | Y | D | D | Y | D | 11 | 60.0 | 72.5 | 52.5 | Yes / Yes | "1,700 vs 1,650 for one day" (J8-18). **Rejected, §6**; the udhar and stock-cost half stands |
| *Stretch:* CA | en · 1.0 | D | Y | Y | D | Y | D* | Y | D | D | Y | D | 11 | 75.0 | 65.0 | 57.5 | Yes / Yes | Reports headline "Sales minus expenses (estimate)" counts udhar, no stock cost (NAV-02-reports-week-en-s1) |
| *Stretch:* gig rider | en · 1.0 | D | Y | Y | D | Y | D | Y | D | Y | Y | D | 11 | 60.0 | 67.5 | 57.5 | Yes / Yes | Duplicate-name sheet's only big button makes a duplicate (J4-04-new-customer-typed-en-s1) |

Raw SUS answers (items 1 to 10), so the scores can be re-derived:

| Persona | Answers |
|---|---|
| Kirana owner | 4,2,4,2,4,4,4,3,3,2 |
| Store manager | 4,2,4,1,4,3,4,2,4,2 |
| First-time user | 3,2,3,3,3,4,3,3,2,4 |
| Retiree | 3,2,4,3,3,3,4,4,3,3 |
| Homemaker | 4,3,4,3,4,3,4,3,3,3 |
| Low vision | 4,2,4,2,4,4,4,2,3,2 |
| Parlour retailer | 3,2,4,2,3,4,4,3,3,2 |
| CA | 4,2,4,1,4,2,4,2,3,2 |
| Gig rider | 3,3,4,2,3,4,4,3,4,2 |

First taps counted wrong:
- **Kirana, J3.** The persona said "UPI tab" before the Sale tile. Same rule as iteration 2.
- **Manager, J10.** The persona went straight to the Odia row on NAV-05 and named no Settings path.
- **Homemaker, J10.** The persona said the Settings route was not in its set.

## 3. Means against the baseline and earlier iterations (synthetic)

| Figure | Baseline | Iteration 1 | Iteration 2 | **Iteration 3** |
|---|---|---|---|---|
| Mean SUS, all 9 | 43.1 | 60.0 | 69.4 | **62.5** |
| Mean SUS, 7 targets | 38.9 | 60.0 | 70.4 | **61.1** |
| Mean SUS, 2 stretch | 57.5 | 60.0 | 66.3 | **67.5** |
| Success, "yes" plus "with difficulty" | 92.9 % (92/99) | 100 % | 100 % | **100 % (99/99)** |
| **Done without difficulty ("yes" only)** | 39.4 % (39/99) | 30.3 % (30/99) | 55.6 % (55/99) | **47.5 % (47/99)**; 50.5 % (50/99) without my list gap |
| Predicted failures ("no") | 7 | 0 | 0 | **0** |
| **First tap right** | 77/99 | 68/99 | 96/99 | **96/99** |

"Yes" answers by journey:

| Journey | J1 | J2 | J3 | J4 | J5 | J6 | J7 | J8 | J9 | J10 | J11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Iteration 2 | 5 | 9 | 9 | 2 | 9 | 6 | 8 | 0 | 3 | 2 | 2 |
| **Iteration 3** | **0** | 9 | 9 | **0** | 9 | **0** | 9 | 0 | 2 | **9** | **0** |

Reading:
- **J10 went from 2 to 9.** The post-switch screens now exist (X6, X7). Last round's low J10 was a gap in the evidence,
  as predicted.
- **J1 went from 5 to 0.** This is the new Book found screen (N4).
- **J4 went from 2 to 0.** This is the duplicate-name sheet (N3). It is new in iteration 3, so the brief's "new
  customer" walk now passes through it.
- **J6 went from 6 to 0.**
  - 3 of the drops are my list error.
  - 6 personas found "Shows as an advance" unclear.
- **J11 went from 2 to 0.** The refusal is now understood. What remains is minor: the date, the leftover row, and four
  status wordings.
- **J8 is still 0 "yes"**, but every persona now completes it and agrees the shortfall survives. The friction is the
  length of the close and the reason list.
- **Large text.** The retiree (Hindi, 2.0) went from 57.5 to 55.0. The first-time user (Odia, 1.0) went from 70.0 to
  45.0 and is now the lowest. One severity-3 claim from that persona was wrong (§6), but its answers stand as given.
- **Comparability.** This round's lists are longer (52 to 56 shots, against 43) and include scrolled parts. More
  surface tends to mean more friction found. The drop from 69.4 is a role-played estimate with no measured confidence
  interval, so read it as "did not improve", not as a precise regression.

## 4. Status of the three iteration-2 S2s, and the requested checks (lead-verified)

| # | Issue | Status | Evidence (screenshots I opened) | Panel view |
|---|---|---|---|---|
| **N1** | A counted shortage is lost at the close | **RESOLVED** | J8-08-count-again-result-en-s1: "Short by ₹50.00" with Earlier count and Used for the close. J8-13-reason-screen-en-s1: fixed list, no free text. J8-14: amount typed, nothing prefilled. J8-16 and J8-18-day-closed-en-s1: "Cash check at close" with Counted, Book, Short by, Earlier count, "Adjustment: Fake note received -₹50", "Left unexplained ₹0.00". X4-dayclosed-unexplained-en-s1-part1: "Left unexplained: Short by ₹50.00", with profit unchanged at ₹1,700. Hindi 2.0: J8-13-reason-screen-hi-s2, J8-18-day-closed-hi-s2. | 9 of 9 RESOLVED |
| **N2** | A refused entry does not say what happens to its money | **RESOLVED (severity-2 residue)** | J11-08-sync-sheet-refused-en-s1 says: "Thu 20 Nov is already closed. It is NOT in your book, so the figure in the box does not include it", with one action, "Record it on today". The box excludes the refused sale: Came in +₹1,190 on J11-07 (en and od), +₹1,280 after recording on J11-09. X8-recorded-on-today-en-s1-part1: the original row is labelled **"not accepted · recorded again today"**. Hindi 2.0: the action is now above the fold (J11-08-sync-sheet-refused-hi-s2). | 2 RESOLVED, 7 PARTLY. I overrule PARTLY: their main residue, "looks typed twice", is answered by the label in X8. That label sits below the fold on J11-09, so it stays a severity-2 fix. |
| **G7** | The profit label overstates | **PARTLY, still S2** | J8-12-review-en-s1 and J8-18 show "Sales minus expenses (estimate)" with an Expenses line, and an Adjustment line when one exists, so the card adds up. The basis line says "Sales (including udhar)…". Still missing: nothing on the face says stock cost is not deducted, and udhar is not split out. The basis also says "plus any typed adjustments" beside -₹50 (J8-16), and Review names no day. | 6 of 9 rate it 3 (retiree, homemaker, low vision, parlour, CA, first-time) |

The eight requested checks (lead-verified; the panel view is in brackets):

| Check | Finding |
|---|---|
| a. Shortfall into Review and Day closed, with the reason or "Leave it unexplained" | **Works** on both paths (above). The reason list has 2 types plus "Leave it unexplained". 8 personas miss a "counting mistake" option (severity 2). "These reasons lower the cash you should have" is draft copy that reads garbled in hi and od (H13). |
| b. Refused entry: money effect and "Record it on today" | **Works** (above). Residue: the day is wrong, "Thu 20 Nov" (20 Nov 2026 is a Friday, measured with `date`); raised by 4. The recorded row has no "from 20 Nov" link. No line says "you do not need to type it again". |
| c. Renamed profit line | Literally accurate, still read as profit: G7. |
| d. Today hero hidden by default, with Show | **Works** (J2-01-today-hi-s2, J2-02, J8-03). 8 of 9 positive. Residue: after Show, the label becomes "In the box now" and drops "(by your book)", which presents a book figure as cash in hand (J2-02-today-box-shown-en-s1). Came in and Went out stay visible. |
| e. Recount labels | **Clear** to 9 of 9 ("Earlier count / Used for the close"). 3 asked why a later, lower count silently wins, and why "Earlier count ₹5,900" sits beside "Book ₹5,900". |
| f. UPI observation | Understood as "what you confirmed, not your bank". But "UPI you confirmed today: ₹0.00" before confirming alarms 5 personas. There is no "not received" choice (J8-10; kirana at 3). Continue shows "₹400.00 not confirmed", which I verified. |
| g. Premium preview | Sits before the app-lock offer on Day closed (X2-dayclosed-reason-en-s1-part2 and -part3) and matches the Plan page's ₹99 / ₹799 wording (NAV-06-plan-en-s1). **Contradictory copy:** it is tagged "(sample figure)" yet says "derived from your own closed days". "Top seller: Rice 5 kg" needs item data, and the free tier does not record items per sale (NAV-06 lists "Items per sale" under Premium). 7 personas flagged it, the homemaker at 3. At 2.0 its text does not follow the 2.0 scale (X2-dayclosed-reason-hi-s2-part5). Placement inside the closing record annoyed 6. |
| h. Book found screen | Honest about restore (J1-07-book-found-en-s1). New S2, **N4**, below. |
| Hindi at 2.0 | Readable. The reason screen, Day closed and the refusal sheet all render, and the action is now in view (J8-13-reason-screen-hi-s2, J8-18-day-closed-hi-s2, J11-08-sync-sheet-refused-hi-s2). But Day closed runs to five screens of scrolling (X2-…-hi-s2-part1 to -part5). The retiree scored 55.0 and remains weakest among the 2.0 users. |

## 5. New S2s found in iteration 3 (lead-verified)

| # | Issue | Sev (range) | Raised | Screenshot | Verified |
|---|---|---|---|---|---|
| **N3** | **The duplicate-name sheet invites a duplicate customer.** It says "Sunita Das is already in your list. Choose that person, or save a new one with the same name", but there is no button to choose her. The only primary action is "Save as a new person"; the other is Close. A second Sunita Das splits one customer's udhar across two ledgers. | 3 (2 to 3) | 8 of 9; at 3: gig, CA, low vision, homemaker, retiree | J4-04-new-customer-typed-en-s1, -hi-s1 | Seen: two controls only, the green "Save as a new person" and "Close". |
| **N4** | **Book found puts "Start a new book" first, and does not say what the phone will lack.** The screen is honest that restore is unavailable (D-4, out of scope). But the primary action is "Start a new book on this phone", and the screen does not say that this phone will then show none of the 14 entries or any customer's udhar balance. "Get help" is third. | 3 (2 to 3) | 9 of 9; at 3: gig, low vision, homemaker, kirana, parlour | J1-07-book-found-en-s1, -en-s2, -hi-s1 | Seen: the order is Start a new book (primary), Bring my book back (disabled), Get help. The only reassurance is "The old book stays on the server. Nothing is deleted." Nothing on the screen says what this phone will show. |

Severity-2 items (not gate-blocking; fix in the same pass):

1. **Reason list.**
   - There is no "counting mistake" option (8 personas). Adding one is a product call under decision 2, because it
     would have to move expected cash.
   - "Leave it unexplained" carries the same chevron as a reason.
   - "Expected cash" and "typed adjustment" are jargon.
2. **Wrong weekday:** "Thu 20 Nov" should be Friday (J11-08, all languages).
3. **J11-09:**
   - The "not accepted · recorded again today" label sits below the fold.
   - The new row says nothing linking it to 20 Nov.
   - The sheet does not say "nothing to retype".
4. **After Show,** "In the box now" should keep "(by your book)" (J2-02).
5. **UPI.**
   - Show "not confirmed yet" instead of ₹0.00 before confirming.
   - Consider a "Not received" choice (J8-08, J8-10).
6. **Premium preview.**
   - Resolve the contradiction between "sample" and "from your closed days", and do not show an item-level figure the
     free tier cannot derive.
   - Let it follow the 2.0 text scale.
   - Consider moving it off the closing record.
7. **J9-04, closed-day correction copy.** "Enter the right figure in your next business day" sits in the same sheet as
   "Dated in your current business day" (manager at 3, kirana at 2). Say one thing.
8. **Footer after save** still reads "Choose a person first" or "Choose Cash or UPI" under a successful save (J4-06,
   J2-05). This is iteration 2's item 4, not done.
9. **Saved lines.** The cash sale and Collect saved lines omit "in the drawer", while UPI and udhar state the drawer
   effect.
10. **One undo verb.** Cancel, reverse and post a correction are three words for one act.
11. **"Shows as an advance"** on the supplier payment is unclear to 6 personas (J6-03).
12. **Correction list.** The closed-day correction list on J9-04 shows no cash sales in its visible part. "Udhar sale
    ₹700.00" carries no sign while the other rows do.
13. **Consent and privacy notice.** The consent screen has no notice link or grievance contact (J1-02). This is
    iteration 2's item 9, still with the privacy owner. It is not a design-gate item, and I make no legal finding.

## 6. Persona claims rejected or corrected by the lead

| Claim | Persona | Ruling | Evidence |
|---|---|---|---|
| "The card behind the refusal still shows Came in +₹1,280, which includes the refused ₹90" (the persona's dealbreaker, rated 3) | first-time | **Rejected.** The card reads +₹1,190 while the entry is refused, and +₹1,280 only after "Record it on today". | J11-07-server-refused-od-s1, J11-09 |
| "Day closed shows ₹1,700 with no Adjustment row; two profit figures for one day" (rated 3) | parlour; retiree flagged it, not scored | **Rejected.** J8-18 shows Adjustment -₹50 and ₹1,650. NAV-02 shows ₹1,700 because the Reports journey is re-seeded with a matching count (brief fact 2). | J8-18-day-closed-en-s1, X2-…-part2 |
| "Today is closed beside Sending 1 now; the tiles are locked yet an entry is queued" (as a J11 problem) | manager, first-time | **Rejected as J11.** J11-02 shows "2 on this phone only" and live tiles. The locked state is J9-06, a different journey, where a reversal is being sent. That is allowed. | J11-02-offline-waiting-en-s1, J9-06 |
| "Last check 'It matches' on a day closed ₹50 short" | retiree | **Rejected.** J9 closes through a matching count. This is the re-seed artefact. | J9-06 |
| "Two ₹90 rows; the refused one's tag is cut off; looks typed twice" (rated 3) | manager | **Downgraded to 2.** The tag exists, "not accepted · recorded again today", but it sits below the fold. | X8-recorded-on-today-en-s1-part1 |
| "After Show the figure is labelled 'In the box now', dropping '(by your book)'" (rated 3) | CA | **Upheld at 2.** The label is seen. The figure appears only on request, and the blind default holds. | J2-02-today-box-shown-en-s1 |
| "'Went out -' and '₹150.00' split across lines at 2.0" | low vision | **Unverified.** I did not open J2-01-today-en-s2. Not counted. | n/a |

Upheld after checking:
- N3 and N4;
- G7's missing stock-cost line;
- the wrong weekday;
- the save footers;
- the Premium contradiction;
- J9-04's two "business day" sentences;
- the UPI ₹0.00 line.

## 7. WCAG AA palette

- **Agreement, measured.** I ran `node design/contrast-v3.mjs` after sourcing the session `env.sh`. It exits 0:
  "TOTAL pairs checked: 152; unexpected results: 0". I parsed every T, N and X row of `TOKENS.md` and compared both
  modes with the script output: **76 ids × 2 modes = 152 values, 0 mismatches**. The comparison script is
  `scratchpad/it3/cmp3.mjs`.
- **Failing pairs.** None fails its floor. X1 to X3 fail as intended, because they document the D-2 pair.
- **New iteration-3 surfaces.** These use token pairs that are measured and pass:
  - the refusal tint, T27 ink on tintRed, 13.35;
  - the refusal chip text, T44 negative on tintRed, 7.18;
  - the Premium card, T29 ink on tintIndigo, 13.17; T41, 6.64; T43 info on tintIndigo, 6.70.
- **Colours outside the token set in `prototype.html`.** The same four as iteration 2:
  - `#D9D2C6`, the page background outside the phone;
  - `#5A4300` on `#FFF3C4` with rim `#B08900`, the DRAFT badge.
- **Not measured.** Text over the sheet scrim, rendered pixels, and outdoor legibility.

## 8. Design fixes for iteration 4, in priority order

1. **G7: defend the number or stop calling it a result.**
   - On the face of Review, Day closed and Reports, split Sales into "Cash and UPI sales" and "Udhar sales (not yet
     collected)".
   - Add one line: "Cost of the stock you sold is not taken off."
   - Change "plus any typed adjustments" to "adjustments taken off".
   - Name the day on Review.
   - Whether to keep a single headline at all is Saket's product call. With this label it fails 6 of 9.
2. **N3, duplicate name.**
   - Primary: "Use Sunita Das (owes ₹X)".
   - Secondary: "Save as a different person". Ask for a phone number or note to tell the two apart.
3. **N4, Book found.**
   - State the consequence before the choice: "This phone will start empty. Your 14 entries and what customers owe
     will not show here."
   - Make "Get help" the primary action and "Start a new book" secondary.
   - The restore itself is still D-4.
4. **Severity-2 pass** (§5), in this order:
   - the weekday;
   - the J11-09 label above the fold, with "from 20 Nov";
   - "(by your book)" after Show;
   - UPI "not confirmed yet";
   - the reason-list wording (and the miscount question, for decision 2);
   - the Premium copy and its 2.0 scale;
   - the J9-04 copy;
   - the save footers;
   - one undo verb;
   - the drawer effect on cash saved lines.
5. **Large text.** At 2.0, Day closed is five screens long. Put the cash check and the result first, collapse
   everything else under a "Details" row, and move Premium and app-lock off this screen.
6. **Evidence, not design.**
   - Add to `render-shots.mjs`: scrolled captures of long screens, the "Leave it unexplained" path, J10 after the
     switch, and J11-09 scrolled.
   - Include the Expense entry screen in the panel lists (my omission this round).
   - Still not done: one continuous seeded day across J7 and J8.

## 9. Idea and app read, for the CEO (synthetic)

- **Idea.** Not re-asked as a scored question. Unprompted, the kirana owner gave an idea score of 3, "somewhat
  disappointed" without it, and no willingness to pay (hypothetical). The baseline read stands: pursue with fixes.
- **App (design) verdict: not ready.**
  - The reconciliation story the product exists for now holds. The shortfall survives to the closed day with a reason
    from the fixed list, and a refused entry is excluded and recorded once.
  - But ease fell: SUS went from 69.4 to 62.5, and work done without difficulty from 55.6 % to 47.5 %. First taps held
    at 96/99.
  - Three S2s are open: G7, and the new N3 and N4.
- **Champions.** The store manager and the CA (75.0 each), then the low-vision user (67.5).
- **"Not for" segment, as designed today.**
  - The first-time Odia user scored 45.0, mainly on jargon (ସମନ୍ୱୟ, ଓଲଟାନ୍ତୁ, ଅଗ୍ରୀମ) and on status wordings.
  - The Hindi 2.0 retiree scored 55.0, mainly on the length of the close and the profit line.
- **Must-fix dealbreakers:**
  1. The profit line counts unpaid udhar and no stock cost (G7).
  2. The duplicate-name sheet splits a customer's udhar (N3).
  3. Book found hides what the new book loses (N4).
- **Riskiest assumption to validate with at least 5 real shopkeepers (not personas).** That they read "Sales minus
  expenses (estimate)" as *not* their profit, and still record a reason (or "unexplained") for a cash shortfall rather
  than closing past it.

## 10. Limits

- Nine role-played personas generated by language models. They can be plausible and wrong; §6 lists five claims I
  rejected or downgraded.
- Every "beats baseline" answer came from the brief and the persona's memory, not from reopened baseline screens. So
  that criterion's PASS is weak.
- The lists were longer than in iteration 2 and included supplementary captures, so the SUS change is not
  like-for-like.
- The screens are browser-prototype captures in a 360x800 frame, not the ₹7,000 handset. TalkBack, speed and touch
  were not judged.
- The supplementary X captures live in the session scratchpad, not the repo.
- The Odia and Hindi copy is an unreviewed draft (H13). Nothing here marks it reviewed.
- The Odia digit question (decision 12), D-1 and D-4 were out of scope and were not scored.
