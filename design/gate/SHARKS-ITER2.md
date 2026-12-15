# Phase 4 design gate, iteration 2 · Synthetic shark panel on the redesign prototype

> **This is a design stress test. It is not an investment verdict.** The eight "sharks" are
> investor archetypes (`.claude/agents/shark-*.md`). Each was run as its own agent on 2026-11-21,
> and the Managing Partner chaired the panel. They are not real investors. Nothing here is real
> interest, an offer, a cheque or a valuation. **Every score below is synthetic and role-played.
> None was measured.** No score may be compared with a measured figure or written into
> `BENCHMARKS.md`.

**What was judged:** the iteration 2 render of `design/proposals/prototype.html`, which is 288 PNGs
in `design/proposals/shots/` (frame 360x800; en, od and hi; scale 1.0 and 2.0; Anek fonts
embedded). It was judged against `SHARKS-ITER1.md`. The changes are listed in
`RENDERING-FIXES.md` under "Iteration 2". Decisions 11 and 12 of `PLAN.md` apply.

**Scope:**
- **N3 (Odia digits) is moved to a human test** (decision 12): a native-reader test (H13) and the
  five-shopkeeper sessions. It is recorded here as moved, not as open.
- D-1 (queue resume), D-4 (restore on a new phone) and a measured first-run tap count are
  build-phase.
- N9 (buying is not open) is human-blocked (Play Billing).

**Coverage:** each shark was given 8 to 12 named screens, and each listed every screen it opened.
All eight opened their whole set. A "not judged" means the screen was outside that shark's set.
The Managing Partner opened the following screens and checked every claim kept below against
them: J2-01 (en s1, od s2), J8-01, J8-03, J8-06, J8-07, J8-08, J8-09, J8-13, J8-14 (en, od),
J9-03, J11-05 (hi s2), J11-08, NAV-02, NAV-03, NAV-06 (en) and J1-01 (od). Where a shark was
wrong, the correction is noted.

## Per-shark table (synthetic, role-played, 1-10; iteration 1 in brackets)

| Shark (archetype) | Screens opened | First impression | Flow | Fundable-grade design? | Still needs |
|---|---|---|---|---|---|
| shark-msme-fintech-vc | 12 | 8 (7) | 7 (8) | No overall (yes on trust) | Premium preview with the shop's figures; a clearer refused state |
| shark-india-seed | 10 | 8 (7) | 8 (7) | Yes, conditional | Premium preview with the shop's figures |
| shark-tier2-fund | 10 | 8 (7) | 7 (7) | Yes | H13 review; a real ₹7,000 handset |
| shark-saas-micro | 8 | 7 (7) | 7 (6) | No | Preview from a real closed day, above the lock offer |
| shark-unit-econ-hawk | 9 | 8 (7) | 8 (7) | Yes, narrowly | An honest profit label; withdrawals shown in Reports |
| shark-moat-skeptic | 11 | 7 (7) | 7 (7) | No | Book figure hidden on Today by default; recounts limited or scored |
| shark-startup-odisha | 8 | 8 (8) | 8 (7) | Yes, conditional | H13 review; a measured tap count (build) |
| shark-capital-eff-hawk | 11 | 8 (7) | 7 (7) | Yes, conditional | A measured tap count, D-1 and D-4 (build) |

Panel mean (synthetic, role-played): **first impression 7.8 (iteration 1: 7.1), flow 7.4
(iteration 1: 7.0).** Fundable-grade design: 5 yes (3 of them conditional or narrow) and 3 no
(iteration 1: 4 and 4). Role-played numbers prove nothing. The gate is decided on the objections
below.

## Baseline objections (Managing Partner's ruling, checked against the pixels)

| # | Objection | Ruling | Evidence | Left, if any |
|---|---|---|---|---|
| O1 | Daily habit buried | **RESOLVED** | All six tiles, including "Money you took", are above the fold at 1.0 (`J2-01-today-en-s1.png`). At 2.0 they sit above the hero (`J2-01-today-od-s2.png`). Today shows the last count's result: "Last cash check: ✓ It matches." (`J9-03-closed-today-locked-en-s1.png`). Four sharks said "no last result". They only saw days with no count yet, where "not counted today" is correct. | none |
| O2 | Trust copy overpromises | **PARTLY** | The wording is honest in every sync state (`J11-02`, `J11-05`, `J11-06`, `J11-08`). | The "Book found" sign-in screen is still not rendered: the string exists in prototype.html line 230, but there is no shot. The refused state needs clarity (N12). The capability is build work (D-1, D-4). |
| O3 | First run long, silent splash | **RESOLVED (design)** | The splash says what the app is and asks for the language (`J1-01-splash-language-od-s1.png`). Consent is one screen. The business-day Change works (`J1-10-bizday-changed-en-s1.png`). The app-lock offer moved to Day closed. | The tap count must be measured on the built app (build-phase). |
| O4 | Vernacular breaks at 2.0, contrast | **RESOLVED (design)** | Glyphs are intact at 2.0, and the tiles are in view in od and hi (`J2-01-today-od-s2.png`, `J11-05-server-refusing-hi-s2.png`). N2 and N7 are fixed. | N3 is moved to a human test. Copy correctness is H13 (human). |
| O5 | Free/Premium has no stage | **PARTLY** | The Plan page is honest (`NAV-06-plan-en-s1.png`). The Reports double count is fixed. | The preview is still one fixed sentence with no figure from the shop (`J8-14-day-closed-en-s1.png`; `premPrev`, prototype.html line 224). It still sits below the lock offer (N5) and still shows on an empty period (`NAV-03-reports-last-month-en-s1.png`). It contradicts the Plan page (N13). Startup-odisha read the Odia card as "nothing yet". It is not: it is the same fixed sentence. |

## Iteration 1 new objections

| # | Ruling | Evidence |
|---|---|---|
| N1 blind count | **PARTLY** | The hero is masked while a count is open (`J8-03-today-count-open-en-s1.png`), and the day-close checklist and count screens show no book figure (`J8-01`, `J8-02`, `J8-07`). **But Today shows "In the box now ₹5,900.00" by default (`J2-01-today-en-s1.png`), one tap before the count.** Decision 11 (O-1) masks only while a count is open, so the moat-skeptic's objection stands. msme-fintech's "RESOLVED" is overruled: it did not open the count screens. |
| N2 Today at 2.0 | **RESOLVED** | Six tiles and Close the day are in view in en, od and hi (`J2-01-today-*-s2.png`). The script assertion holds 27 of 27 (`shots/TILES-IN-VIEW.md`). |
| N3 Odia digits | **Moved to human test** | Decision 12. Not counted in this gate. |
| N4 Reports double count | **RESOLVED** | One card, "Closed days: 1", ₹1,850 (`NAV-02-reports-week-en-s1.png`). |
| N5 Lock offer above Premium | **OPEN** | It is unchanged (`J8-14-day-closed-en-s1.png`, `-od-s1.png`). 5 sharks. |
| N6 Supplier note | **RESOLVED** | "…on this phone. Shows as an advance." with Why? and Cancel this entry (`J6-03-pay-supplier-saved-en-s1.png`; the Odia note ends in "।"). |
| N7 English leaks | **RESOLVED** | The badge, dates and ₹ are localised (`J8-14-day-closed-od-s1.png`, `J11-05-server-refusing-hi-s2.png`, `NAV-06-plan-en-s1.png`). The Latin "DRAFT" badge on the splash (`J1-01-splash-language-od-s1.png`) is a status marker. Cosmetic. |
| N8 Count again not blind | **RESOLVED** | The recount screen is blind (`J8-07-count-again-empty-en-s1.png`), and every count is kept ("Counts so far: ₹5,850.00, ₹5,900.00", `J8-08-count-again-result-en-s1.png`). |
| N9 Dead buy button | Human-blocked | Play Billing (R4). |

## New objections, iteration 2 (each checked by the Managing Partner)

| # | Objection | Raised by | Screenshot |
|---|---|---|---|
| N10 | **Recounts are free and unlimited.** After "Short by ₹50.00" the book figure is on screen, and the shopkeeper can recount until it matches. The second count in the shots equals the book exactly. Nothing marks which count is scored. Cash Confidence needs the first blind count to be the recorded one, with later counts shown as recounts. | moat-skeptic | `J8-06-count-result-after-save-en-s1.png`, `J8-08-count-again-result-en-s1.png` |
| N11 | **"Estimated profit" reads as profit but leaves out supplier payments and goods cost.** The basis sheet says so (₹1,700 on ₹1,850 of sales), but the label invites misreading. Reports shows no "Taken by you" total for the period. | unit-econ | `J8-13-review-basis-sheet-en-s1.png`, `NAV-02-reports-week-en-s1.png` |
| N12 | **The refused state is ambiguous.** It says "that business day is already closed" but does not name the day. It does not say whether the refused ₹90 is in "In the box now ₹6,130.00". It does not say what "Post a correction in your current business day" will post. | msme-fintech | `J11-08-sync-sheet-refused-en-s1.png` |
| N13 | **The Premium copy contradicts itself.** The card says "Nothing is predicted for you". The Plan page lists "Forecasts shown as estimates". The card also promises item insight that the 5-tap sale does not collect. | saas-micro, unit-econ | `J8-14-day-closed-en-s1.png` against `NAV-06-plan-en-s1.png` |
| N14 | "Check the UPI app, then count again, or continue." leans toward instruction. CLAUDE.md allows an observation to review, not an instruction to act. Minor wording. | moat-skeptic, msme-fintech | `J8-06-count-result-after-save-en-s1.png` |

Cosmetic, noted and not counted:
- "Taken by you ₹0.00" with an arrow (J8-13, J8-14, already known).
- At od 2.0, the hero card's lower edge sits under the Close bar. It scrolls (`J2-01-today-od-s2.png`).
- "Nothing sent yet" on a new shop could read as a fault (J1-11).
- The business-day row wraps (J1-07).

Rejected:
- "Mode and supplier reset after every supplier payment" is decision 11 (O-3). It is a per-entry cost, not an objection.

## Not design problems (unchanged from iteration 1)

- There is no usage evidence. Every shark asked the same question: what share of pilot shops close the
  day 5 or more times a week by week 4?
- Willingness to pay ₹99 / ₹799 is untested (R4-HA7). No channel or acquisition cost (CAC) has been named.
- The moat beyond an honest count is a strategy question.
- D-1 and D-4 are build work. Premium readiness is human-blocked (R4-HA1 to HA7). The three scores
  need defined mathematics.
- Odia and Hindi copy correctness is H13. Nothing is marked reviewed.
- Scheme eligibility must be re-verified. No amount is quoted.

## Gate verdict

**Are all design-fixable objections resolved? No.**

Resolved: O1, O3 (design), O4 (design), N2, N4, N6, N7, N8. N3 is moved to a human test.

Still open and design-fixable:
1. **O5 / N5 / N13.** The Premium preview needs the shop's own figures or an honest "nothing to
   preview yet". It should sit above the lock offer, stay off empty periods, and use copy
   consistent with the Plan page.
2. **N1.** The book figure is visible on Today by default. This needs an extension of decision 11:
   hide the box figure until today's first count is saved, or behind Details.
3. **N10.** Score the first blind count and label later counts as recounts.
4. **O2 / N12.** Render "Book found". Make the refused state name the day, the figure and the
   action.
5. **N11.** Rename "Estimated profit" (for example "Sales minus expenses"). Show the period's
   withdrawals in Reports.
6. **N14.** Reword "Check the UPI app…" as an observation.

Re-run the same eight archetypes after iteration 3, with the same rule that every shark lists
every screen it opened.
