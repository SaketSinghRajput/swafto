# Phase 4 design gate, round 7 · Synthetic shark panel on the redesign prototype

> **This is a design stress test, not an investment verdict.** The eight sharks are investor
> archetypes (`~/.claude/agents/shark-*.md`). They are not real investors. Each ran as its own agent
> on 2026-11-28, with the Managing Partner chairing. **Every score below is synthetic and
> role-played. None of it was measured.** Do not compare these scores with any measured figure, and do
> not write them into `BENCHMARKS.md`. The shark view is advisory to the gate (PLAN.md decision 17).

**What was judged:** the round 7 + 7b render, 468 PNGs in `design/proposals/shots/`, against
`SHARKS-ROUND6.md` and `RENDERING-FIXES.md` "Round 7" and "Round 7b". Key new screens: J6-01..J6-07,
NAV-19, NAV-20, NAV-21, J9-07, NAV-03, NAV-17, J1-07/J1-08. Out of scope: N3, D-1, D-4 (restore), O-10,
O-5, H6, H13. Background only: the local pre-screen found 0 S1/S2 (`prescreen/round7/LEAD-RULING.md`).

**Instrument:** all 8 sharks ran on **sonnet**, passed explicitly as `model: "sonnet"` (decision 20).
Same instrument and same brief shape as round 6 (31 to 33 named screens tied to open items plus 3 to 5
thesis screens), so the scores are comparable with round 6, with the caveat that eight role-played
archetypes sharing one model agree with each other weakly. Two spawns hit tool limits (capital-eff, at
first; tier2-fund, an API connection error); both were re-run with the identical brief and nothing was
kept from the failed run.

**Verdict files:** `design/gate/round7/<shark>.md` (each shark wrote its own). Brief: `round7/BRIEF.md`.

## Per-shark table (synthetic, role-played, 1-10)

| Shark | Screens given / opened | First impression | Flow | Fundable-grade design? | Round 6 FI/Flow |
|---|---|---|---|---|---|
| shark-msme-fintech-vc | 33 / 33 | 7 | 7 | Yes (design only) | 6 / 6 |
| shark-india-seed | 33 / 33 | 7 | 7 | Yes (design only) | 7 / 7 |
| shark-tier2-fund | 33 / 33 | 8 | 7 | Yes | 7 / 7 |
| shark-saas-micro | 33 / 33 (34 files) | 7 | 7 | Yes for the free core; no for the paid surface | 6 / 7 |
| shark-unit-econ-hawk | 33 / 33 | 7 | 7 | Yes | 7 / 7 |
| shark-moat-skeptic | 33 / 33 | 7 | 8 | Yes (moat is strategy, not design) | 6 / 6 |
| shark-startup-odisha | 33 / 33 | 7 | 7 | Yes (design only) | 7 / 7 |
| shark-capital-eff-hawk | 33 / 33 | 7 | 6 | Yes (tap-count warning) | 7 / 6 |

**Synthetic means:** first impression 7.1, flow 7.0 (round 6: 6.6 and 6.6). Eight of 8 called the
design fundable-grade (round 6: six of 8). Shown for the record, not averaged into the verdict. The
Managing Partner opened 16 PNGs (NAV-19, J6-01, J6-02, J6-03, J6-04, J6-07, NAV-03, NAV-17, NAV-20, J9-07 en
and od-s2, J1-07, J1-02, J8-17, NAV-21, NAV-16), including every screen behind every objection kept
below, and re-added every bridge.

## Open items (Managing Partner's ruling from the pixels)

| # | Ruling | Evidence |
|---|---|---|
| N12 / N27 · suppliers you owe | **RESOLVED** (8 of 8) | NAV-19 has a second heading "Suppliers you owe" with "Mahesh Traders / You owe / ₹600.00". J6-02: "You owe Mahesh Traders ₹600.00" over Bought / Paid. Today still has six tiles ("Supplier" replaced "Pay supplier"). |
| N11 (was N26) · payment copy | **RESOLVED** (8 of 8) | J6-06 "Saved ₹300.00. Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders." J6-07 "Saved ₹900.00. Settles ₹600.00 of the ₹600.00 you owe Mahesh Traders, and an advance of ₹300.00." (600 + 300 = 900). The false "paid before you buy" line is gone. |
| N10 · correct from Day detail | **RESOLVED** (8 of 8) | NAV-20: "Fri 20 Nov stays closed and does not change. / The +₹150.00 is posted on Sat 21 Nov." Rows: Fri 20 entry ₹3,000.00 → ₹3,150.00 (+₹150.00); Purchases on Sat 21 ₹600.00 → ₹750.00; cash ₹5,900.00 → ₹5,750.00 (5,900 − 150 = 5,750, re-added). NAV-21 banner: "Correction posted on Sat 21 Nov: +₹150.00 to Purchase · Cash, Fri 20 Nov 11:30." |
| N28 · Money out itemised | **RESOLVED**, one new copy gap (N29) | NAV-17: "Money out ₹6,820.00 = cash purchases ₹3,800.00 + cash expenses ₹1,020.00 + cash supplier payments ₹2,000.00" (3,800 + 1,020 + 2,000 = 6,820). NAV-03 rows: 150 + 3,220 + 150 + 2,100 + 200 + 920 + 80 = 6,820, and Fri 20 (3,000 + 220 = 3,220) and Wed 18 (100 + 2,000 = 2,100) each re-add. Bridge: 12,000 − 4,400 − 1,020 − 50 + 20 = 6,550. |
| Money you took, sign | **RESOLVED** (8 of 8) | NAV-17 box "-₹2,000.00 / Not in profit"; same sign on NAV-09. |
| O2 · J1-07 lead line | **RESOLVED** (5 of 8 said so; moat, capital-eff and tier2 said PARTLY) | J1-07: "Your book is safe on our server. This version cannot bring it back to this phone yet." The line that was OPEN in rounds 5 and 6 ("shows nothing until it is restored") is gone and the lead now reassures. The three PARTLY votes object to "yet", which is the restore feature itself (D-4, out of scope). |
| "₹600 → ₹750 reads as an edit" | **RESOLVED** (7 of 8; tier2 PARTLY) | J9-07: lock line and "The +₹150.00 is posted on Sun 22 Nov." sit above the figures, and the row is relabelled "Sat 21 Nov entry, with this correction ₹600.00 → ₹750.00 (+₹150.00)". Cash is "₹5,850.00 → ₹5,850.00", right for an on-credit correction. |
| After-save footer | **RESOLVED** (8 of 8) | J6-07 footer pair "Done" / "Add another" under "Undo this entry". |
| J8-12 footer | **RESOLVED** (8 of 8) | Disabled footer reads "Type the amount". |
| NAV-03 Past days legibility | **RESOLVED**, cosmetic residue | One figure per line, legible at 1.0; four-line rows, and an orphaned "₹150.00" wraps under its parts. Dense, not wrong. |
| NAV-16 price subject (round 7b item 4) | **PARTLY** (7 of 8 raised it) | NAV-16 reads "These scores are a judgement, not yet tested with shops." The card shows only "Your best day so far: Sat 14 Nov, sales ₹3,700.00". No score is on the screen, so "These scores" has no antecedent. The round 7b fix gave the sentence a subject, but the wrong one. New item N30. |
| Purchase entry copy (round 6 nits) | **RESOLVED** | J8-19 "Choose a supplier first"; J8-21 "Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer." |

## New objections (each checked against the pixels)

**Accepted, design-fixable (all S3; none upheld as S1/S2):**
1. **N29 · a credit purchase is unnamed beside Money out.** J8-17 (Day closed, Sat 21): "Money out = cash expenses ₹150.00" while the bridge lists "Purchases -₹600.00". NAV-04, NAV-06 and NAV-17 do the same (week Purchases ₹4,400.00 vs cash purchases ₹3,800.00; the ₹600.00 gap is the credit purchase). Every figure is right and re-adds, but nothing says the ₹600.00 was on credit. Raised by unit-econ and tier2 (as S2/S3), odisha, saas and msme in other words. I rule S3: the money is correct and "cash" is in the label; this is a missing sentence, not a false one. It is the most-repeated finding of the round. Fix: name it, for example "Purchases on credit ₹600.00, not paid out of the drawer".
2. **N31 · "Saved ₹200.00." names no mode and no effect.** J6-04 saves a Bought entry with only "Saved ₹200.00." and Undo, whereas J8-21 says "owed to Biswal Wholesale, nothing from the drawer." Raised by india-seed, odisha, capital-eff (as S2), unit-econ (as S2) and msme. Opened J6-04: the claim is true. S3, because the entry is a cash one (J6-04 is the cash path) and Undo is present; the copy is thinner than its siblings. Fix: echo the mode and the owed effect as J8-21 does.
3. **N30 · NAV-16 "These scores" has no antecedent** (see the table). S3.
4. **N32 · J9-07 on credit never shows the payable moving.** msme: the preview of a credit-purchase correction shows Purchases on Sun 22 Nov ₹0.00 → ₹150.00 and cash unchanged, but not Mahesh Traders ₹600.00 → ₹750.00. True on the pixels. msme rated S2; I rule S3 (an omission in a preview that is otherwise correct, and the Ledger shows the balance after posting). Worth fixing now that payables exist.
5. **J9-07 od 2.0 layout** (tier2 rated S2, only at od-s2). Opened J9-07-correction-preview-od-s2: the three-line first-row label pushes the before/after figures under the pinned buttons ("₹600.00 →" is the last visible text). The screen scrolls (835 px per INDEX); the lock line and the "posted on" line are both above the fold, and the render check passed. I rule S3: a scroll, not a clip, and the reassurance survives. The 7b relabel ("..., with this correction") lengthened the label, so shortening it would recover the room.
6. **J6-01 supplier picker shows no owed amount** (msme, saas, moat, odisha, unit-econ). The balance appears one tap later on J6-02. Confirmed on J6-01. S3.
7. **The J6-03 / J8-18 mode strip has no selected state** before a choice (india-seed, moat, tier2). By the no-inference rule (nothing preselected), so not counted. The disabled prompt text is correct.
8. Cosmetic: NAV-19 supplier rows say "You owe" while customer rows say "owes", with no chevron; the Supplier and Money you took tiles share one grey style and arrow; NAV-21 "+" breaks from "₹150.00" across lines; "Post another correction" is a small bare-text tap target; NAV-09/NAV-03 dense at large text.

**Rejected or not counted:**
- odisha, "S2 on J1-02-consent: no location, operator, purposes or withdrawal route". Opened J1-02: it is a one-paragraph notice plus two optional switches, unchanged since earlier rounds and not part of round 7. Whether it meets the itemised-notice duty is a DPDP content question for the privacy owner, not a design finding I can uphold from this render. Passed on to the privacy-compliance owner, not counted here.
- moat, "a weekend of UI for Khatabook-type incumbents": strategy (moat), not design. Same as round 6.
- saas, "the one premium figure (best day ₹3,700) is too thin to pay ₹99 for", and "Forecasts contradicts not a prediction": pricing, and ruled under N13.
- capital-eff, "about 8 taps for a credit purchase and 8-9 for a past-day correction": a usability hypothesis for the customer panel; Today still has exactly six tiles. Noted as a thesis-lens warning.
- tier2, J2-01 od "୨ ମଧୁରୁ 6 ଧାପ" mixes digit scripts: N3, out of scope.
- odisha, Latin "DRAFT" badge on the Odia language button: H13.

## Not design (unchanged)

There are zero pilot shops and no usage evidence. The ₹99 / ₹799 price is untested. No moat is shown
(moat: "the defence is the DB freeze, the vector corpus and the shop-defined day, and a shopkeeper can't
see any of those"). Every shark's milestone is the same question: **what share of pilot shops close the
day 5 or more times a week by week 4?** Added this round: do owners key credit purchases and supplier
payments at all (msme, india-seed), and median taps for a credit purchase and a past-day correction on a
cheap phone (capital-eff).

## Verdict

**Fundable-grade design; one short copy round left, and no S1/S2.** Every round 6 item is RESOLVED
(N11, N12/N27, N10, N28, the sign, O2). The round 7b copy fix to NAV-16 introduced a new dangling
subject (N30).
- Still to fix, all S3:
  - N29: name the credit purchase beside Money out (J8-17, NAV-04, NAV-06, NAV-17).
  - N31: J6-04 "Saved ₹200.00." should echo the mode and the owed effect.
  - N30: NAV-16 "These scores" has no scores to point at.
  - N32: J9-07 on credit should show the supplier balance before and after.
  - J9-07 od/hi 2.0: shorten the first-row label so the figures are above the pinned buttons.
  - J6-01: show each supplier's owed amount in the picker.
- The shark view is advisory. The gate itself is decided under decision 17. Nothing here is a measured
  figure and none of it belongs in `BENCHMARKS.md`.
