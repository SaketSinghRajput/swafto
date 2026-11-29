# Phase 4 design-acceptance gate, iteration 2: customer panel

> **SYNTHETIC PANEL, ROLE-PLAYED, NOT MEASURED WITH REAL USERS.**
> Nine persona agents predicted their reactions to the re-rendered prototype screens in `design/proposals/shots/`.
> Nobody used a phone. Every SUS score, success rate, first-tap count and severity here is a role-played estimate: a
> hypothesis to test, not evidence. None of it belongs in `BENCHMARKS.md`. The only measured figures are the contrast
> ratios from `design/contrast-v3.mjs`, the tile-position assertions in `shots/TILES-IN-VIEW.md` (written by
> `render-shots.mjs`), and facts I read directly from screenshots or `prototype.html`. Each is cited.

Date 2026-11-21. Panel lead: customer-panel-lead. Judged: the design (prototype, 288 PNGs on a 360x800 frame), not the
built app.

Inputs:
- `design/gate/PHASE4-PANEL-ITER1.md` and `design/audit/PANEL-BASELINE.md`;
- `design/proposals/RENDERING-FIXES.md` (iteration 2 changes);
- `design/FLOW.md`, `design/TOKENS.md`, `design/PLAN.md` decisions 11 and 12;
- `shots/INDEX.md` and `shots/TILES-IN-VIEW.md`.

**Method.**
- **Panel.** The same 9 persona agents as iterations 0 and 1, each with the same language and font scale.
- **Screens.** Each persona opened 43 screenshots in its own language and scale. At 2.0, the `-s2` shot was used
  where one exists and the `-s1` shot otherwise.
- **Brief.** Every persona got the same brief, which included 8 facts I had checked against the screens.
- **Scope.** The Odia-digit question (decision 12) and the build defects D-1 and D-4 were declared out of scope.
- **What each persona returned:**
  - success and first tap for each of J1 to J11;
  - frictions with a Nielsen rating and a screenshot;
  - ten raw SUS answers;
  - whether the new flow beats the baseline and iteration 1;
  - its biggest design dealbreaker.
- **SUS scoring.** Standard: odd items score the answer minus 1, even items score 5 minus the answer, and the total is
  multiplied by 2.5. This is the same script and the same conventions as iterations 0 and 1.
- **Checking.** I checked every severity-3 claim against a screenshot myself. §6 lists the claims I rejected.

**Counting rules, unchanged from earlier rounds:**
- J9 is scored on the open-day fix; closed-day problems count as friction.
- No post-switch screen exists for J10, so the J10 answers personas gave as "not judged" or "unverified" are counted as
  "with difficulty", never as "yes". A first tap is counted right only if the persona named the Settings path.

## 1. Verdict on each gate criterion

| Gate criterion (PLAN.md Phase 4) | Result (synthetic) | Verdict |
|---|---|---|
| Predicted mean SUS of 80 or more, all 9 | **69.4** (median 72.5, range 57.5 to 75.0) | **FAIL** |
| Same, 7 target personas | **70.4** (range 57.5 to 75.0) | **FAIL** |
| No design S1 or S2 (Nielsen 3 or 4) | **3 open**: G7 (PARTLY), N1, N2 (§4, §5) | **FAIL** |
| WCAG AA palette | `TOKENS.md` and `contrast-v3.mjs` agree on 152 of 152 values; no pair fails its floor (§7) | **PASS** |
| Panel says the new flow beats the baseline (majority) | **9 of 9 yes; 7 of 7 targets yes**; also 9 of 9 say it beats iteration 1 | **PASS** |

**Overall: FAIL. Iterate the design once more** (§8).

Iteration 2 fixed what it set out to fix:
- 8 of the 10 iteration-1 S2s are resolved, and the speed regression is reversed.

What still holds it back is the close of the day, the screen the product exists for:
- **N1:** a counted shortage disappears between the count and the closed day.
- **N2:** a refused entry leaves the shopkeeper unsure whether its money is in the box.
- **G7:** the "Estimated profit" label still overstates.

## 2. Per-persona table (synthetic panel, role-played, not measured with real users)

Key: Y = yes, D = with difficulty, N = no. "1st" is first taps right, out of 11.

| Persona (role-played) | Lang · scale | J1 | J2 | J3 | J4 | J5 | J6 | J7 | J8 | J9 | J10 | J11 | 1st | SUS it2 | SUS it1 | SUS base | Beats base / it1 | Biggest remaining design dealbreaker |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Kirana owner, 45 | od · 1.0 | Y | Y | Y | Y | Y | Y | Y | D | D | D | Y | 11 | 72.5 | 67.5 | 32.5 | Yes / Yes | None at S2. Closest: the closed-day sheet says "cannot be changed" directly above a Reverse button (J9-04-locked-sheet-od-s1) |
| Store manager, 29 | en · 1.0 | Y | Y | Y | D | Y | Y | Y | D | Y | D | D | 11 | 75.0 | 60.0 | 57.5 | Yes / Yes | "Estimated profit" counts unpaid udhar and no stock cost (J8-12-review-en-s1) |
| First-time user, 38 | od · 1.0 | D | Y | Y | Y | Y | Y | Y | D | D | Y | Y | 9 | 70.0 | 65.0 | 27.5 | Yes / Yes | The ₹50 shortage is not shown or explained at the close (J8-12-review-od-s1 after J8-06) |
| Retiree, 66 | hi · **2.0** | D | Y | Y | D | Y | D | Y | D | D | D | D | 11 | 57.5 | 45.0 | 32.5 | Yes / Yes | The ₹50 count gap goes nowhere (J8-06-count-result-after-save-hi-s2, J8-12-review-hi-s2) |
| Homemaker, 34 | hi · 1.0 | Y | Y | Y | D | Y | D | Y | D | Y | Y | D | 11 | 72.5 | 60.0 | 35.0 | Yes / Yes | A refused sale is still counted on the phone, and the fix invites a second entry (J11-08-sync-sheet-refused-hi-s1) |
| Low vision, 41 | en · **2.0** | D | Y | Y | D | Y | D | Y | D | D | D | D | 11 | 72.5 | 47.5 | 35.0 | Yes / Yes | Refusal does not say whether the ₹90 is in the box (J11-05-server-refusing-en-s2) |
| Parlour retailer, 31 | en · 1.0 | Y | Y | Y | D | Y | Y | Y | D | D | D | D | 11 | 72.5 | 75.0 | 52.5 | Yes / Yes | Refused sale stays in the box total, behind an unlabelled "..." chip (J11-07-server-refused-en-s1) |
| *Stretch:* CA | en · 1.0 | D | Y | Y | D | Y | Y | Y | D | D | D | D | 11 | 65.0 | 60.0 | 57.5 | Yes / Yes | The closed day hides a ₹50 shortage, with no difference line and no reason (J8-06, J8-12, J8-14-day-closed-en-s1) |
| *Stretch:* gig rider | en · 1.0 | Y | Y | Y | D | Y | Y | D | D | Y | D | D | 10 | 67.5 | 60.0 | 57.5 | Yes / Yes | A closed-day correction can only reverse; the sheet does not say how to enter the right figure (J9-05, J9-06) |

Raw SUS answers (items 1 to 10), so the scores can be re-derived:

| Persona | Answers |
|---|---|
| Kirana owner | 4,2,4,1,4,3,4,2,3,2 |
| Store manager | 4,2,4,1,4,3,4,2,4,2 |
| First-time user | 4,2,4,3,4,2,4,2,3,2 |
| Retiree | 3,2,3,3,4,3,3,2,3,3 |
| Homemaker | 4,2,4,2,4,2,4,2,3,2 |
| Low vision | 4,2,4,2,4,2,4,2,3,2 |
| Parlour retailer | 4,2,4,2,4,2,4,2,3,2 |
| CA | 3,2,4,2,3,3,4,2,3,2 |
| Gig rider | 3,2,4,1,3,3,4,2,3,2 |

Notes:
- **First-time user, first taps.** J1 is counted wrong: the persona said "shop name", not the language button. J3 is
  counted wrong: the persona said "UPI" before the Sale tile.
- **Gig rider, first taps.** J10 is counted wrong: no tap was named.
- **"Beats baseline".** No persona reopened the baseline screens this round. Every "yes" rests on that persona's earlier
  rounds and on the brief's summary, and several personas said so.

## 3. Means against the baseline and iteration 1 (synthetic)

| Figure | Baseline | Iteration 1 | **Iteration 2** |
|---|---|---|---|
| Mean SUS, all 9 | 43.1 | 60.0 | **69.4** |
| Mean SUS, 7 targets | 38.9 | 60.0 | **70.4** |
| Mean SUS, 2 stretch | 57.5 | 60.0 | **66.3** |
| Success, "yes" plus "with difficulty" | 92.9 % (92/99) | 100 % (99/99) | **100 % (99/99)** |
| **Done without difficulty ("yes" only)** | 39.4 % (39/99) | 30.3 % (30/99) | **55.6 % (55/99)** |
| Predicted failures ("no") | 7 | 0 | **0** |
| **First tap right** | 77/99 | 68/99 | **96/99** |

"Yes" answers by journey:

| Journey | J1 | J2 | J3 | J4 | J5 | J6 | J7 | J8 | J9 | J10 | J11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Iteration 1 | 1 | 7 | 7 | 3 | 0 | 0 | 1 | 2 | 1 | 8 | 0 |
| **Iteration 2** | 5 | 9 | 9 | 2 | 9 | 6 | 8 | **0** | 3 | 2 | 2 |

**Reading.**
- **Speed is fixed.** With all six tiles on screen at both scales, first taps went from 68 to 96. J5 to J7 went from
  "scroll first" to easy: 1 "yes" in iteration 1, 23 in iteration 2.
- **The close of the day is the bottleneck.** J8 has no "yes" at all. Every persona finished it, but each stumbled at
  the step after the count.
- **J10 is low for lack of evidence, not a found problem.** No screen shows the app after the language changes.
- **Large text still lags.** The retiree (Hindi, 2.0) is the outlier at 57.5. The low-vision user moved from 47.5 to
  72.5.

## 4. Status of the 10 iteration-1 S2s (lead-verified)

| # | Issue (iteration 1) | Status | Evidence (screenshot I opened) |
|---|---|---|---|
| G1 | New tiles below the fold; none visible at 2.0 | **RESOLVED** | J2-01-today-en-s1, J2-01-today-od-s1, J2-01-today-hi-s2, J2-01-today-en-s2. All six are in view at 1.0 in 57 of 57 Today shots and at 2.0 in 27 of 27 (TILES-IN-VIEW.md, measured by the render script). Raised as resolved by 9 of 9. |
| G2 | Pay supplier: silent advance, no undo, supplier stays selected | **RESOLVED** | J6-03-pay-supplier-saved-hi-s2 shows a punctuated saved line with the amount, "Why?" and "Cancel this entry". The supplier is reset to "Choose" and no mode is selected. "Advance" is still jargon to 4 personas (severity 1 to 2). |
| G3 | Count not blind on Today | **RESOLVED (per O-1)** | J8-03-today-count-open-en-s1: "In the box now: count first", no figure, and a "Count the cash" button. J8-02 shows no book figure. Residual, by decision: before a count is opened, Today still shows ₹5,900. |
| G4 | Business-day setup has no times and no Change | **RESOLVED** | J1-07-setup-empty-en-s1 ("midnight to midnight · Change", not clipped), J1-09, J1-10 (06:00 to 23:00) |
| G5 | Sync states incomplete; no "not accepted"; tick shown for "nothing sent" | **RESOLVED as states** | J11-07, J11-08-sync-sheet-refused-en-s1 (red tint, alert icon, the entry named, a reason, one action). J1-11 shows a clock for "Nothing sent yet". **What the refusal says is a new S2, N2.** |
| G6 | Keypad hidden at 2.0 | **RESOLVED** | J7-01-withdraw-entry-en-s2 and J8-02-count-empty-en-s2: the field and all four keypad rows are above the footer |
| G7 | "Estimated profit" has no basis | **PARTLY, still S2** | J8-12-review-en-s1, -od-s1 and -hi-s1 put the basis on the face: "Sales (including udhar) minus expenses. Money you took is not counted." Three things remain. The label still says profit, and stock cost is not mentioned (3 personas rated this 3). Review names no period. J8-14-day-closed-en-s1 shows Sales ₹1,850 and profit ₹1,700 with **no expenses line**, so the card does not add up on its own. |
| G8 | "Last cash check -₹150" with no words | **RESOLVED** | J8-06-count-result-after-save-en-s1 ("Short by ₹50.00" with an arrow) and J9-06 ("It matches · book changed since") |
| G9 | No restore on a new phone | **OPEN, build (D-4)** | J11-08 copy is still honest. Out of scope here and not counted. |
| G10 | Arrival after reconnect unproven | **Design half RESOLVED; code half OPEN (D-1)** | The chip turns to "On the server · HH:MM" (J2-01), and the sheet shows "Last confirmed" (J11-08). D-1 is not counted. |

The build-phase defects are listed and not counted against the design:
- **D-1:** the queue does not resume on reconnect.
- **D-4:** the book cannot be restored on a new phone.

## 5. New S2s found in iteration 2 (lead-verified)

| # | Issue | Sev (range) | Raised | Screenshot | Verified |
|---|---|---|---|---|---|
| **N1** | **A counted shortage disappears at the close.** The count result says "Short by ₹50.00" with Continue and Count again. Neither Review nor Day closed shows the difference. No step asks for a reason, though decision 2 (typed adjustments from a fixed list) exists for exactly this. The day closes looking reconciled. | 3 | 5/9 at 3 (CA, retiree, first-time, gig, parlour at 2) | J8-06-count-result-after-save-en-s1, J8-12-review-en-s1, J8-14-day-closed-en-s1 | Seen on all three. Review has Sales, Expenses, Estimated profit and Taken by you, and nothing else. |
| **N2** | **A refused entry leaves the money question open.** The sheet says "that business day is already closed", but: (a) it does not say which day, while the header says "Today" and the day is open with live tiles; (b) it does not say whether the ₹90 is still in "In the box now"; (c) "Post a correction in your current business day" does not say whether it moves the ₹90 or asks the user to type it again (risk of a double entry); (d) on Today the refused row carries an unlabelled "..." chip. At 2.0 the action button is cut at the fold. | 3 | 6/9 (homemaker, manager, low vision, parlour and CA at 3; gig at 3) | J11-08-sync-sheet-refused-en-s1, J11-07-server-refused-en-s1, J11-05-server-refusing-en-s1, J11-08-sync-sheet-refused-en-s2 | Seen. The box reads ₹6,130 on J11-05 to J11-08 and ₹6,040 on J11-02, a difference of ₹90, so the refused sale is in the figure. |

Severity-2 items (not gate-blocking; fix in the same pass):

1. **The cash-short hint says "Check the UPI app"** (J8-06), which 5 personas read as pointing at the wrong money. The logic is sound: a UPI payment booked as cash makes the drawer short. Say so: "A UPI payment entered as cash can cause this."
2. **UPI confirm.** "Confirm received" is still an underlined link. Continue is enabled with ₹0.00 confirmed against ₹400 pending (J8-10-upi-confirm-en-s1). This is iteration 1's severity-2 item, still not done.
3. **Closed-day correction.** "This day is closed, so entries cannot change" sits directly above "Reverse this entry". After the reversal every tile is locked, and nothing says how or when to enter the right figure (J9-04, J9-05, J9-06; 5 personas). The re-entry rule is O-5 (Phase 5); the contradictory copy is design.
4. **Udhar after save.** The footer reads "Choose a person first" under "Saved ₹300.00 owed by Sunita Das", which looks like a failed save (J4-06-udhar-saved-en-s1; 4 personas).
5. **Duplicate customer names.** A new customer with the same name as an existing one is accepted without a warning (J4-02 and J4-04; 3 personas).
6. **One thing, several names.**
   - Expense appears as "Expense", "Money that went out" and "Went out".
   - The owner withdrawal appears as "Money you took" and "Taken by you". This is iteration 1's copy item, still not done.
7. **Day-close step 1** shows "Nothing today" as a large underlined link that reads like a status (J8-01-dayclose-start-hi-s2, -en-s2).
8. **At 2.0, the "Short by" advice runs under Continue** (J8-06-count-result-after-save-en-s2).
9. **The consent screen** has one sentence, two switches, and no link to the notice or the grievance contact (J1-02-consent-en-s1; 4 personas). This goes to the privacy owner under the DPDP itemised-notice duty. It is not a design-gate item, and I make no legal finding.
10. **Clutter.** The Premium preview and the phone-lock prompt sit on the Day closed screen (J8-14; 5 personas at severity 1).

Not judged (H13 copy, for a native reviewer): "ଓଲଟାନ୍ତୁ" and "पलटें" for reverse, "ପ୍ରଭେଦ" for difference, and
"ଅନୁମାନିତ".

## 6. Persona claims rejected or corrected by the lead

| Claim | Persona | Ruling | Evidence |
|---|---|---|---|
| "After a withdrawal the card switches to 'count first' with no figure" | first-time | **Rejected.** The card shows ₹4,900.00 and "not counted today". | J7-04-today-after-withdraw-od-s1 |
| "A 'count matched' tick sits beside 'ledger changed' on the offline screen" | first-time | **Rejected.** J11-02 reads "Last cash check: not counted today". The tick-with-"book changed since" state is J9-06, a different journey. | J11-02-offline-waiting-en-s1 |
| "The profit basis is behind a link" | homemaker | **Rejected.** The basis is a line on the face of Review, in Hindi too. | J8-12-review-hi-s1 |
| "J10 was not in my list" | gig | **Corrected.** NAV-04 and NAV-05 were in the list. No post-switch screen exists, which is the real gap. | list-en-s1 |
| "The correction list omits the cash sales" | CA | **Unverified.** J9-04 was not opened by the lead. Not counted. | n/a |
| Brief fact 2 said the J11 shots use a ₹6,130 book | (lead's own error) | **Corrected.** J11-02 is ₹6,040 and J11-05 to J11-08 are ₹6,130. The ₹90 difference is the refused sale, which supports N2. | J11-02, J11-05 |

Upheld after checking:
- N1, N2, and G7's missing expenses line on J8-14;
- the refusal button cut at 2.0;
- the "Choose a person first" footer;
- Continue enabled with ₹0 UPI confirmed;
- the contradictory closed-day copy.

## 7. WCAG AA palette

- **Agreement, measured.** `node design/contrast-v3.mjs` exits 0: "TOTAL pairs checked: 152; unexpected results: 0".
  I parsed every T, N and X row of `TOKENS.md` §2.2 to §2.4 and compared both modes with the script output: **76 ids ×
  2 modes = 152 values, 0 mismatches**. The comparison script is in the session scratchpad, not the repo.
- **Failing pairs.** None fails its floor. X1 to X3 fail as intended, because they document the D-2 pair.
- **Colours outside the token set in `prototype.html`.** There are four, down from five:
  - `#d9d2c6`, the page background outside the phone;
  - `#5a4300` on `#fff3c4` with rim `#b08900`, the DRAFT and "Premium · read only" badge. Iteration 1 computed its text
    at 8.43. It is not a control.
- **Not measured.** Text over the sheet scrim, rendered pixels, and outdoor legibility.

## 8. Design fixes, in priority order (for iteration 3)

1. **N1: carry the count into the close.**
   - Review and Day closed get a "Cash counted ₹5,850 · Book ₹5,900 · Short by ₹50" row.
   - Continuing past a non-zero difference asks for one reason from the fixed adjustment list (decision 2), with
     "Don't know yet" allowed and recorded as such.
   - The closed-day record keeps the difference and the reason.
   - No free-form text, so the difference cannot be absorbed.
2. **N2: say what happens to the money.**
   - The refusal sheet names the day ("Thu 20 Nov is closed").
   - It states the box effect ("This ₹90 is still counted in your box on this phone").
   - Its one action does what it says: "Move this ₹90 sale into today". That is a linked correction that re-dates the
     entry with no retyping, so nothing is entered twice.
   - Replace the "..." chip with words ("Not accepted").
   - At 2.0 the action sits above the fold, or the sheet opens scrolled to it.
3. **G7: profit you can defend.**
   - Relabel it "Sales minus expenses", or "Rough profit (stock cost not included)", and keep the basis line.
   - Add the Expenses line to Day closed so the card adds up.
   - Name the period on Review ("Thu 21 Nov").
   - Consider splitting out "of which udhar ₹700". Which label to use is Saket's product call; the current one fails 3
     of 9.
4. **Severity-2 pass**, in this order:
   - the UPI confirm button, and Continue showing "₹400 not confirmed";
   - the closed-day copy: "This day is closed. Reverse an entry here; enter the right figure in your next business
     day";
   - the udhar footer after save;
   - a duplicate-name warning;
   - one name for each thing;
   - the step-1 link styling;
   - the 2.0 layout of the count result;
   - moving Premium off Day closed.
5. **Evidence gaps to render, not design changes.**
   - A J10 post-switch shot.
   - One continuous seeded day across J7 and J8, still not done. Personas again could not trace the withdrawal into the
     close.
   - The large-text path for the retiree (Hindi 2.0), our lowest score.

## 9. Idea and app read, for the CEO (synthetic)

- **Idea.** Not re-asked this round. The baseline read stands: pursue with fixes.
- **App (design) verdict: not ready, but close.**
  - SUS rose from 60.0 to 69.4.
  - Tasks done without difficulty rose from 30.3 % to 55.6 %, and first taps right from 68 to 96.
  - 8 of the 10 iteration-1 S2s are closed.
  - What is left is the reconciliation story at the close, not navigation.
- **Champions.** The store manager (75.0), and the kirana owner, homemaker, parlour retailer and low-vision user (72.5
  each). The Odia kirana owner reports no design dealbreaker.
- **"Not for" segment, as designed today.** Large-text Hindi users at 2.0: the retiree scored 57.5. The CA (65.0) is a
  detractor on defensibility rather than ease.
- **Must-fix dealbreakers:**
  1. A counted shortage must survive into the closed day with a reason (N1).
  2. A refused entry must say what happens to its money (N2).
  3. A profit label that does not overstate (G7).
- **Riskiest assumption to validate with at least 5 real shopkeepers (not personas).** That they will record a reason
  for a cash difference at the close, and still trust the app when it says "short", rather than closing past it or
  quietly "fixing" the count.

## 10. Limits

- Nine role-played personas generated by language models. They can be plausible and wrong; §6 lists three rejected
  claims.
- Personas judged "beats baseline" from memory and the brief, not from reopened baseline shots.
- Screens are top-of-screen captures from a browser prototype in a 360x800 frame, not the ₹7,000 handset. TalkBack,
  speed and touch were not judged.
- Shots marked `-s1` were used for the 2.0 personas where no `-s2` exists.
- The Odia and Hindi copy is an unreviewed draft (H13). Nothing here marks it reviewed.
- The Odia digit question is out of this gate (decision 12) and was not scored.
