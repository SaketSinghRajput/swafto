# Phase 4 design gate, round 6: customer panel

> **INSTRUMENT CHANGED against round 5.**
> - Persona model pinned to **sonnet** on every spawn (PLAN.md decision 20). Round 5 ran on haiku; rounds 1-4 ran on sonnet.
> - The three old-app BASELINE screens were shown for criterion 4; until now that criterion was judged from a description.
> - J13 and J14 were added and judged on CORE+EXTENSION.
> - One CORE file was renamed by the designer: `J9-07-today-after-correction` is now `J9-08-correction-confirm`, the same state.
> - The persona files are unchanged (sha256 re-checked).
> - See `design/gate/panel/swafto/INSTRUMENT.md`.
>
> Round 6 SUS and anchor values are therefore not like-for-like with round 5.

> **SYNTHETIC PANEL, ROLE-PLAYED, NOT MEASURED WITH REAL USERS.**
> - Nine persona agents predicted their reactions from screenshots. Every success rate, SUS answer and severity below is a hypothesis.
> - The only measured items are:
>   - the output of `design/contrast-v3.mjs`;
>   - what I read on the PNGs I opened;
>   - what I read in `prototype.html`.

**Date:** 2026-11-27. **Lead:** customer-panel-lead. **Judged:** the prototype design (the round-6 render, 429 PNGs), not the built app.

## 1. Gate (PLAN.md decision 17)

| # | Criterion | Result | Verdict |
|---|---|---|---|
| 1 | Zero design S1/S2 | **3 new S2s** (N10, N11, N12, all lead-verified; see §2). **G7 and N9 are RESOLVED** | **FAIL** |
| 2 | Predicted task success ≥ 95 % (yes + with difficulty) | **J1-J12 (CORE): 108/108 = 100 %.** Done without difficulty: 71/108 = 65.7 % (round 5, on haiku: 72.2 %). **J1-J14 (CORE+EXT): 117/126 = 92.9 %.** J13: 8/9 done, all with difficulty, first tap right 0/9. J14: 1/9 done | **PASS on CORE; FAIL on the full task set** |
| 3 | WCAG AA palette | **Measured.** `contrast-v3.mjs`, run after `env.sh`, exits 0: 152 pairs, 0 unexpected. X1-X3 fail as intended. Output: `panel/swafto/round6/contrast.txt` | **PASS** |
| 4 | Majority prefers it to the baseline | **9 of 9 yes**, judged against the opened old-app screens. The first-time user said "yes, with caution" | **PASS** |

**Overall: FAIL** on criterion 1, and on criterion 2 for the full J1-J14 set.

Plateau rule (S2 count): it went from 2 to 3. The 3 are new; both round-5 S2s are closed. This is the first round with no improvement in the count.

## 2. Round-5 S2s and new S2s (each one checked by me on an opened PNG or in source)

| # | Issue | Status | Evidence I opened | Panel |
|---|---|---|---|---|
| **G7** | There was no purchase entry, and profit was explained only in prose | **RESOLVED** | A purchase is recorded from the close list. J8-18 to J8-21 en: "Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer". The bridge adds up on screen. NAV-17: 12,000 − 4,400 − 1,020 − 50 + 20 = ₹6,550.00. The residue (where to find it) is now N12 | 4 RESOLVED, 5 PARTLY. Every PARTLY cites where purchases are found |
| **N9** | A correction showed no resulting total and had no confirm step | **RESOLVED** | J9-07 en: "Check before posting · This entry ₹600.00 → ₹750.00 (+₹150.00) · Purchases on Sun 22 Nov ₹0.00 → ₹150.00 · Cash by your book ₹5,850.00 → ₹5,850.00", with "Post this correction" and "Back" | 9 of 9 RESOLVED |
| **N10 (new)** | **An entry on an earlier closed day cannot be corrected (J14).** "Post a correction" exists only on Today while today is closed, and it lists only today's entries. A past day's page is read-only. Its rows are `<div>`, not buttons (`prototype.html` R.dayview, line 2178). Yet NAV-09 (Tue 17) offers "Post another correction" on a past day that already has one, which is inconsistent. The only workaround is a new entry on today, on the wrong day and not linked to the original | **S2** | `round6/x/X06-fri20-detail-en-s1-part1.png`: "Read only. This day is closed."; part2: "Purchase · Cash · Biswal Wholesale 11:30 -₹3,000.00" with no control. Also J9-04 en and NAV-09 en | 8 of 9 could not do J14 (CA: with difficulty). At 3 or 4: retiree, parlour, lowvision, kirana, manager, gig, firsttime, homemaker (4). Dealbreaker for 6 |
| **N11 (new)** | **A supplier payment is called an advance even when the shop owes that supplier.** `savedSup` ("It is money paid before you buy.") is shown unconditionally (line 2322). Its Why? text says "You owed them nothing" (line 1557). In the round-6 story the shop owes Mahesh Traders ₹600, so the screen states something false about money owed | **S2** | `J6-03-pay-supplier-saved-en-s1.png`: "Saved ₹300.00 to Mahesh Traders. It is money paid before you buy."; J9-04 en: "Purchase · On credit · Mahesh Traders ₹600.00" | At 3: parlour (dealbreaker), manager, homemaker. At 2: lowvision, gig. Also raised by CA, kirana and firsttime |
| **N12 (new)** | **There is no way to start a purchase from Today.** Today has six tiles and none is Purchase. Purchases is reached only as a step of Close the day. In J13, all 9 personas got the first tap wrong, mostly on "Pay supplier". Recording stock bought on credit as a supplier payment leaves it out of profit and labels it an advance (N11), so profit is overstated with no visible error. This follows decision 19 ("entered through the day-close list, with no Buy tile"); the panel evidence contradicts that decision | **S2 (product call)** | `J2-01-today-en-s1.png`: tiles Sale, Udhar sale, Collect, Expense, Pay supplier, Money you took. `J8-01-dayclose-start-en-s1.png`: "Purchases >" | At 3: retiree, parlour, lowvision, kirana, manager, homemaker, firsttime (dealbreaker), CA. At 2: gig |

## 3. Claims rejected, downgraded or unverified (every severity ≥ 3 claim)

| Claim (severity) | Persona | Ruling | Evidence |
|---|---|---|---|
| Yesterday cannot be corrected (3-4) | 8 personas | **Upheld: N10** | X06 parts 1-2; source line 2178; NAV-09 |
| Supplier payment called an advance (3) | parlour, manager, homemaker | **Upheld: N11** | J6-03; source lines 1557, 2322 |
| No Purchase tile on Today (3) | 8 personas | **Upheld: N12**, tagged as a conflict with decision 19 | J2-01, J8-01 |
| At 2.0 the Today entry list is hidden under the Close bar (3) | lowvision | **Downgraded to 2.** The shot shows the top of a scrolling screen; "Entries today" is in view and the list scrolls | J2-02-today-box-shown-en-s2 |
| At 2.0 "Record it on today" is cut off (3) | lowvision | **Downgraded to 2.** The label is readable at the sheet foot and the sheet scrolls; the render's clip check reports 0 problems. Add foot room | J11-08-sync-sheet-refused-en-s2 |
| At 2.0 the book-found text is clipped (3) | lowvision | **Downgraded to 2.** It continues under the pinned foot and scrolls. Restore is D-4, out of scope | J1-07-book-found-en-s2 |
| Book-found and Get help are a dead end (3) | retiree, homemaker, manager | **Not counted: H6 and D-4** (human and build items) | J1-07, J1-08 |
| No recount after the book figure is shown (3) | kirana | **Rejected.** This is deliberate (decisions 14 and 18: the first count is blind). It was given as lead fact 2 | J8-06 |
| "ହିସାବ ମିଳାଣି" sits next to "ହିସାବ ମିଳିଲା" (3) | firsttime | **Downgraded to 2.** Draft Odia copy that needs a native reviewer (H13) | J8-12 od |
| Profit has no closing stock; Fri 20 shows −₹1,620 (dealbreaker) | CA (manager and gig at 2) | **Severity 2, product call.** The basis is decision 19. Seen on X06 part1: "= Estimated profit -₹1,620.00". Fix: label it "before stock" | X06 part1 |

No claim rested on a screen I had not opened.

## 4. Scores (synthetic)

| Persona | Lang/scale | J1-12 Y/D/N | J13 | J14 | SUS r6 | r5 (haiku) | Beats baseline | Dealbreaker |
|---|---|---|---|---|---|---|---|---|
| Kirana owner | od 1.0 | 9/3/0 | D | N | 60.0 | 57.5 | yes | N10 (X06) |
| Store manager | en 1.0 | 10/2/0 | D | N | 75.0 | 67.5 | yes | N10 (X06) |
| First-time user | od 1.0 | 4/8/0 | N | N | 45.0 | 35.0 | yes, with caution | N12 (J8-01) |
| Retiree | hi 2.0 | 6/6/0 | D | N | 45.0 | 37.5 | yes | N10 (X06) |
| Homemaker | hi 1.0 | 8/4/0 | D | N | 52.5 | 52.5 | yes | N10 (X06) |
| Low vision | en 2.0 | 7/5/0 | D | N | 52.5 | 60.0 | yes | Entry list at 2.0 (downgraded) |
| Parlour retailer | en 1.0 | 8/4/0 | D | N | 70.0 | 60.0 | yes | N11 (J6-03) |
| *Stretch:* CA | en 1.0 | 9/3/0 | D | D | 70.0 | 57.5 | yes | Profit without stock (severity 2) |
| *Stretch:* gig rider | en 1.0 | 10/2/0 | D | N | 70.0 | 65.0 | yes | N10 (X06) |

**SUS (trend only, never a gate):**
- Mean **60.0**; target personas 57.1; median 60; range 45 to 75.
- Round 5 was 54.7, on haiku. That is a change of +5.3 points, synthetic, with no CI.
- Because the instrument changed, the change is **not attributed to design** (see the anchor below).
- Answers: 90 in all, distributed 1:1, 2:27, 3:39, 4:23, 5:0. One 1 and no 5s.
- The range is still compressed. This is a method note for the CTO.

**Anchor (frozen brief, the same 3 old-app screens):**

| Persona | Round 6 (sonnet) | Round 5 (haiku) | Change |
|---|---|---|---|
| Kirana | 52.5 | 45.0 | +7.5 |
| Manager | 62.5 | 52.5 | +10.0 |

- The screens did not change, so the anchor moved by +7.5 and +10. That shift comes from the instrument (model).
- The panel mean rose by less than the anchor did.
- So **no part of the SUS rise is attributable to the design**.
- Against Phase 1 (kirana 32.5, manager 57.5): +20.0 and +5.0.

**CORE vs CORE+EXT:**

| Set | S1/S2 | Task success |
|---|---|---|
| CORE | 2: N11 (J6-03) and N12 (J2-01/J8-01) are CORE screens | 100 % |
| CORE+EXT | 3: adds N10 (X06) | 92.9 % |

**Coverage (self-reported):**
- All 9 personas and both anchors ran, with no re-spawns.
- Each persona listed every file it was given: 85 at scale 1.0, 87 at scale 2.0.
- All personas wrote their own files this round.

## 5. Fixes for round 7

1. **N10.** Put "Post a correction" on every closed day's page, with the same check-before-posting step (J9-07). Make its rows tappable, with the same rule as NAV-09.
2. **N11.** Show `savedSup`/`advance` only when the supplier is owed nothing. Otherwise say "Paid ₹X to Mahesh Traders · you still owe ₹Y".
3. **N12 (needs a CTO/Saket call on decision 19).** Add a Purchase tile on Today, or a "Bought stock?" route on Pay supplier. Keep the close-list step.
4. **Severity-2 items:**
   - foot room on sheets at 2.0 (J11-08);
   - label profit "before stock";
   - a balance after Collect and after an Udhar sale;
   - Money you took is signed differently on the summary and in the bridge box (NAV-09);
   - jargon: सर्वर, समायोजन, ସମନ୍ୱୟ (H13).
5. **Listed, not counted:** H6 (grievance officer), D-1, D-4, O-10, O-5, H13, the Odia digits (decision 12).

## 6. Idea and app (synthetic)

- **Idea: pursue with fixes.**
  - Scores: eight 3s and one 4 (lowvision). Mean 3.1, median 3.
  - Sean Ellis: 0 of 9 very disappointed (8 somewhat, 1 not), far below the 40 % bar.
  - Willingness to pay is hypothetical only: parlour and manager said a conditional yes; 7 said no.
  - The job is unchanged: "know at night whether the drawer matches, and who owes me".
- **App: not ready.**
  - The cash logic, the close and the profit bridge hold. Every figure the personas re-added adds up.
  - What fails is reaching two money actions (purchase, past correction), plus one false copy line.
- **Champion:** English-reading counter managers and owners (manager 75.0; parlour, CA and gig 70.0).
- **"Not for", as designed today:** low-literacy Odia and Hindi users (first-time user and retiree, both 45.0).
- **Riskiest assumption, to test with at least 5 real shopkeepers:** that they record purchases on the day the goods arrive. Today the design only offers it at night, in the close.

Files:
- `design/gate/panel/swafto/round6/` (9 verdicts, 2 anchors, BRIEF, ROUND-PLAN, lists, x/, contrast.txt, panel-to-ceo.md);
- `design/gate/panel/swafto/INSTRUMENT.md`;
- `capture-r6.mjs`;
- `lists-r6.mjs`.
