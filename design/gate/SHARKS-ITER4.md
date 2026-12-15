# Phase 4 design gate, iteration 4 · Synthetic shark panel on the redesign prototype

> **This is a design stress test, not an investment verdict.** The eight "sharks" are investor
> archetypes (`.claude/agents/shark-*.md`). Each one ran as its own agent on 2026-11-21, and the
> Managing Partner chaired. They are not real investors. Nothing here is real interest, an offer
> or a valuation. **Every score below is synthetic and role-played. None was measured.** Do not
> compare these scores with any measured figure, and do not write them into `BENCHMARKS.md`.

**What was judged:** the iteration 4 render of `design/proposals/prototype.html`: 369 PNGs in
`design/proposals/shots/`. It was judged against `SHARKS-ITER3.md`. The changes are in
`RENDERING-FIXES.md` ("Iteration 4") and `PLAN.md` decision 14.

**Scope:**
- **N3 (Odia digits)** stays "moved to human test" (decision 12).
- **Queue resume (D-1) and restore (D-4)** are code.
- **H13 and a measured tap count** are human and build items.

**Coverage:** every shark received one shared brief and listed every screen it opened. The
counts were 22 to 27 PNGs each. All eight opened the full set for every open item.

The Managing Partner opened these screens:
- J8-08, J8-13, J8-18 (en at 1.0 and 2.0), J8-19 and J8-20
- NAV-02, NAV-03, NAV-04, NAV-05, NAV-06 and NAV-10
- J11-08 and J1-07

All are en at 1.0 unless stated. The Managing Partner also read the logic behind them in
`prototype.html` and `render-shots.mjs`.

## Per-shark table (synthetic, role-played, 1-10; iteration 3 in brackets)

| Shark (archetype) | Screens opened | First impression | Flow | Fundable-grade design? | Still needs |
|---|---|---|---|---|---|
| shark-msme-fintech-vc | 23 | 7 (8) | 7 (7) | No (iteration 3: yes) | One cash result per closed day |
| shark-india-seed | 23 | 7 (8) | 7 (8) | No (iteration 3: yes) | Same; Premium shows nothing the free tier lacks |
| shark-tier2-fund | 27 | 7 (8) | 5 (7) | No (iteration 3: yes) | Same; ₹50 adjustment listed twice |
| shark-saas-micro | 23 | 7 (7) | 7 (7) | No, narrowly | Same; period profit must reconcile |
| shark-unit-econ-hawk | 22 | 6 (8) | 6 (8) | No | Same; ₹850 profit gap |
| shark-moat-skeptic | 25 | 6 (7) | 6 (7) | No | Same; Book found button |
| shark-startup-odisha | 27 | 7 (8) | 7 (8) | No (iteration 3: yes) | Same |
| shark-capital-eff-hawk | 27 | 7 (8) | 5 (8) | No (iteration 3: yes) | Same; new Reports surfaces are heavier at 2.0 |

**Panel mean (synthetic, role-played):** first impression 6.8 (iteration 3: 7.8); flow 6.3 (7.5).
**Fundable-grade design:** 0 of 8 (iteration 3: 5). All eight gave the same reason: Sat 21 Nov
reads "Short by ₹50.00" on Day closed and "It matches" / "Matched" in Reports. As shown below, that
contradiction comes from the render script, not from the app logic. It still decides this round,
because the shot set is the evidence.

## Earlier objections (Managing Partner's ruling, checked against the pixels)

| # | Objection | Ruling | Evidence | Left, if any |
|---|---|---|---|---|
| O2 | Trust copy overpromises | **PARTLY (regressed)** | The primary teal button on `J1-07-book-found-en-s1` reads "Get help to restore my book", directly under "This version cannot bring it back onto this phone yet." In iteration 3 the button was the disabled "Not available in this version". Five sharks raised it. | Label it "Get help" (the string already exists as `bfHelp`) or name the channel. Do not say "restore" on an action that cannot restore. |
| O5 | Premium card hard-coded, shown on empty periods | **RESOLVED** | `J8-20` (en, od, hi) reads "Your best day so far: Thu 19 Nov, sales ₹2,600.00". The figure is computed from the shop's closed days (`premCard`, lines 725-730), and it matches the Thu 19 Nov row in `NAV-03`. The card is gone from Reports. The empty state is honest (`NAV-10`). | Copy residual: see N21. Not design: india-seed notes the best-day figure is already free in Past days, so the preview shows no Premium-only value. That is a pricing question. |
| N5 | Lock offer below Premium | **RESOLVED** | `J8-18-day-closed-en-s1`: "Protect your book with your phone's lock." sits below the Premium preview row. | At 2.0 it is below the first screen. Acceptable. |
| N10 | Which count is scored | **RESOLVED (rule and close)** | Decision 14 is on screen. `J8-08`: "Used for the close ₹5,850.00 · Recount ₹5,900.00". `J8-18`: "Short by ₹50.00". The stored record uses `counts[0]` (lines 489 and 985). | No shot shows this day in Day detail or Past days. See N18. |
| N11 | No period withdrawal total | **RESOLVED** | `NAV-02`, `NAV-05`: "Money you took -₹1,500.00". This equals ₹1,000 (Fri) plus ₹500 (Mon) in the seed. | Cosmetic: the sign is "-₹1,500.00" on the period view but "₹0.00" on the day view. |
| N13 | Premium copy contradicts Plan page | **RESOLVED** | The price line matches (`J8-20`, `NAV-09`, `NAV-10`). The card now shows a past fact, so "It is not a prediction" is true of it. The Plan page's "Forecasts shown as estimates" describes a paid feature, not this figure. Five sharks read these as a contradiction; the Managing Partner does not. | none |
| N15 | Reports omits typed adjustments | **PARTLY: fixed in logic, not shown for the same day** | One `calc()` now serves every screen, adjustments included (lines 494-511). Pixel proof is in `NAV-02`: week profit ₹10,130 = sales ₹10,700 − expenses ₹520 − the Fri 20 Nov fake-note adjustment ₹50. Reports for the short-closed Sat 21 Nov is not rendered (see N18). | Render it. |
| N16 | Wrong weekday | **RESOLVED** | `J11-08` reads "Fri 20 Nov" (en), "शुक्र 20 नवंबर" (hi) and "ଶୁକ୍ର 20 ନଭେମ୍ବର" (od). Weekdays are computed from the date (line 535). NAV-03 runs Sun 15 to Sat 21, which matches 2026. | Delete the stale unused Thursday strings (lines 268, 345, 420; msme-fintech). |
| N17 | Reason subtext says "profit" | **OPEN (minor)** | `J8-13-reason-screen-en-s1`: both shortfall reasons still read "Takes it off expected cash and off profit." | Use "estimated profit", or name the cash effect only. |

## New objections, iteration 4 (each checked by the Managing Partner)

| # | Objection | Raised by | Ruling and evidence |
|---|---|---|---|
| N18 | **Same date, two records.** On Day closed (`J8-18`, `J8-19`), Sat 21 Nov reads: counted ₹5,850, short ₹50, adjustment -₹50, profit ₹1,650. In Reports (`NAV-03`, `NAV-04`, `NAV-06`) it reads: counted ₹5,900, "It matches", profit ₹1,700. | all 8 | **Accepted as a render defect. Rejected as a logic defect.** The NAV shots run `confirmed()` (`render-shots.mjs` line 23), a separate session that types ₹5,900 as the first count. It is also dated 21 Nov. The record stores the first count and the adjustments (line 985). The sharks' reading "the read side uses the recount" is wrong. But the shot set shows one day two ways, and any reviewer will read it that way. Fix: drive the NAV shots from the J8 short-close session (or the line 1035 preset), so Sat 21 Nov shows ₹5,850, short ₹50 and profit ₹1,650 everywhere. |
| N19 | **Period profit does not reconcile on the face.** `NAV-02` shows Sales ₹10,700, Money out -₹1,420 and Estimated profit ₹10,130. Sales minus money out is ₹9,280. | all 8 (also found by the MP) | **Accepted.** The ₹850 gap is ₹900 of supplier payments that Money out counts and profit does not, less the ₹50 adjustment. `NAV-04` says "What you bought is taken off instead" next to "Purchases ₹0.00". Fix: split Money out into Expenses and Paid to suppliers, or add a bridge line. The engine definition of purchases versus supplier payments is a CTO question. |
| N20 | Book found button promises restore | moat, india-seed, saas, odisha, cap-eff | Accepted; recorded under O2. |
| N21 | The empty Premium state says "After your first closed day…" on a screen that is a closed day (`NAV-10`, en and od). | 7 of 8 | **Accepted (minor).** The card reads only history, so a first close never counts (`premempty`, line 1037; `premCard`, lines 727-730). Reword it ("After a few closed days…"), or count the day just closed. |
| N22 | The ₹50 adjustment appears twice in Day closed Details: "Adjustment: Fake note received -₹50.00" and "Adjustment -₹50.00" (`J8-19`). It can read as ₹100. | tier2 | **Accepted (minor).** Show it once, or label the second line as its effect on profit. |

**Cosmetic, noted and not counted:**
- A down arrow on money in ("Came in ↓ +₹1,050", `J8-08`; "Cash sale ↓ +₹90", `J11-08`).
- The Fri 20 Nov row header is cut off in `NAV-03`.
- The custom From/To pickers wrap awkwardly (`NAV-05`).
- At 2.0 the period tabs wrap and the lock row falls below the fold (cap-eff).

## Not design problems (unchanged)

- **Usage:** what share of pilot shops close the day 5 or more times a week by week 4.
- **Willingness to pay:** ₹99 / ₹799 is untested.
- **Moat:** nothing is shown beyond the count history.
- **Code and human items:** D-1 and D-4 are code. The three scores need defined mathematics. H13 is human.
- **Capital efficiency (cap-eff):** the new Reports surfaces (Past days, Day detail, 366-day custom range) are build spend before any evidence of use. Consider folding Day detail into Details.

## Gate verdict

**Are all design-fixable objections resolved? No.**

Resolved this round: O5, N5, N10, N11, N13 and N16. Earlier resolved items stand: O1, O3, O4,
N1, N2, N4, N6, N7, N8, N12 and N14. N3 is moved to a human test.

Still open and design-fixable:
1. **N18 / N15.** Render Reports, Past days and Day detail from the short-close session. Sat 21 Nov must show one count, one result and one profit on every screen.
2. **N19.** Make period profit reconcile on the face (split Money out, or add a bridge line).
3. **O2 / N20.** The Book found button must not say "restore".
4. **N17, N21, N22.** Copy and duplicate-line fixes (minor).

None of these needs a new decision except N19's definition of purchases. All are render or copy
changes. Re-run the same eight archetypes on that render, with the same rules.
