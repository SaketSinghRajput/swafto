# Phase 4 design-acceptance gate, iteration 1: customer panel

> **SYNTHETIC PANEL, ROLE-PLAYED, NOT MEASURED WITH REAL USERS.**
> Nine persona agents predicted their reactions to the rendered prototype screens in `design/proposals/shots/`. Nobody
> used a phone, and the prototype does not run on one. Every SUS score, success rate, first-tap count and severity in
> this file is a role-played estimate: a hypothesis to test, not evidence. None of it belongs in `BENCHMARKS.md`. The
> only measured figures here are the contrast ratios from `design/contrast-v3.mjs` and the facts I read directly from
> screenshots or from `prototype.html`. Each of those is cited.

Date 2026-11-21. Panel lead: customer-panel-lead. Judged: the design (prototype), not the built app.
Inputs: `design/audit/PANEL-BASELINE.md`, `design/audit/UX-REPORT.md`, `design/FLOW.md`, `design/COMPONENTS.md`,
`design/TOKENS.md`, `design/PLAN.md` decision 11, the 240 PNGs in `design/proposals/shots/` (`INDEX.md`), and
`design/proposals/prototype.html`.

**Method.** The panel was the same 9 personas as the baseline, each with the same language and font scale. All nine
were real persona agents, each given 27 to 30 screenshots in its own language and scale. Before spawning them I
checked 13 facts against the screens and gave those facts to every persona as given. Each persona returned four
things:
- success and first tap for each of J1 to J11;
- friction with a Nielsen 0 to 4 rating and a screenshot;
- ten raw SUS answers;
- new-versus-old and a dealbreaker.

I computed SUS with standard scoring. Odd items score the answer minus 1, even items score 5 minus the answer, and
the total is multiplied by 2.5. The same script reproduces the baseline's 43.1 and 38.9 from its raw answers. Every
claim with a severity of 3 or more was checked against a screenshot or the prototype source. Claims the screens
contradict are rejected in §6.

## 1. Verdict on each gate criterion

| Gate criterion (PLAN.md Phase 4) | Result (synthetic) | Verdict |
|---|---|---|
| Predicted mean SUS of 80 or more, all 9 | **60.0** (median 60, range 45 to 75) | **FAIL** |
| Same, 7 target personas | **60.0** (range 45 to 75) | **FAIL** |
| No S1 or S2 flow or usability issue (Nielsen 3 or 4) | **10 open** (§4): 7 design, 1 code/product (no restore), 2 at the design/code edge | **FAIL** |
| WCAG AA palette | `TOKENS.md` and `contrast-v3.mjs` agree on 152 of 152 pairs; no pair fails its floor (§5) | **PASS** (palette only; see caveats) |
| Panel agrees the new flow beats the baseline, majority, carried by the 7 targets | **9 of 9 yes; 7 of 7 targets yes** (4 said "narrowly" or "mostly") | **PASS** |

**Overall: FAIL. Iterate the design** (§7). SUS rose 16.9 points and the redesign clearly fixes the withdrawal, the
blind count screen, the Save-button contrast and the honesty of the sync copy. Three things hold it back: the new
tiles are below the fold, Pay supplier is still unsafe, and the count is not blind on Today.

## 2. Per-persona table (synthetic panel, role-played, not measured with real users)

Key: Y = yes, D = with difficulty, N = no. "1st" is first taps right, out of 11. Where a persona's success rested on
a claim I rejected (§6), it is corrected and marked with \*.

| Persona (role-played) | Lang · scale | J1 | J2 | J3 | J4 | J5 | J6 | J7 | J8 | J9 | J10 | J11 | 1st | SUS now | SUS base | Δ | Beats old? | Biggest remaining dealbreaker |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Kirana owner, 45 | od · 1.0 | D | Y | Y | D | D | D | D | Y | D | Y | D | 8 | 67.5 | 32.5 | +35.0 | Yes | No restore on a new phone (J11-06-sync-sheet-failed-od-s1) |
| Store manager, 29 | en · 1.0 | D | Y | Y | D | D | D | Y | D\* | D | Y | D | 8 | 60.0 | 57.5 | +2.5 | Yes | "Withdrawal vanishes by the close". **Rejected** (§6); next real one: profit label with no basis (J8-08-review-en-s1) |
| First-time user, 38 | od · 1.0 | D | Y | Y | Y | D | D | D | D | Y | Y | D | 8 | 65.0 | 27.5 | +37.5 | Yes | "Sending now" with no proof it arrives (J11-04-online-sending-od-s1) |
| Retiree, 66 | hi · **2.0** | D | D | D | D | D | D | D | D | D | Y | D | 5 | 45.0 | 32.5 | +12.5 | Yes, narrowly | No restore on a new phone (J11-03-sync-sheet-waiting-hi-s2) |
| Homemaker, 34 | hi · 1.0 | D | Y | Y | D | D | D | D | Y | D | Y | D | 9 | 60.0 | 35.0 | +25.0 | Yes | No restore on a new phone (J11-03-sync-sheet-waiting-hi-s1) |
| Low vision, 41 | en · **2.0** | D | D | D | D | D | D | D | D | D | D | D | 4 | 47.5 | 35.0 | +12.5 | Yes | Book figure in big type on Today and no tile visible at 2.0 (J2-01-today-en-s2) |
| Parlour retailer, 31 | en · 1.0 | Y | Y | Y | Y | D | D | D | D | D | Y | D | 8 | 75.0 | 52.5 | +22.5 | Yes | No restore on a new phone (J11-03-sync-sheet-waiting-en-s1) |
| *Stretch:* CA | en · 1.0 | D | Y | Y | D | D | D | D | D | D | Y | D | 9 | 60.0 | 57.5 | +2.5 | Yes, narrowly | "Box doesn't reconcile". **Rejected** (§6); next real one: no restore (J11-03) |
| *Stretch:* gig rider | en · 1.0 | D | Y | Y | Y | D | D | D | D | D | Y | D | 9 | 60.0 | 57.5 | +2.5 | Yes, mostly | Refused entry looks the same as no signal; arrival unproven (J11-05-server-refusing-en-s1) |

Raw SUS answers (items 1 to 10), so the scores can be re-derived:
- kirana 4,2,4,1,3,3,4,2,2,2
- manager 4,2,4,1,2,4,4,3,2,2
- first-time 3,2,4,2,3,3,4,2,3,2
- retiree 3,2,3,4,3,3,3,3,2,4
- homemaker 4,3,3,3,3,3,4,3,4,2
- low vision 3,2,3,4,3,4,3,3,3,3
- parlour 4,2,4,1,4,2,4,2,3,2
- CA 3,2,4,2,3,4,4,2,2,2
- gig 3,2,3,1,3,4,4,3,3,2

\* The manager answered N on J8, based on the rejected claim. Uncorrected, the figures are 98 of 99 and the manager's
J8 is N; the SUS answers are the persona's own and are left as given.

## 3. Means and deltas against the baseline (synthetic)

| Figure | Baseline | Iteration 1 | Δ |
|---|---|---|---|
| Mean SUS, all 9 | 43.1 | **60.0** | +16.9 |
| Mean SUS, 7 targets | 38.9 | **60.0** | +21.1 |
| Mean SUS, 2 stretch | 57.5 | 60.0 | +2.5 |
| Success incl. "with difficulty" | 92.9 % (92/99) | **100 %** (99/99, corrected\*) | +7.1 pts |
| Success "yes" only | 39.4 % (39/99) | **30.3 %** (30/99) | **−9.1 pts** |
| Predicted failures ("no") | 7 | 0 (1 before correction) | −7 |
| First tap right | 77/99 | **68/99** | **−9** |

"Yes" by journey: J1 1, J2 7, J3 7, J4 3, J5 0, J6 0, J7 1, J8 2, J9 1, J10 8, J11 0.

**Reading.** Nothing fails outright any more: J7 went from 4 "no" answers to 0, and J11 from 3 to 0. But fewer tasks
are easy, and fewer first taps are right. The cause is one layout fact. The tiles that fix F1 and F5 (Pay supplier and
Money you took) are tiles 5 and 6, below the fold for every persona, so J5 to J7 became "scroll first" for nearly
everyone. The two personas at font scale 2.0 scored lowest (45.0 and 47.5) because no tile is visible on Today at
that scale.

## 4. Every S1/S2 issue (Nielsen 3 or 4), lead-verified (synthetic severities)

Nielsen 3 to 4 counts as S2 or worse. "Raised" counts how many of the 9 personas named it. "Verified" names what I
checked.

| # | Issue | Sev (range) | Raised | Journeys | Screenshot | Verified | Kind |
|---|---|---|---|---|---|---|---|
| G1 | **The new tiles are below the fold.** Tile order is Sale, Udhar, Collect, Expense, **Pay supplier, Money you took**. At 1.0 in English and Hindi only Sale and Udhar are fully visible; Collect and Expense are cut by the sticky Close-the-day bar. **Odia at 1.0 drops to one column** (2 tiles visible). **At 2.0, no tile is visible** in English or Hindi, the Hindi tab bar takes 2 rows, and the Close-the-day bar is the first big target (retiree: "I tap it by mistake"). This contradicts FLOW.md §1 ("nothing the user needs daily is below the tab bar") and §7 ("no swipes"). | 3 (2–3) | 9/9 | J2–J7, J9 | J2-01-today-od-s1, J2-01-today-en-s1, J2-01-today-hi-s2, J2-01-today-en-s2 | Seen in all four; tile order and the one-column `fit()` rule read in `prototype.html` | Design |
| G2 | **Pay supplier is still unsafe.** A payment to a supplier owed nothing saves at once as an advance. The line runs on without a full stop ("Saved on this phone You owed them nothing…"). It has **no "Cancel this entry"**, though PLAN.md O-4 requires one. After saving, **Cash stays selected and the supplier stays chosen**, so a second Add pays twice. In Hindi at 2.0 the line is cut under the footer. | 3 | 9/9 | J6 | J6-03-pay-supplier-saved-en-s1, J6-03-pay-supplier-saved-hi-s2 | Seen | Design |
| G3 | **The count is not blind on Today.** "In the box now (by your book) ₹5,900" sits in hero type on Today before any count, one Back away from the count screen. PLAN.md O-1 decided to mask it while a count is open; the prototype never masks it (`heroCard()` has no masked state). The hero also has no "Count the cash" button, though FLOW.md §1 and §8 specify one. | 3 (2–3) | 2/9 | J8 | J2-01-today-en-s2, J1-09-today-first-run-od-s1 | Seen; source read | Design |
| G4 | **Business-day setup step.** The setup line reads "Business day: you choose when it starts and ends. Change it later in Settings". There is **no start or end time and no Change control**, against O-2, and at 1.0 the line is half hidden under the Start footer. | 3 (2–3) | 9/9 | J1 | J1-07-setup-empty-en-s1 | Seen | Design |
| G5 | **The sync states are incomplete.** Five of the six states in COMPONENTS.md §2 render. "**Not accepted by the server**" is missing, so a refusal looks the same as "1 not sent, retrying". The sheet doesn't name the stuck entry. "Nothing sent yet" shows a **tick** icon (the spec says clock), which reads as "done". | 3 (2–3) | 6/9 | J11 | J11-05-server-refusing-en-s1, J11-06-sync-sheet-failed-en-s1, J1-09-today-first-run-en-s1 | Seen; only "nothingSent" exists in the source, no not-accepted string | Design |
| G6 | **Entry screens at 2.0 hide the keypad.** On Money you took, the banner pushes Amount under the footer divider and the whole keypad below the fold. On Count, only keys 1 to 3 are visible and the helper line repeats the instruction. | 3 | 1/9 (both 2.0 users affected) | J7, J8 | J7-01-withdraw-entry-en-s2, J8-02-count-empty-en-s2 | Seen | Design |
| G7 | **"Estimated profit" has no basis on the face of the screen.** It is sales (udhar included) minus expenses, with no cost of goods. The basis lives one tap away. Review names no period. In Odia, "ଅନୁମାନିତ" reads as "guessed". | 3 (2–3) | 5/9 | J8 | J8-08-review-en-s1, J8-09-review-basis-sheet-en-s1, J8-08-review-od-s1 | Seen | Design |
| G8 | **After a closed-day reversal, "Last cash check" shows a bare "-₹150.00"**, with no word "short" or "over" and no sign of what it compares. | 3 | 2/9 | J9 | J9-06-today-after-reverse-en-s1 | Seen | Design |
| G9 | **There is still no restore on a new phone.** The sync sheet honestly says "This version cannot bring them back onto a new phone yet." Four personas (3 targets) name it their dealbreaker. | 4 (3–4) | 6/9 | J11, trust | J11-03-sync-sheet-waiting-en-s1 | Seen | **Code/product (O-6, D-4)**: design cannot close it; the copy is correct |
| G10 | **Arrival after reconnect is unproven.** "Sending 1 now" shows intent only. The truth of the states depends on the D-1 fix, which is not built. | 3 | 4/9 | J11 | J11-04-online-sending-od-s1 | Fact | **Code (D-1)**, plus a design half: add a "Sent ✓ {time}" toast when sending completes |

Raised at severity 3 by one or two personas, but rated 2 by me and so not counted above: the Reports "Last month"
view shows a "Today, not closed yet" card (it is labelled, but it is confusing inside a past period; NAV-03-reports-
last-month-en-s1).

Severity 2 items, for the next pass:
- One thing has three names: "Money you took", "Taken by you (not an expense)" and "Taken by you".
- The Settings rows Business day, Your data, App lock, Privacy and consent, and Help are **in English in Odia and Hindi**
  (verified, NAV-04-settings-od-s1).
- The UDHAR saved line "Owed, nothing in the drawer" reads badly.
- "Confirm received" for UPI is a small text link (J8-06).
- A Premium preview sits on the Day closed screen (J8-10).
- The prototype line "Prototype: any six digits are accepted" appears in English on the Odia code screen (J1-06).
  That is scaffolding, but it must not ship.
- The DRAFT badges lower trust. They are correct under H13 and must stay until a native review.

## 5. WCAG AA palette

- **Agreement:** `node design/contrast-v3.mjs` exits 0 and reports "TOTAL pairs checked: 152; unexpected results: 0".
  I parsed every T/N/X row of `TOKENS.md` §2.2 to §2.4 and compared it with the script's comfort and focus outputs.
  **76 ids × 2 modes = 152 values, 0 mismatches**, and no id appears in one but not the other (MEASURED; the comparison
  script is in the session scratchpad, not the repo).
- **Failing pairs:** none against its floor. Lowest text pair is 5.35 (comfort, brandSoft on surfaceRaised); lowest rim
  is 3.55 (edge on tintUdhar). X1 to X3 fail **as intended** (they document the D-2 pair). D-2 itself is fixed in the
  design: "Save and choose" is teal with a white label (J4-04-new-customer-typed-en-s1).
- **Caveats (not failures):**
  1. `prototype.html` uses five colours outside the token set. Four are prototype chrome outside the phone frame. The
     fifth is the in-app DRAFT badge, `#5a4300` on `#fff3c4`, which I computed as 8.43 for the text; its rim is 2.94,
     but the badge is not a control.
  2. Text over the dimmed scrim behind sheets (for example J11-03) was not measured.
  3. The check covers token pairs, not rendered pixels, and does not cover outdoor legibility (TOKENS.md says so too).

## 6. Persona claims rejected or corrected by the lead

| Claim | Persona(s) | Ruling | Evidence |
|---|---|---|---|
| "Collect preselects Cash, unlike Sale" | gig, low vision, manager, CA, kirana, homemaker | **Rejected.** Collect opens with nothing chosen and the reason "Choose Cash or UPI". They saw J5-02, which is the state after the user tapped Cash. | J5-01-collect-entry-en-s1 |
| "The ₹1,000 withdrawal vanishes by the close"; J8 = No | manager (and homemaker, flagged as unconfirmed) | **Rejected.** Every journey in the prototype calls `seed()`, and the seed has no withdrawal, so J8 starts from a fresh seeded day. This is a prototype artefact, not a design defect. **Lesson:** the shot set is not one continuous day, and it misled three personas. | `prototype.html` JOURNEYS J7/J8 both `seed()` |
| "Box doesn't reconcile: Came in 1,050 vs 850; ₹300 supplier and ₹1,000 withdrawal missing; Sunita absent from Ledger; correction list shows Collected 300" (all rated 4 or 3) | CA | **Rejected.** The seed has cash sales of 250 + 500 and a cash collection of 300, which is 1,050. The rest are cross-journey artefacts (each journey re-seeds). | `seed()` in `prototype.html`; J8-04 |
| "Not-sent state has no Send now button" | retiree | **Rejected as stated.** The sheet has Send now (J11-06); J11-05 is the Today chip, not the sheet. | J11-06-sync-sheet-failed-en-s1 |
| "Business-day line cut under the keypad" | kirana | **Corrected.** It is cut under the footer (the reason line and Start), not the keypad. | J1-07-setup-empty-od-s1 |
| Odia step count digit ୮ vs ୫; "ବାଚନ୍ତୁ" for "choose"; "ଓଲଟାନ୍ତୁ" unclear | kirana | **Not judged.** These are H13 copy questions for a native reviewer and are passed on unverified. | J8-01, J4-04, J9-05 (od) |
| "No confirm before Close the day locks the day" | low vision | **Unverified guess.** Not counted. | — |
| "Consent shows no privacy-policy link or grievance contact" | CA | **Not checked** against J1-02. Passed to the legal/privacy owner. | J1-02-consent-en-s1 |

Upheld after checking:
- G1 to G8 (all seen).
- The Hindi advance line is cut at 2.0 (J6-03-hi-s2).
- The Amount label is cut by the footer at 2.0 (J7-01-en-s2).
- The Settings rows are English in Odia (NAV-04-od).
- The -₹150 cash-check label (J9-06).

## 7. Design changes that would fix it, in priority order

1. **Today reachability (G1, and most of the SUS gap).** Every money-out action must be visible without scrolling at
   1.0 in all three languages, and at least the first row at 2.0. Options:
   - Put **Money you took** and **Pay supplier** before Collect and Expense, or use a compact 3-across icon-and-word
     grid.
   - Allow two-line labels so that **Odia never falls to one column**.
   - Collapse the hero to "In the box now" plus a "Details" toggle, with the breakdown in a sheet.
   - At 2.0, slim the sticky bar to one line and make the tabs icon-and-word in one row.
   - Re-render J2-01 in od-s1, hi-s2 and en-s2 as the acceptance shots.
2. **Pay supplier (G2).** Implement O-4 as decided. Use a punctuated toast with the amount ("Saved ₹300 to Mahesh
   Traders. You owed them nothing, so it shows as an advance.") plus **Cancel this entry**. **Clear the supplier and
   mode after save.** Move the line out of the form and into the toast area, unclipped at 2.0.
3. **Blind count (G3).** Implement O-1. Until today's count is saved, show "In the box now: count first" with a
   **Count the cash** button on the hero (per FLOW.md §8), or at least mask the figure while a count is open.
4. **Business-day setup (G4).** Show "Starts 06:00 · Ends 23:00 · Change" as a real row with a control, above the
   keypad, and never clipped. The times shown here are placeholders for Saket's default (O-2).
5. **Sync (G5, G10 design half).**
   - Render the **Not accepted** state (tintRed, alert icon, names the entry and the reason).
   - Use a clock icon for "Nothing sent yet".
   - List the stuck entries in the sheet.
   - Add a "Sent ✓ {time}" confirmation when sending ends.
6. **2.0 entry layouts (G6).** Keep Amount and at least three keypad rows above the fold. Move the withdrawal banner
   under the keypad as one line, with "Why?" opening the full text, and drop the duplicate helper line on Count.
7. **Figures (G7, G8).**
   - Put the basis on the face of the screen: "Estimated profit (sales incl. udhar − expenses; stock cost not
     included)".
   - Name the period on Review.
   - Write "Short by ₹150" or "Over by ₹150" on Last cash check.
   - Review the Odia word for "estimated" under H13.
8. **Copy hygiene (severity 2).**
   - Use one name, "Money you took", everywhere.
   - Translate the Settings rows.
   - Fix the udhar saved line.
   - Make "Confirm received" a button.
   - Remove the prototype code-screen line from anything a user sees.
9. **Evaluation fixture.** Render one continuous seeded day (J2 → J7 → J8 → J9 on the same data) so that the next
   panel can trace a withdrawal into the close. This iteration lost three personas' trust to artefacts.
10. **Not design (route to build):**
    - G9, restore on a new phone (O-6, D-4), is now the single most-named dealbreaker. Design cannot close it.
    - G10, the queue resuming on reconnect (D-1).
    - The gate's "no S1/S2" cannot pass while G9 stands, whatever the design does. Saket should decide whether G9 is
      gated at Phase 4 or carried to Phase 5.

## 8. Idea and app read, for the CEO (synthetic)

- **Idea:** no new idea scores were asked this round. The baseline read stands: pursue with fixes.
- **App (design) verdict: not ready, iterate.** Every persona prefers the new flow. The withdrawal tile, the blind
  count screen and the honest sync copy work. The remaining gap is layout and safety, not concept.
- **Champion segment:** the parlour retailer (75.0), who withdraws cash several times a week, together with the Odia
  kirana owner and first-time user (+35 and +37.5).
- **"Not for" segment, as designed today:** large-text users. The retiree scored 45.0 and the low-vision user 47.5,
  because no tile is visible at 2.0.
- **Must-fix dealbreakers:**
  1. Money-out tiles above the fold, in every language and at 2.0.
  2. Pay supplier: an undo and cleared fields.
  3. Restore on a new phone (build).
- **Riskiest assumption to validate with at least 5 real shopkeepers (not personas):** that they will trust and keep
  using a phone-held book that cannot yet be restored on a new phone, and will record money-out at the till when it
  happens.

## 9. Limits

- Nine role-played personas generated by language models. They can be plausible and wrong; three were misled by the
  re-seeded journeys (§6).
- The screens are top-of-screen captures from a browser prototype at 412 by 915 CSS px, not the ₹7,000 handset.
  TalkBack, speed and touch were not judged.
- Odia and Hindi copy is an unreviewed draft (H13). Nothing here marks it reviewed.
- Tap counts in FLOW.md are the designer's hand counts, not measurements.
