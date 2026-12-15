# Phase 4 design gate, iteration 3 · Synthetic shark panel on the redesign prototype

> **This is a design stress test, not an investment verdict.** The eight "sharks" are investor
> archetypes (`.claude/agents/shark-*.md`). Each one ran as its own agent on 2026-11-21, and the
> Managing Partner chaired. They are not real investors. Nothing here is real interest, an offer
> or a valuation. **Every score below is synthetic and role-played. None was measured.** Do not
> compare these scores with any measured figure, and do not write them into `BENCHMARKS.md`.

**What was judged:** the iteration 3 render of `design/proposals/prototype.html`: 327 PNGs in
`design/proposals/shots/`. It was judged against `SHARKS-ITER2.md`. The changes are A to I in
`RENDERING-FIXES.md` ("Iteration 3") and `PLAN.md` decision 13.

**Scope:**
- **N3 (Odia digits)** stays "moved to human test" (decision 12).
- **Queue resume (D-1) and restore on a new phone (D-4)** are code.
- **A measured tap count** is build-phase.
- **N9** is human-blocked.

**Coverage:** each shark received 9 to 12 named screens tied to its open items, and each listed
every screen it opened. All eight opened their full set.

The Managing Partner opened these screens and checked every claim kept below against them:
- J2-01 and J2-02 (en)
- J8-03, J8-06, J8-08, J8-13, J8-16 (en)
- J8-18 (en and od)
- J11-05, J11-08 and J11-09 (en)
- J1-07 (en)
- NAV-02, NAV-03 (en)
- NAV-06 (en and od)

Where a ruling needed the logic behind a screen, it also read `prototype.html`.

**Coverage gap:** the Day closed body scrolls (by 656 px at en 1.0), so **no PNG shows the Premium
card or the app-lock offer on Day closed**. No shot shows an overage close either.

## Per-shark table (synthetic, role-played, 1-10; iteration 2 in brackets)

| Shark (archetype) | Screens opened | First impression | Flow | Fundable-grade design? | Still needs |
|---|---|---|---|---|---|
| shark-msme-fintech-vc | 12 | 8 (8) | 7 (7) | Yes on trust, conditional | Fix the weekday; Premium card on an empty period |
| shark-india-seed | 10 | 8 (8) | 8 (8) | Yes, conditional | A Premium card that is not "your data" |
| shark-tier2-fund | 11 | 8 (8) | 7 (7) | Yes, conditional | H13; a real ₹7,000 handset |
| shark-saas-micro | 9 | 7 (7) | 7 (7) | No, narrowly | A consistent Premium story |
| shark-unit-econ-hawk | 9 | 8 (8) | 8 (8) | **No** (iteration 2: yes) | Reports must agree with Day closed; a period withdrawal total |
| shark-moat-skeptic | 11 | 7 (7) | 7 (7) | No | Score the first blind count |
| shark-startup-odisha | 10 | 8 (8) | 8 (8) | Yes, conditional | H13; a measured tap count (build) |
| shark-capital-eff-hawk | 11 | 8 (8) | 8 (7) | Yes, conditional | A measured tap count (build) |

**Panel mean (synthetic, role-played):** first impression 7.8 (iteration 2: 7.8); flow 7.5
(iteration 2: 7.4).

**Fundable-grade design:** 5 yes, all conditional, and 3 no (iteration 2: 5 and 3). Unit-econ
moved from yes to no because of N15. Role-played numbers prove nothing; the objections below
decide the gate.

## Baseline and earlier objections (Managing Partner's ruling, checked against the pixels)

| # | Objection | Ruling | Evidence | Left, if any |
|---|---|---|---|---|
| O1 | Daily habit buried | RESOLVED | No change since iteration 2. | none |
| O2 | Trust copy overpromises | **RESOLVED (design)** | The "Book found" screen is rendered. It reads "14 entries, the last on 20 Nov (sample figures). This version cannot bring it back onto this phone yet." The restore button is disabled and labelled "Not available in this version" (`J1-07-book-found-en-s1.png`; od and hi match). | The capability itself is D-4 (code). |
| O3 | First run | RESOLVED (design) | `J1-01`, `J1-02`, `J1-09` (en) | The tap count is build-phase. |
| O4 | Vernacular at 2.0 | RESOLVED (design) | Six tiles are above the hero, and the hero is blind (`J2-01-today-od-s2.png`, `-hi-s2.png`). | N3 is a human test; copy is H13. |
| O5 | Free/Premium has no stage | **PARTLY** | The card now has a figure, a "(sample figure)" tag and the Plan page's price (`NAV-02-reports-week-en-s1.png`). **But it is a hard-coded "Your top seller this week: Rice 5 kg" under "A figure derived from your own closed days."** The free sale screen collects no items (`J2-03`). It still shows under "No closed days in this period." (`NAV-03-reports-last-month-en-s1.png`, also od and hi). It says "this week" on a month view. All 8 sharks raised it. | Show a figure the shop really has (for example, its best closed day), or say plainly "an example, not your data". Hide the card on an empty period, and match its wording to the period shown. |
| N1 | Book figure visible on Today | **RESOLVED** | The hero shows "In the box (by your book) · Show" by default (`J2-01-today-en-s1.png`). It shows "In the box now: count first" while a count is open (`J8-03`). The figure appears only after Show (`J2-02`). | Minor residual (moat-skeptic): "Came in / Went out" stays on the hero. Opening cash is not on Today, so the book figure cannot be read directly. Noted, not counted. |
| N5 | Lock offer above Premium | **PARTLY: fixed in source, not visible in any PNG** | `prototype.html` lines 670-671 render `premCard()` before `lockOffer`. No J8-18 shot reaches that part of the screen. | Render a scrolled Day closed shot. |
| N10 | Recounts free; the first blind count should be scored | **PARTLY** | Every count is kept and labelled "Earlier count" or "Used for the close" (`J8-08`, `J8-16`, `J8-18`). The scored count is the **last** one (decision 13), and the book figure is on screen before Count again (`J8-06` shows "By your book ₹5,900.00"). Correction: saas-micro and capital-eff read the shots as recount-until-match. In the shots the **earlier** count matched and the later count (₹5,850, short) is the one used. The objection stands as a rule, not as shown. | This is a CTO/Saket decision against decision 13. Either score the first blind count, or flag any count taken after the book was shown. |
| N11 | Profit label; no period withdrawals | **PARTLY** | The label "Sales minus expenses (estimate)" and its basis are on the face (`J8-16`, `J8-18`, `NAV-02`). Reports still has no "Money you took" total for the period (`NAV-02`). | Add the period's withdrawal line to Reports. |
| N12 | Refused state is ambiguous | **RESOLVED** | The sheet names the day, says "NOT in your book, so the figure in the box does not include it." and offers "Record it on today" (`J11-08-sync-sheet-refused-en-s1.png`). The figures agree across screens: Came in is ₹1,280 in J11-05, ₹1,190 in J11-08 (the ₹90 is out) and ₹1,280 in J11-09 (re-recorded). | See N16 for the weekday. |
| N13 | Premium copy contradicts the Plan page | **PARTLY** | The price line matches (`NAV-03` against `NAV-06`). The card still says "It is not a prediction" while the Plan page lists "Forecasts shown as estimates". It shows an item figure that only Premium's "Items per sale" could produce. | Use one wording on both screens, and show no item figure on the free tier. |
| N14 | UPI line reads as an instruction | **RESOLVED** | "UPI you confirmed today: ₹0.00." with the link "Compare with your UPI app" (`J8-06`, `J8-08`). | none |

## New objections, iteration 3 (each checked by the Managing Partner)

| # | Objection | Raised by | Evidence |
|---|---|---|---|
| N15 | **Reports disagrees with Day closed.** For the same single closed day, Day closed shows Sales ₹1,850.00, Expenses -₹150.00, Adjustment -₹50.00 and "Sales minus expenses (estimate) ₹1,650.00". Reports shows ₹1,700.00 with no adjustment line, while its own basis text says "plus any typed adjustments". The cause is in the prototype logic: a closed day is stored as `{sales, exp}` only (`prototype.html` line 812), and Reports computes sales minus expenses (line 626). | unit-econ | `J8-18-day-closed-en-s1.png` against `NAV-02-reports-week-en-s1.png` |
| N16 | **Wrong weekday.** The refused sheet reads "Thu 20 Nov". 20 Nov 2026 is a **Friday** (checked with `date`). The error appears in en, od and hi. | msme-fintech, tier2 | `J11-08-sync-sheet-refused-en-s1.png`, `-hi-s2.png` |
| N17 | Both shortfall reasons carry the same subtext: "Takes it off expected cash and off profit." Each names "profit", while every screen now says "estimate". Minor wording. | odisha, tier2, unit-econ | `J8-13-reason-screen-en-s1.png` |

**Corrections and rejections:**
- **"No overage reason" is rejected.** The source has "Chhutta: customer left the change" ("Adds it to expected cash and to profit") for an overage (`prototype.html` line 687). It is simply not rendered: this is a coverage gap, not a defect.
- **Tier2's "Odia digits in the Plan price" is corrected.** `NAV-06-plan-od-s1.png` shows Latin "99" drawn in Anek Odia. It reads like the Odia numeral ୨, which is the N3 effect itself and confirms that N3 belongs with the human test.

**Cosmetic, noted and not counted:**
- At 2.0, the lock banner fills the first screen of Day closed (`J8-18-*-s2`).
- "Money you took" wraps to three lines in od.
- The dashed refused entry under the re-recorded one in J11-09 could read as a duplicate.
- "Close" is clipped at hi 2.0 (J11-08).
- The "Nothing sent yet" chip on a new shop could read as a fault.
- The Expenses row shows an up arrow and a minus sign together.

## Not design problems (unchanged)

- **Usage evidence:** every shark still asks what share of pilot shops close the day 5 or more times a week by week 4.
- **Willingness to pay:** ₹99 / ₹799 is untested.
- **Moat:** a defensible edge beyond the count history is still not shown.
- **Build and human items:** D-1 and D-4 are code. The three scores need defined mathematics. H13 is human. Scheme terms must be re-verified, and no amount is quoted.

## Gate verdict

**Are all design-fixable objections resolved? No.**

Resolved: O1, O2 (design), O3 (design), O4 (design), N1, N12, N14, plus iteration 2's N2, N4, N6,
N7 and N8. N3 is moved to a human test.

Still open and design-fixable:
1. **O5 / N13.** The Premium card shows a hard-coded item figure that is presented as the shop's own. It appears on empty periods, and its period and wording are inconsistent.
2. **N15.** Reports leaves out typed adjustments: ₹1,700 against ₹1,650 for the same day.
3. **N16.** The weekday is wrong in the refused sheet.
4. **N11.** Reports has no period total for money the owner took.
5. **N10.** Choose which count is scored. This needs a decision against decision 13.
6. **N5.** Fixed in source; it needs a scrolled Day closed shot to be verified. Render an overage close as well.
7. **N17.** Reason subtext wording (minor).

Re-run the same eight archetypes after iteration 4, with the same rules: every shark lists every
screen it opened, and the render includes scrolled Day closed shots.
