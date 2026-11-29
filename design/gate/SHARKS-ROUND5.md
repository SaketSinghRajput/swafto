# Phase 4 design gate, round 5 · Synthetic shark panel on the redesign prototype

> **This is a design stress test, not an investment verdict.** The eight sharks are investor
> archetypes (`~/.claude/agents/shark-*.md`). Each ran as its own agent on 2026-11-21, and the
> Managing Partner chaired. They are not real investors. **Every score below is synthetic and
> role-played. None was measured.** Do not compare these scores with any measured figure or
> write them into `BENCHMARKS.md`. The shark view is **advisory** to the gate (PLAN.md decision 17).

**What was judged:** the round 5b render, 390 PNGs in `design/proposals/shots/`, against
`SHARKS-ITER4.md`. It is one seeded story computed by the real engine (PLAN.md decisions 18-19;
`RENDERING-FIXES.md` rounds 5/5b report 3,543 cross-screen comparisons with 0 mismatches. That is
reported, not re-run here). Out of scope: N3 (Odia digits; human test), D-1, D-4, O-10 (build).

**Instrument changed.** Every shark ran on **haiku**, as its upgraded agent definition specifies.
Iterations 1-3 recorded sonnet. Iteration 4 did not record its model. So round 5 scores are not
comparable with iteration 4's 6.8 / 6.3.

**Verdict files:** `design/gate/round5/<shark>.md`. The sharks' tool rules bar report files, so
each one handed back text and the Managing Partner saved it.

## Per-shark table (synthetic, role-played, 1-10)

| Shark | Screens opened | First impression | Flow | Fundable-grade design? |
|---|---|---|---|---|
| shark-msme-fintech-vc | 36 | 6 | 6 | No |
| shark-india-seed | 32 | 6 | 6 | No |
| shark-tier2-fund | 35 | 6 | 7 | No |
| shark-saas-micro | 33 | 7 | 6 | Not yet |
| shark-unit-econ-hawk | 36 | 7 | 6 | No |
| shark-moat-skeptic | 40 | 6 | 5 | No |
| shark-startup-odisha | 42 | 7 | 6 | No |
| shark-capital-eff-hawk | 36 | 6 | 5 | No |

**Panel mean (synthetic, role-played):** first impression 6.4, flow 5.9. **Fundable-grade: 0 of 8.**
**Coverage:** each shark was given about 30 screens. Every shark opened every screen tied to every
open item. The Managing Partner opened J8-06, J8-11, J8-14 to J8-17, J9-03, J9-05, J9-07, NAV-02 to
NAV-06, NAV-08 to NAV-11, NAV-15, NAV-16, J1-07 and J1-08 (en, 1.0), and re-added every figure
used below.

## Open items (Managing Partner's ruling from the pixels)

| # | Ruling | Evidence |
|---|---|---|
| N18 / N15 | **RESOLVED** (8 of 8 agree) | Sat 21 Nov reads the same on J8-14, J8-16, J8-17, NAV-03, NAV-04 and NAV-06: counted ₹5,850.00, book ₹5,900.00, "Short by ₹50.00 · Fake note received", estimated profit ₹1,800.00. Checked by hand: 2,000 − 150 − 50 = 1,800, and 5,000 + 1,050 − 150 = 5,900. Past-days rows sum to the week's sales (₹12,000) and money out (₹6,820). |
| N19 | **PARTLY** (8 of 8) | NAV-02 now carries the supplier-payment sentence, but it bridges no figure: 12,000 − 6,820 = 5,180 against a profit of ₹7,150. On NAV-05 (custom range), 18,700 − 7,570 = 11,130 against ₹10,900, a gap in the opposite direction with no line explaining it. Fix: show Purchases and Paid to suppliers totals on the period card. |
| O2 / N20 | **PARTLY** | J1-07's button now reads "Get help" (fixed), but the lead still says "This phone shows nothing until it is restored." On J1-08 the only content is "Not yet published…" and Back. The missing contact is H6 (a human item: name the grievance officer), so it is not design. The "restored" line is design. |
| N17 | **RESOLVED** | J8-11: "Takes it off the cash you should have." |
| N21 | **RESOLVED** | NAV-16: "After a few closed days, one figure from your own days will show here." |
| N22 | **RESOLVED** | J8-17 and NAV-04 show one adjustment row, plus a labelled profit sentence. india-seed's PARTLY is rejected: that sentence is the specified labelling. |

## New objections (each checked against the pixels)

- **Accepted, design-fixable:**
  1. **N23:** J8-11 says "Nothing is adjusted", yet NAV-08 reads "Estimated profit includes +₹20.00 left unexplained". The copy contradicts profit. Raised by moat, msme, india-seed, cap-eff, odisha and unit-econ. Including the ₹20 in profit is decision 19. The wording is the defect.
  2. **N24:** J9-03 shows "Tap an entry to cancel or correct it." under "Today is closed." Raised by tier2, moat and saas.
  3. **N25:** the correction wording. J9-07 reads "Correction posted for Sat 21 Nov." but the entry sits on Sun 22. NAV-09 names no entry or amount. Raised by saas, odisha and msme.
- **Accepted, cosmetic:**
  - J8-06 shows "Difference -₹50.00" and "Short by ₹50.00." on one card.
  - The J9-03 hero gives no reason.
  - "Custom" wraps at 2.0.
  - **MP-found:** NAV-16, a preset view, shows "This week, 15–21 Nov · No closed days" in the same week that has 7 closed days.
- **Rejected or not counted:**
  - unit-econ's "two incompatible explanations": J9-05's button says "Type an amount to add". Placing the correction on a later day is O-10, out of scope.
  - moat's "Fake note absorbs every short day": only two seeded days, so this is a story artefact.
  - msme's claim that "Forecasts" contradicts "not a prediction": the same ruling as N13 in iteration 4.
  - The best-day figure on free Reports (saas, india-seed) is pricing.
  - "Start a new book" hiding udhar is D-4.

## Not design (unchanged)

There are zero pilot shops. The ₹99 / ₹799 price is untested. No moat is shown. All 8 sharks ask
the same question: what share of pilot shops close the day 5 or more times a week by week 4?

## Verdict

**Design-fixable items are not all closed. The render-consistency defect is gone.**
- Still to fix:
  - N19: put figure lines on the period card.
  - O2: remove "until it is restored".
  - N23, N24 and N25: copy.
- No new decision is needed, except the definition of the purchases line.
- The shark view is advisory. The gate itself is decided under decision 17.
