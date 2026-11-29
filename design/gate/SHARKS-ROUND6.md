# Phase 4 design gate, round 6 · Synthetic shark panel on the redesign prototype

> **This is a design stress test, not an investment verdict.** The eight sharks are investor
> archetypes (`~/.claude/agents/shark-*.md`). They are not real investors. Each ran as its own agent
> on 2026-11-27, with the Managing Partner chairing. **Every score below is synthetic and
> role-played. None of it was measured.** Do not compare these scores with any measured figure, and do
> not write them into `BENCHMARKS.md`. The shark view is advisory to the gate (PLAN.md decision 17).

**What was judged:** the round 6 render. That is 429 PNGs in `design/proposals/shots/`, judged
against `SHARKS-ROUND5.md` and `RENDERING-FIXES.md` round 6 (items 1 to 4 and the final render).
Out of scope: N3 (Odia digits), D-1, D-4 (restore), O-10 (the correction is posted on the next
day), H6 (the grievance officer) and H13 (the hi/od copy).

**Instrument:** all 8 sharks ran on **sonnet**, passed explicitly as `model: "sonnet"` (PLAN.md
decision 20). **Instrument changed versus round 5**, which ran haiku, so round 6 scores are not
comparable with round 5's 6.4 / 5.9. Rounds 1 to 3 recorded sonnet. Iteration 4 did not record its
model. The brief also changed: each shark got 31 to 33 named screens tied to the open items, plus
3 to 5 thesis screens.

**Verdict files:** `design/gate/round6/<shark>.md`. Each shark wrote its own file this round.

## Per-shark table (synthetic, role-played, 1-10)

| Shark | Screens given / opened | First impression | Flow | Fundable-grade design? |
|---|---|---|---|---|
| shark-msme-fintech-vc | 31 / 31 | 6 | 6 | Yes (design only) |
| shark-india-seed | 31 / 31 | 7 | 7 | Yes (design only) |
| shark-tier2-fund | 32 / 32 | 7 | 7 | Yes (design only) |
| shark-saas-micro | 31 / 31 | 6 | 7 | No (the paid surface) |
| shark-unit-econ-hawk | 31 / 31 | 7 | 7 | Yes |
| shark-moat-skeptic | 31 / 31 | 6 | 6 | No (marginal; moat) |
| shark-startup-odisha | 33 / 33 | 7 | 7 | Yes (design only) |
| shark-capital-eff-hawk | 31 / 31 | 7 | 6 | Yes (design only) |

**Synthetic means:** first impression 6.6, flow 6.6. Six of 8 sharks called the design fundable-grade.
These are shown for the record only and are not averaged into the verdict. The sharks share one
model, so their agreement is weak evidence. The Managing Partner opened 27 screens, including
every screen behind every objection kept below, and re-added every bridge.

## Open items (Managing Partner's ruling from the pixels)

| # | Ruling | Evidence |
|---|---|---|
| N19 | **RESOLVED** (8 of 8) | The Reports card is now a bridge, and every bridge re-adds by hand. NAV-02 / NAV-17 week: 12,000 − 4,400 − 1,020 − 50 + 20 = ₹6,550.00. NAV-05 1–21 Nov: 18,700 − 6,900 − 1,270 − 250 + 20 = ₹10,300.00. NAV-18 14–19 Nov: 12,100 − 800 − 800 − 200 + 20 = ₹10,320.00. NAV-06 / J8-17 / NAV-04 Sat 21: 2,000 − 600 − 150 − 50 + 0 = ₹1,200.00. NAV-08 Thu 19: 2,400 − 0 − 150 + 20 = ₹2,270.00. "Money you took … Not in profit" is boxed outside the sum. The residual is filed as the new item N26. |
| O2 | **OPEN** (unchanged from round 5) | J1-07 en s1 still reads "This phone shows nothing until it is restored." Round 6 did not touch it (RENDERING-FIXES lists it under round 5's leftovers). Five sharks said PARTLY and cap-eff said OPEN. The line is word-for-word unchanged, so it is OPEN. odisha, tier2 and unit-econ quoted only the body's "yet", but the defect is the lead line. |
| N23 | **RESOLVED** (8 of 8) | J8-11: "The cash is not adjusted. The difference stays in the record as unexplained and is counted in Estimated profit." NAV-08 agrees with "+₹20.00" in the bridge. |
| N24 | **RESOLVED** (8 of 8) | J9-03: "Today is closed." over "Tap an entry to add what was missed." |
| N25 | **RESOLVED** (8 of 8) | J9-07: "This entry ₹600.00 → ₹750.00 (+₹150.00)" and "Sat 21 Nov stays closed and does not change." J9-08: "Correction posted on Sun 22 Nov: +₹150.00 to Purchase · On credit, Sat 21 Nov 09:52." NAV-09 names the entry and the amount. |
| NAV-16 | **RESOLVED** | NAV-16 is now the story week, which has closed days ("Sun 15 Nov … Matched"). "No closed days" is gone. The empty state is no longer reached by any render step, which is a stated coverage gap. |
| Purchase entry (new) | **RESOLVED**, with copy nits | J8-01 shows "6 of 9 steps" and "Purchases 1 · ₹600.00". J8-19 shows the supplier row only on credit. J8-21: "Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer." Rejected: having no preselected mode (tier2, india-seed) is the no-inference rule. The disabled "Choose Cash, UPI or On credit" after Save (tier2) is the specified reset. Kept as cosmetic: J8-19 "Choose a person first" should say supplier (india-seed, saas), and the mode strip reflows from one row to two on choosing (cap-eff, moat). |

## New objections (each checked against the pixels)

**Accepted, design-fixable:**
1. **N26 · the supplier-payment copy is false in this story.** J6-03 reads "Saved ₹300.00 to Mahesh Traders. It is money paid before you buy." Yet J9-04 and J9-07 show a ₹600.00 purchase on credit from Mahesh Traders that the shop owes. The cause is at `prototype.html` line 2322 (`if(k==="supplier")msg=t("savedSup",…)`): the "paid before you buy" line is shown on every supplier payment, with no check of what is owed. It became false when round 6 item 1 added the credit purchase. Raised by unit-econ, cap-eff and msme. **This is the most serious finding, because it is a false statement about the user's money.**
2. **N27 · suppliers you owe appear nowhere.** NAV-01 Ledger lists only "Sunita Das owes ₹850.00" and "Ramesh Patra owes ₹1,100.00". J8-21 saves "owed to Biswal Wholesale", and no screen I opened shows that balance afterwards. Raised by msme and moat. The fix may need a scope decision, because round 6 created payables with no surface to show them.
3. **N28 · "Money out" sits beside the bridge without being tied to it.** On NAV-03 the week's Past-days "Money out" rows sum to ₹6,820.00 (150 + 3,220 + 150 + 2,100 + 200 + 920 + 80, re-added). On the card, Purchases plus Expenses is ₹5,420.00. The only bridge between them is the sentence "Supplier payments settle what you owed. They are not in profit.", which gives no figure. J8-17 / NAV-04 show "Money out -₹150.00" above "Purchases -₹600.00" on one screen. Raised by unit-econ, cap-eff and moat. The fix is to name the supplier-payment total, or relabel Money out as cash and UPI paid out.
4. **The sign of "Money you took".** NAV-09 shows "-₹2,000.00" in the summary and "₹2,000.00" in the bridge box. This repeats the risk RENDERING-FIXES flagged itself. Raised by odisha, msme, saas and cap-eff.

**Accepted, cosmetic:**
- J8-15 and J8-17 show the "Details" chevron pointing down while the content is open below it (india-seed, cap-eff).
- At hi and od 2.0, J9-07's "Cash by your book" row and the "stays closed" line sit below the fold, under the pinned buttons. This is a scroll, not a clip (the render check passed), but the reassurance line is the first thing to leave view (tier2, odisha).
- NAV-06 (Day) shows "Sat 21 Nov" four times and Sales twice (cap-eff). Deleting the Day tab is a scope call, not a fix.

**Rejected or not counted:**
- moat, "a wrongly overstated entry cannot be corrected downward" (J9-04): this is the additive-only rule (D1 and the O-5 decision), not design.
- moat, "₹600→₹750 reads as an edit": the next line says the day "stays closed and does not change". Not counted.
- tier2, "୨ ମଧ୍ୟରୁ 6 ଧାପ mixes digit scripts" (J2-01 od): this is the Latin 9 in Anek Odia, which is exactly N3 (it reads as Odia 2). That is out of scope, but it is a live example for the H13 / N3 reader.
- "Forecasts" (NAV-15) contradicts "not a prediction" (NAV-16) (unit-econ, cap-eff): this was ruled under N13 in iteration 4.
- The best-day figure on free Reports (saas) is a pricing matter.
- The price repeated on NAV-15 and NAV-16, "not yet tested with shops", and "Buying is not open yet" are pricing or traction (d).
- J1-08 "Not yet published" is H6, a human item.
- J1-13 "0 of 9 steps daunts a first run" (india-seed) is a usability hypothesis. It goes to the customer panel, not here.

## Not design (unchanged)

There are zero pilot shops and no usage evidence. The ₹99 / ₹799 price is untested. No moat is
shown: moat called the freeze and the bridge "copyable in weeks". Every shark's milestone is the
same question: **what share of pilot shops close the day 5 or more times a week by week 4?**

## Verdict

**Fundable-grade design after one more copy round.** Six of the seven items carried from round 5,
plus the new purchase entry, are RESOLVED or RESOLVED-with-nits. The profit bridge closes the
longest-running objection (N19).
- Still to fix:
  - O2: the lead line on J1-07.
  - N26: make "paid before you buy" conditional on owing nothing.
  - N28: name the supplier-payment figure, or relabel Money out.
  - The sign of Money you took.
  - The cosmetic items above.
- Decision needed: N27, whether and where to show what the shop owes suppliers.
- The shark view is advisory. The gate itself is decided under decision 17.
