# Rendering fixes, iteration 1 (2026-11-21)

Kept apart from `shots/INDEX.md`, which `render-shots.mjs` rewrites on every run. Source of the findings: the first render of `prototype.html` (240 PNGs). Same rules as before: no app code, synthetic data only.

## Result (automatic checks of `render-shots.mjs`: horizontal overflow, clipped boxes, elements outside the frame, console errors)

| | Before | After |
|---|---|---|
| Shots with a problem | 47 | 0 |
| Issue lines | 299 | 0 |
| Screens not reachable | 0 | 0 |
| Console errors | 0 | 0 |
| `prototype.html` size | not recorded | 444,852 bytes (fonts embedded) |

The checks are geometric. By eye I opened Today in Odia at scale 1.0, Today in Odia and Hindi at scale 2.0, Review in Odia at 2.0 and the count screen in Hindi at 2.0. Vowel signs are intact in the embedded Anek faces at 2.0. Not every one of the 240 shots was opened.

## What changed (prototype.html; rules recorded in TOKENS.md section 8b)

1. Tile grid is fluid (`minmax(0, 1fr)`), labels wrap at word boundaries, one column when a label cannot fit and always at scale 1.5 and above.
2. Header: shop name one line, chip drops under it when the row is full, chrome capped at 1.25 inside the header, hero figure limited by its card width, label and value rows stack, tab bar wraps to two rows at large text. Header height is 148 CSS px at 1.0 and 166 at 2.0 (of a 760 frame), measured.
3. The scroll area can shrink and scroll (it did not before, which let content run under the sticky bar) and ends with padding.
4. Review, Day closed and Count result rows stack label above value; amounts never wrap.
5. Row names wrap; amounts drop under the name.
6. A zero carries no sign.
7. Anek Odia (Medium, Bold) and Anek Devanagari (static weight 500 and 700 instances) are embedded as base64 woff2 subsets by `embed-fonts.py`. SIL OFL 1.1, Anek Project Authors; notice in the prototype's CSS comment.

## Iteration 2 (after the first Phase 4 gate)

Gate finding: putting every action on Today and pushing half below the fold made the app slower (synthetic: done without difficulty 39.4 to 30.3 percent, first tap right 77 to 68 of 99). Speed to each action is now the primary constraint.

**Result (render-shots.mjs, 288 PNGs):** 0 problem entries, 0 screens unreachable, 0 console errors. Assertions added to the script, written to `shots/TILES-IN-VIEW.md`: at scale 1.0 all six action tiles are fully in view in 57 of 57 Today-based shots (en, od, hi); at scale 2.0 all six (so the four most used) in 27 of 27. A second assertion, keypad fully inside the visible area at scroll top, holds on every entry and count screen. Frame is 360 by 800 outer (340 by 780 inside the bezel), the size `check:layout` uses; the 412 by 915 figure is only the browser viewport. Verified by eye: Today od at 1.0, Today hi at 2.0, Today with a count open (en), Pay supplier saved (od, 2.0).

| Item | Change |
|---|---|
| 1 Today | Compact hero (one line plus Details), compact tiles (no disc, two columns in every language and size, short labels), one-row header and tabs; actions above the hero at 2.0; the one-column fallback is removed |
| 2 Blind count | While a count is open the hero shows "count first" and no figure; Count again is blind; every count is kept and listed |
| 3 Entry at 2.0 | Header is back and title; saved line and Cancel in the footer; disabled Add carries its reason as its label; party and amount labels folded into the fields |
| 4 Pay supplier | Cancel this entry on the saved line; person and mode reset after every save on every screen; no mode preselected |
| 5 Setup | Business-day row shows the real times (default midnight to midnight) and a working Change sheet |
| 6 Sync | Not accepted state (red tint, alert icon, stuck entries, plain reason, the one action) and a Network switch to show it |
| 7 Profit | Basis on the face: sales including udhar minus expenses, money you took not counted |
| 8 Last check | "Short by ₹X" / "Over by ₹X" with direction icon, stored with the book figure at the time, plus "book changed since" |
| 9 Reports | Today card only while today is open |
| 10 Copy | Dates, months, "Premium · read only", "in 5 minutes", settings rows translated; the rupee sign everywhere (no "Rs"); the code-screen prototype line removed from the phone |

**Item 11, Odia digits: root cause.** The 9 is not damaged and nothing swaps it. Anek Odia draws its Latin nine as a bowl with a tail, and the Odia digit two (U+0B68) is itself a bowl with a tail, so the two shapes overlap heavily. Evidence (workers, scripts in the session scratchpad): outlines, cmap and advances of U+0030 to U+0039 are identical in the shipped Medium and Bold files, a fresh subset made with the embed script's options, and the woff2 embedded in the prototype; no GSUB lookup in any script (DFLT, latn, ory2, orya) maps a Latin digit to an Odia digit; HarfBuzz output is the same glyph (`nine`) under every script, language and tnum setting, with and without Odia text in the string; Chromium's platform-font query shows the Anek face with no fallback; the shipped app's keypad nine in `J1b-04-phone-od.png` has the same shape. Ink overlap of the Bold nine with U+0B68: Anek 0.907 (0.789 and 0.908 by two other methods), Noto Sans 0.881, Hind 0.874, Mukta 0.851, so a digit-only face does not remove it. No new font is added. Decision for Saket and native Odia readers (H13) is in TOKENS.md section 8b rule 13: keep Latin digits with the rupee sign and two decimals, or show Odia numerals in Odia mode. A 9 that reads as 2 in a money figure would be S1; this stays open until a native reader judges "₹5,900.00".

`prototype.html` is 458,561 bytes.

## Iteration 3 (CTO decisions A to I, PLAN.md decision 13)

**Result (render-shots.mjs, 327 PNGs):** 0 problem entries, 0 screens unreachable, 0 console errors. Assertions hold: all six Today actions in view in 63 of 63 shots at 1.0 and 33 of 33 at 2.0; keypad inside the visible area on every entry, count and adjustment screen. `prototype.html` is 487,974 bytes. Checked by eye: Today hi 2.0 (actions first, hero blind with Show), Day closed en 1.0 and od 1.0 with a shortfall (cash check at close with counted, book, Short by in words, earlier count, the fixed-list adjustment, left unexplained, then sales, expenses, adjustment, "Sales minus expenses (estimate)" with its basis), the Not accepted sheet (dashed red chip, day named, "NOT in your book", one action "Record it on today"). The Book found screen, the Premium card and the Reason screen were rendered (J1-07, J8-13, J8-18) and counted by the automatic checks, but only the three screens above were opened by eye in full; the Premium card sits below the first screen of Day closed and is reached by scrolling.

What changed: the hero is blind by default (Show), and hidden again once a count starts; counts are all kept with "Used for the close" and "Earlier count"; closing with a difference asks for one reason from the fixed list (types that move expected cash only; the amount is typed, never prefilled; "leave unexplained" is a design addition, O-8); a refused entry is excluded from the book, names its day, offers "Record it on today" as a new entry and stays visible as refused; the profit label is "Sales minus expenses (estimate)" with the basis; the UPI line is an observation with a compare link; the Premium preview shows one derived (synthetic) figure above the app-lock offer with the Plan page's wording and price; the Book found screen exists; UPI confirm is a button and Continue shows what is not confirmed; closed-day copy is revised; a duplicate-name warning exists; the withdrawal has one name everywhere.

## Iteration 4 (simplify)

**Result (render-shots.mjs, 369 PNGs):** 0 problem entries, 0 screens unreachable, 0 console errors; six Today tiles in view in 63 of 63 shots at 1.0 and 33 of 33 at 2.0; keypad inside the visible area everywhere. `prototype.html` is 514,912 bytes. One tile failure was found and fixed in this round (Odia 1.0 after a reversal: the closed-day banner was three lines; it is now one short line and the full copy lives in the Post a correction sheet).

**Screens per page** (body height over visible height at scroll top; `shots/SCREENS-PER-PAGE.md`; target at most 2.00 at Hindi 2.0): Review is 1.00 in every language and size. Day closed (Details, Premium and lock collapsed) is 1.00 in en, od and hi at 1.0, and 1.35 (en), 1.33 (od) and 1.21 (hi) at 2.0. Opening Details raises Day closed to 3.07 at Hindi 2.0 and Review to 2.68; those are opt-in views, not the default. Past days scrolled is 2.06, 2.21, 1.83 (1.0) and 3.87, 4.54, 3.74 (2.0), Day detail 1.73, 1.80, 1.65 and 3.26, 3.36, 3.21: lists and a read-only detail page, outside the Review and Day closed target.

Opened by eye: Day closed hi 2.0, Day detail od 1.0, the duplicate-name sheet en 1.0. Not opened in full: Book found, the Premium empty state, Past days (all rendered and passed the automatic checks).

## Known and left

- At scale 2.0 Today is mostly the cash-box card; tiles and the keypad are reached by scrolling. This follows the rule that body text follows the system setting up to 2.0.
- A zero line still shows its direction arrow ("Taken by you" at zero). Cosmetic; not changed.
- The prototype subsets the fonts, so glyph coverage outside Odia, Devanagari and basic Latin falls back to the system font.

## Round 5

### Gate fixes (PLAN.md decision 18; SHARKS-ITER4 O2, N17, N20, N21, N22; panel iteration 4 N4b, N6, N8, N19)

Every figure below comes from `SwaftoEngine` (the bundled `packages/formula-engine`); nothing is added by hand. Hindi and Odia copy is DRAFT (H13).

1. **Reason on the face (N8).** Review, Day closed, Past days and Day detail read "Short by ₹50.00 · Fake note received" (Sat 21), "Short by ₹200.00 · Fake note received" (Sat 14) and "Over by ₹20.00 · left unexplained" (Thu 19). One function (`reasonFace`) serves all four surfaces and Details. Fields: `countDifference` (counted minus the book at the moment of the count, what the shopkeeper saw), the day's typed adjustments (their names are the reason) and the engine's `difference` (OP1, counted minus expected after adjustments). Details shows "Left unexplained" only when OP1 is non-zero, so no day reads "Short by" on its face and "Left unexplained ₹0.00" in Details.
2. **No recount after the reveal (N6).** Count again, the "I may have miscounted: count again" reason, the recount branch of the count screen and `todayClose.recount` (seed-story.json) are gone. A second Save is ignored, the go-to-count action is refused once a count exists, and Back from the result returns to the checklist, not to a keypad. The result screen reads "You counted · Used for the close".
3. **No offers at the end of the day.** The Premium row and the app-lock row left Day closed. The Premium preview row now sits at the foot of Reports (same `premCard`, derived from the story's closed days; the `premempty` view now opens Reports). Settings "App lock" opens a sheet with the existing lock text, Turn on and Not now; after Turn on the row shows "On".
4. **Get help (N4b, O2/N20).** New screen `gethelp` and view `gethelp`. Book found's main button is "Get help" (`bfHelp`) and opens it; "Start a new book on this phone" stays on Book found as the secondary button with its warning as the button's second line. Both are in the footer, in view at 2.0 in en, hi and od (checked by bounding box). The entry count and the last date are derived from the story (46 live entries, last on Sat 21 Nov); "(sample figures)" is removed (the page chrome outside the phone already says "Synthetic data only"). Contact: HUMAN-ACTIONS H6 (name the grievance officer) is open and S6.tsx defaults to no officer, so the screen shows S6's own strings: "Help and contact", "Grievance officer", "Not yet published. This app will not show a contact it has not been given." (hi and od use S6's shorter "not yet published"). No name, email, phone or response time is shown.
5. **One bridge line (N19).** "Supplier payments settle older purchases that were already taken off profit when you bought them, so profit can be more than sales minus money out." It shows only when the engine's figures show profit above sales minus money out and a supplier payment is in the range: on Reports for this week (sales ₹12,000.00, money out -₹6,820.00, profit ₹7,130.00) and in Details for Wed 18 Nov. It does not show for the month or the custom range (profit there is below sales minus money out).
6. **Copy.** N17: "Takes it off the cash you should have." and "Adds it to the cash you should have." N21: "After a few closed days, one figure from your own days will show here." N22: each adjustment appears once in Details, with its cash effect under it; its profit effect is one sentence under Estimated profit ("Estimated profit includes -₹50.00 from the adjustment above."), never a second unlabelled amount.
7. **Odia 2.0 overflow (NAV-05).** The profit cell ("ଆନୁମାନିକ ଲାଭ ₹10,880.00", 141 vs 138 px) now has `min-width:min-content`, so a cell is never narrower than its figure and takes its own row at large text. Checked by eye at od 2.0 and by the overflow check in en, hi and od at 1.0 and 2.0.
8. **Strings.** 34 keys that no code read were removed from each language (102 definitions). 4 of them were orphaned by this round (`countAgain`, `recount`, `bfHelp2`, `reasonMiscount`) and 30 were already stale. Also removed: 67 earlier definitions that a later one overrode (22 en, 22 hi, 23 od), and the unused `MON` helper. No Thursday strings were left (N16). Each key is now defined once per language: 256 keys in en, hi and od.

**Content budget (English, approximate word counts of copy):**

| | Added | Removed |
|---|---|---|
| Screens | Get help (+1, about 41 words); App lock sheet in Settings (+1, 13 words, moved from Day closed) | the post-reveal recount count screen and its result card (about 10 words) |
| Rows | Reports: Premium preview row (+1, moved) | Day closed: Premium row and lock row (−2, about 9 words plus the 11-word lock card); Reason screen: miscount row (−1, 6 words); result: Count again button (−1, 2 words) |
| Lines | reason on the face, 2 to 3 words per difference; "· Used for the close" on the result (+4); one cash-effect line per adjustment in Details (+8); the profit sentence (+8, replaces the 1-word "Adjustment" amount line); the bridge line (+25, conditional) | "Left unexplained ₹0.00" on explained days (−3); Book found "(sample figures)" (−2) |

Net: one screen and one sheet added, one recount screen path and three rows removed. The words added are the reason on the face, the profit sentence and the conditional bridge line.

**Checked:** rebuild (`build-prototype.mjs`). Then a headless Chromium script with render-shots.mjs's launch settings (412 by 915, scale factor 2) ran en, hi and od at 1.0 and 2.0. It went through: Book found to Get help and Back; count, then the result (no recount; Back to the checklist); Review before and after the fake-note reason; Day closed and its Details; Settings App lock sheet and Turn on; Reports week and custom with Premium opened; Past days; Day detail for Sat 14, Thu 19 and Wed 18; and the Premium empty state. Result: 0 overflow, clip or outside-frame findings and 0 console errors. All 24 named views also load in od 2.0 with no console errors. This is not the full render; a later step runs it.

**Leftovers:**
- `render-shots.mjs` still reads `TC.recount.amount` at load (line 21), and steps J8 `count-again-*` and `day-closed-premium` use controls that no longer exist. Another worker owns that file; it fails at load until it is updated.
- `engine-bridge.ts` still declares an optional `recount?` field on `todayClose`. It is a type only, with no logic, and this round was not allowed to edit that file.
- Book found's lead says "This phone shows nothing until it is restored", which implies a restore will come. This round did not change it.
- The page-chrome note "The Anek fonts are not embedded here" is stale (they are embedded).
- N7 is a product call and was not decided (see the handover report).

### Round 5 (render)

**Planted-defect proofs from the consistency worker's run** (their output files `shots/CONSISTENCY-PLANTED-*.md` are deleted; one line each, copied from those files before deletion; these runs predate this section's final prototype):
- reports: Reports (day) estimated profit for 2026-11-14 +100 paise in data-paise and text, 1 element planted; 5 mismatches (expected to fail).
- daydetail: Day detail sales for 2026-11-19 -100 paise in data-paise and text, 2 elements planted; 6 mismatches (expected to fail).
- attr: Past days money out for 2026-11-16 +100 paise in data-paise only, 1 element planted; 7 mismatches (expected to fail).
- engine: the page engine's sales for 2026-11-13 +100 paise, 1 planted; 11 mismatches (expected to fail).

**Script fixes (render-shots.mjs):** the `TC.recount.amount` read and the `count-again-*` steps were already gone when this step started (line 29 types the story's first count only). Deleted the J8 step `day-closed-premium` (its `tog prem` control left Day closed) and its entry in the screens-per-page list. No assertion, threshold or check was changed. No prototype.html change was needed: the full render found nothing to fix.

**`difference` presence rule (consistency.mjs, changed by the consistency worker), reviewed:** the "Left unexplained" figure is required on a surface when the engine's OP1 difference for that day is non-zero; a zero line may be shown or omitted. This narrows the presence check only for the zero case, which the prototype now hides by decision; every value that is shown is still compared to the engine, to the other surfaces, across combinations and against its visible text, and a hidden non-zero leftover still fails. In this story 19 Nov is left unexplained (non-zero), so the required case is exercised. Not a weakening of what the check protects. Not proven by a planted defect: no plant hides a non-zero line.

**Full render, measured (`node design/proposals/render-shots.mjs`, 6 combos, exit 0, 2 min 18 s wall):**
- PNGs: 381. Rendering problem entries: 0. Unreachable: 0. Console errors: 0 (no console entry in the problems list).
- Tiles in view: scale 1.0, all six in view in 63 of 63 shots; scale 2.0, first four in view in 33 of 33 and all six in 33 of 33.
- Keypad not fully in view at scroll top: 0 findings.
- Screens per page at hi 2.0: review 1.00, review-with-adjustment 1.00, review-details 2.69, day-closed 1.00, day-closed-details 2.69, get-help 1.00, book-found 1.00, day-detail 4.10, day-detail-short 4.03, day-detail-over 2.93, day-detail-correction 3.03, past-days-scrolled 4.74.
- Consistency: 9 days, 2 combinations, 3415 comparisons, 0 mismatches; tapped close vs the story's close checked in 6 combinations, 0 differences.
- Sizes (from `build-prototype.mjs`): prototype.html 557768 bytes, engine bundle 46146 bytes, story 7749 bytes. `story-figures.mjs`: all checks passed.

**Planted defects against this final prototype (re-run, output files not kept):** `--plant-defect=reports` exit 1, 5 mismatches; `--plant-defect=daydetail` exit 1, 6 mismatches.

## Round 5b (CTO decisions A to F, PLAN.md decision 19)

Every figure comes from `SwaftoEngine`; nothing is added by hand. Hindi and Odia copy is DRAFT (H13).

1. **Profit is what the engine says (N7).** `dayFigures` gains `profitShown`: the engine's `profitAfterCashDifference` for a counted day, `estimatedProfit` for an uncounted one (it returns null there). `periodTotals` gains `profitShown`: that figure per day, through `money.sum`. `profit` keeps the engine's `estimatedProfit` (story-figures.mjs checks it against `monthAtAGlance`). Every "Estimated profit" (Review, Day closed and Day detail Details, Reports period) renders `profitShown` under the unchanged `data-fig="profit"`; consistency.mjs maps that name to `profitShown` (`FIELD_OF`). The supplier-payment line condition uses the shown figure. Profit copy: the adjustment sentence stays (it is true: the adjustment is inside `estimatedProfit` and the OP1 difference is then 0, so -₹50.00 is counted once); a new sentence names what is left unexplained when it is non-zero ("Estimated profit includes +₹20.00 left unexplained at the count."); the basis line now says cash short or over left unexplained is taken off or added.
   Sat 21 (engine, node): explained, estimatedProfit 180000, profitAfterCashDifference 180000; left unexplained, estimatedProfit 185000, profitAfterCashDifference 180000. Prototype by taps: ₹1,800.00 on Review before the reason, Review after and Day closed, both ways; only the face reason and the profit sentence differ.
2. **No Undo on a closed day (O-5).** The Reverse sheet, `reverseDo`, `S.held` and its toast are gone. The closed day's lock sheet lists its live entries (corrections excluded); tapping one (or a Today row) opens "Amount that was missed": the entry, an empty amount, the keypad, "Post a correction". Saving calls the engine's `buildCorrection` (same section and mode, `correctsDayId`, `refersToEntryId`, additive only). **Design addition, needs a decision (O-10):** the engine records a correction on a later day than the one it corrects, and today is closed, so the prototype opens the next business day (opening from `openingAfter`) and posts it there. J9-05 fixed: "book changed since" compares the book at the count with the engine's book now minus its adjustment lines, so an adjustment no longer counts as a change.
3. **O-9 accepted:** labels read "accepted, decision 19".
4. **Consistency rule restored.** `difference` (Left unexplained) is required on every counted day, zero included; Details shows "Left unexplained ₹0.00". New plant `zerodiff` removes that line on Day detail for Sun 15 Nov (engine OP1 0) and refuses to count if that day is not zero.
5. **Story clock.** `seed-story.json` gains `now` ("10:10"). No `new Date` remains in the prototype. The last-sent time starts at the open day's latest entry (10:05); a fact recorded in a session is stamped from the story clock, which then moves one minute. Measured, two fresh runs: the chip read "On the server · 10:05" on Today, Ledger, Reports and Settings, and "On the server · 10:11" on all four after one sale was sent; the two runs gave identical text.
6. **Renders.** New step NAV `premium-reports` (key). NAV `past-days-scrolled` now scrolls `.main` so the Past days heading is at the top, waits two frames, and asserts the heading is inside the visible area. J9 steps: `closed-today-locked` (asserts no "book changed since"), `locked-sheet`, `correction-amount`, `correction-typed`, `today-after-correction` (asserts a later day opened, the closed day's engine record is byte-identical, a correction row exists).

**Full render, measured (`node design/proposals/render-shots.mjs`, exit 0, 2 min 15 s):** 390 PNGs; 0 rendering problem entries; 0 unreachable; 0 console errors; tiles in view at 1.0 in 60 of 60 shots, at 2.0 first four in 33 of 33 and all six in 33 of 33; keypad-not-in-view 0; consistency 9 days, 3543 comparisons, 0 mismatches; tapped close vs story close in 6 combinations, 0 differences. `prototype.html` 565129 bytes, bundle 46401, story 8205. `story-figures.mjs`: all checks passed. Screens per page at hi 2.0: review 1.00, day-closed 1.00, review-details 3.03, day-closed-details 3.03 (the Details view grew by the Left unexplained line and the longer basis line), past-days-scrolled 4.88, day-detail-over 3.15.

**Planted defects against the final prototype (`consistency.mjs --plant-defect=...`; output files deleted after these lines were copied):**
- reports: Reports (day) estimated profit for 2026-11-14 +100 paise, data-paise and text, 1 element planted; 5 mismatches; exit 1.
- daydetail: Day detail sales for 2026-11-19 -100 paise, data-paise and text, 2 elements planted; 6 mismatches; exit 1.
- zerodiff: Day detail "Left unexplained ₹0.00" for 2026-11-15 removed, 1 element; 1 mismatch ("difference is missing ... it applies to this day"); exit 1.

## Round 6 item 1 (G7: record a purchase)

Every figure comes from `SwaftoEngine`; nothing is added by hand. Hindi and Odia copy is DRAFT (H13), not reviewed.

1. **Purchases is a step of the day-close list.** `stepKeys` gains `purchase` after Udhar sales, in the order of the engine's section list (`apps/mobile/src/screens/T5.tsx` SECTIONS: cash, UPI, udhar sales, purchase, expense, ...). The counter now reads "n of 9 steps" on Close the day and on Today's button. The step has the same "Nothing today" option, is done when a live purchase exists, and shows the count and the engine's P5 total (`engine-bridge.ts` `stepTotals.purchase = p5NetPurchase`). Its label is the button that opens the entry (there is still NO purchase tile on Today).
2. **Entry.** The existing entry screen with kind `purchase`, title "Purchase" (T9 `act.purchase`). Modes: Cash, UPI, "On credit from the supplier" (engine mode `udhar`), none preselected; amount on the keypad, empty. The supplier row (the existing picker, supplier list) appears only once On credit is chosen, because `parsePurchaseEntry` requires a party only on `udhar` (`partyRule`: required on udhar, optional otherwise); switching back to Cash or UPI clears the chosen supplier, so nothing hidden is saved. Saved through `addEntry` then `E.makeEntry` (`ENTRY_PARSERS.purchase`), section `purchase`. Only a cash purchase moves the drawer: that is the engine's P2/P3. Saved lines: cash "Saved ₹X on this phone."; UPI the existing UPI line; credit "Saved ₹X owed to <supplier>, nothing from the drawer." Mode, supplier and amount are cleared after Save. T9's `FORM_C_PURCHASE_COMMITS` also offers `Other`, and labels credit "Udhar"; this prototype offers the three modes the design names (noted in a code comment).
3. **Today's list** names the mode: "Purchase · Cash / UPI / On credit", with the supplier after it.
4. **Story.** `seed-story.json` adds `e21-7` on the open day (21 Nov): a purchase ON CREDIT from Mahesh Traders, ₹600, 09:52. On credit, so the J8 count (₹5,850), the book at the count (₹5,900) and "Short by ₹50.00" are unchanged. It lowers today's estimated profit after the story's close from ₹1,800.00 to ₹1,200.00 (story-figures: "today after the J8 close ... profit 1200.00") and makes the shop owe Mahesh Traders ₹600.00 (P8 today 600.00). Closed days with purchases are unchanged: 13 Nov (two), 16 Nov, 20 Nov. `story-figures.mjs` has no fixed expected totals, so none was edited.
5. **New strings** (en, hi DRAFT, od DRAFT): `onCreditSup`, `onCreditW`, `chooseModePur`, `savedPurCredit`. Named view `#view=purchase`. J8 task text mentions the Purchases step.
6. **Render (`render-shots.mjs`).** New J8 steps 18 to 21 on a fresh J8 session (the story reseeded), after Day closed, so J8-01 to J8-17 keep their numbers and the close stays the story's close: `purchase-entry` (key), `purchase-mode-chosen`, `purchase-typed` (the story's second supplier, Biswal Wholesale, from the picker; 450 typed by the script), `purchase-saved` (key). Assertions: no purchase tile on Today; today's story purchase is in Today's list with its mode; Purchases step directly after Udhar sales; the counter text equals the step list; the step opens the entry; on open, amount empty, no mode selected, modes exactly cash/upi/udhar, no supplier row, Add disabled; after On credit, a supplier row; after Save, exactly one entry appended, `purchase/udhar/p-biswal/45000`, the engine's expected cash unchanged, a saved line, nothing carried over. No existing assertion, threshold or check was changed.

**Checked (measured):** `build-prototype.mjs` ok (bundle 46553 bytes, story 8623, prototype.html 568903). `story-figures.mjs`: all checks passed. `consistency.mjs`: 9 days, 2 combinations, 3543 comparisons, 0 mismatches. Quick render (`--quick`, en 1.0 and hi 2.0, out to a temp dir, not `shots/`): 136 PNGs, 0 problem entries, 0 unreachable, 0 console errors, consistency 0 mismatches, tapped close vs story close checked in 2 combinations with 0 differences. Opened by eye: J8-01 dayclose-start en s1 ("6 of 9 steps", Purchases 1 · ₹600.00), J8-19 purchase-mode-chosen en s1, J8-21 purchase-saved hi s2, J2-01 today en s1. A scratch probe (not kept) planted a prefilled amount with a preselected mode, and a row word without the mode: both would be flagged by the new checks; it also measured, through the engine, a ₹100 cash purchase moving expected cash 590000 to 580000, a ₹100 credit purchase leaving it at 580000, and a credit purchase with no supplier refused ("a purchase on credit must name the supplier it is owed to."). The full render was NOT run in this item.

**Left:** the other close-list entry steps (sales, money out, ...) still do not open their entry screens (their tiles do); only Purchases does. The G7 Reports bridge (Sales − Purchases − Expenses lines on the period card) and the "no profit headline" ruling are not part of this item.

## Round 6 item 2 (G7 / N19: the profit bridge)

Every figure comes from `SwaftoEngine`; nothing is added by hand. Hindi and Odia copy is DRAFT (H13), not reviewed.

1. **Engine (`engine-bridge.ts`).** New `ProfitBridge` on `dayFigures(...).bridge` and `periodTotals(...).bridge`, plus `bridgeTotal`. Each line is read off the engine's own working lines: sales, purchases and expenses from `estimatedProfit` (`working.net_sales`, `working.purchase_all_modes`, `working.expenses_all_modes`); adjustments = its signed `adjustment.*` lines (only profit-moving types appear there); unexplained = the `working.cash_short` (−) / `working.cash_excess` (+) line of `profitAfterCashDifference` (0 when uncounted); profit = `profitShown`; took = P2's withdrawal line (beside, never a term). `hasAdjustments` / `hasUnexplained` say whether the engine has the component at all. A day uses the input as checked (an open day's count applied), as `profitShown` does. A period is `money.sum` of each line over its counted (closed) days. `bridgeTotal` re-adds the lines with `add`/`subtract`, and the bridge throws if they do not reach the profit exactly.
2. **One component (`bridgeBlock`, `prototype.html`)** on the Reports card (day, week, month, custom) and in Details on Review, Day closed and Day detail. Lines: Sales; Purchases (−); Expenses (−); Adjustment (±, when the engine has a profit-moving adjustment or it is non-zero); Left unexplained (±, on every counted day or period, zero included); a ruled "= Estimated profit"; beside it a dashed box "Money you took ₹X / Not in profit" (unsigned, outside the sum, D3); then "Supplier payments settle what you owed. They are not in profit." only when the day or range has a supplier payment. `data-fig` on every line: `sales`, `purchases`, `expenses`, `adjustmentProfit`, `unexplained`, `profit`, `took`; also `data-bridge-term` (its sign), `data-bridge-total`, `data-bridge-aside`. In Details the Left unexplained amount also carries `data-fig="difference"` (the same OP1 figure), so the separate top "Left unexplained" line is gone.
3. **Removed** (24 string definitions, en, hi, od): `profGap` (the long supplier-payment sentence, with its `profitGap`/`gapLine` condition), `profUdhar`, `profBasis`, `profStock`, `profIncl`, `profDiff`, `howWorked` with its "How is this worked out?" button and the `basis` sheet, and `basis` (already unused). The Reports card's Sales / Money out / Estimated profit / Money you took cells are replaced by the bridge, so **Money out is no longer on the period card** (it stays on each Past days row). **Added** (en, hi DRAFT, od DRAFT): `brSup`, `notInProfit`. The Adjustment line reuses `adjLine`; a longer "Adjustments that change profit" label wrapped to three rows at hi 2.0 and was dropped.
4. **Hook.** `window.__story.showReports(period, date, to)` takes an optional end date for a custom range.
5. **Checks.** `consistency.mjs`: `unexplained` maps to `bridge.unexplained`; `adjustmentProfit` and `unexplained` are required wherever the engine has the component. On Day closed, Day detail and Reports (day) for every story day, and on Reports week, month and custom (2026-11-14..2026-11-19), the visible bridge lines are re-added from their visible text (a leading "-" subtracts) and must equal the visible total, and the same with `data-paise` and each term's sign; exactly one total; money you took shown beside it and not a term. Period lines are compared with the node engine's `periodTotals(...).bridge` and `profitShown`, and between en 1.0 and hi 2.0; the node bridge is checked against each day's own figures. New plant `bridgesum`: the Purchases line on Reports week loses its minus sign in the visible text only. `story-figures.mjs`: the bridge adds up per day, month and last 7 days, and period lines equal the period totals. `render-shots.mjs`: new step NAV `reports-bridge-week` (key: 1.0 and 2.0), appended after `premium-empty` so no earlier step is renumbered (it is NAV-17); its check requires the first bridge line, the total and money you took in view. Descriptions of review-with-adjustment, review-details and day-closed-details updated. No existing assertion, threshold or check was loosened.

**Measured.** `build-prototype.mjs`: bundle 48347 bytes, story 8623, prototype.html 566050. `story-figures.mjs`: all checks passed (month, story book with today open: 16,700.00 − 6,300.00 − 1,120.00 − 200.00 + 20.00 = 9,100.00; took 3,000.00 not in it). `consistency.mjs`: 9 days, 2 combinations, 3739 comparisons, **60 bridge-sum checks** (9 days × 3 surfaces × 2 combinations, plus 3 periods × 2), 0 mismatches. Week as rendered (en 1.0): ₹12,000.00 −₹4,400.00 −₹1,020.00 −₹50.00 +₹20.00 = ₹6,550.00, money you took ₹2,000.00 beside it.

**Planted defects** (`consistency.mjs --plant-defect=...`; the `shots/CONSISTENCY-PLANTED-*.md` files were deleted after these lines were copied):
- reports: Reports (day) estimated profit for 2026-11-14 +100 paise, data-paise and text, 1 element; 7 mismatches (now including the bridge sum); exit 1.
- daydetail: Day detail sales for 2026-11-19 −100 paise, data-paise and text, 2 elements; 8 mismatches; exit 1.
- zerodiff: Day detail difference for 2026-11-15 removed, 1 element; 1 mismatch ("difference is missing"); exit 1.
- bridgesum: Reports week Purchases minus sign removed from the visible text, 1 element; 1 mismatch ("the visible bridge lines add up to 15350.00 but the bridge shows Estimated profit 6550.00"); exit 1.
- Also re-run (output to a temp dir): attr exit 1, 6 mismatches; engine exit 1, 13 mismatches.

**Quick render** (`render-shots.mjs --quick`, en 1.0 and hi 2.0, output to a temp dir): 138 PNGs, 0 problem entries, 0 unreachable, 0 consistency mismatches, tapped close vs the story's close checked in 2 combinations. A first quick run flagged NAV-17 hi 2.0 (sales line out of view); fixed by the shorter Adjustment label and by scrolling to the first line, not by changing the check. Screens per page: review-details and day-closed-details 1.19 (en 1.0) and 2.27 (hi 2.0); reports-custom 2.60 and 5.47. Opened by eye: NAV-17 reports-bridge-week en s1 and hi s2; J8-17 day-closed-details en s1 (Sat 21), plus a scratch shot of it scrolled to the bridge (₹2,000.00 −₹600.00 −₹150.00 −₹50.00 ₹0.00 = ₹1,200.00; money you took ₹0.00 beside it). The full render was NOT run.

**Content budget (English):**

| | Added | Removed |
|---|---|---|
| Strings | `brSup` (11 words), `notInProfit` (3) | 8 keys, 129 words: `profBasis` 36, `profGap` 25, `basis` 19 (unused), `profStock` 17, `profUdhar` 10, `profDiff` 9, `profIncl` 8, `howWorked` 5 |
| Details (Review, Day closed, Day detail) | Adjustment row (adjustment days); Money you took box (3 words + "Not in profit"); "= " before Estimated profit; supplier line (11, supplier-payment days only) | udhar, basis and stock sentences (63 words, every day); "includes" sentences (8 or 9 words when present); gap sentence (25, when shown); the separate top Left unexplained line |
| Reports card | rows Purchases, Expenses, Adjustment, Left unexplained (1 to 2 words each); "Not in profit"; supplier line (11, when a supplier payment is in range) | basis paragraph (36) and the How is this worked out? button (5); the basis sheet (53); gap sentence (25, when shown); the Money out cell |
| Source (`prototype.html`, bundle and `//` lines excluded, diff) | 42 lines | 47 lines |

**Left / risks:**
- Day closed and Day detail now show money you took twice (summary block, signed "-₹X"; bridge box, unsigned) and the adjustment amount twice (its cash-effect line, then the bridge's Adjustment line, which is its profit effect). Same engine figures, checked equal; a reader may see repetition.
- Money out is gone from the Reports period card. It was the figure behind N19's "does not add up"; a reviewer may still want it.
- Pre-existing, not changed: the custom-range pickers set `S.cf=+cf.value` (and `S.ct`), which turns an ISO date into NaN: measured, choosing 14 Nov in the From picker left `S.cf` = NaN and the page threw "Not an ISO date (YYYY-MM-DD): NaN". The hook and the consistency run set the dates directly and do not exercise it.

## Round 6 item 3 (N9: see what a correction does before posting it)

Every figure comes from `SwaftoEngine`. Hindi and Odia copy is DRAFT (H13), not reviewed. O-10 (post on the next business day) is unchanged.

1. **Engine (`engine-bridge.ts`).** New `correctionPreview(book, originalId, amount, postDay)`. It loads the book without and with the pending correction (built by `buildCorrection`, additive only) and writes nothing. If `postDay` has no day record it adds one, opening from `openingAfter`, the same way `openNextDay` does. Returns: the entry with its live corrections before and after; that section's day figure on `postDay` (`cashSales`, `udharSales`, `purchases`, `expenses`, and so on) before and after; `expectedNow(postDay)` before and after; `originalDayUnchanged` (the corrected day's `dayFigures`, byte-identical); and `sameAsOriginal`.
2. **Flow (`prototype.html`).** On "Amount that was missed", the button now reads "See what this changes" and opens a new screen, "Check before posting". That screen shows: the entry; "This entry ₹A → ₹B (+₹X)"; "<section total> on <post day> ₹C → ₹D"; "Cash by your book on <post day> ₹E → ₹F"; "<closed day> stays closed and does not change."; a warning when the typed amount equals the entry's own amount; and one line on D1. Then "Post this correction" (`corrSave`, unchanged) and Back (the amount is kept). The D1 line reads: "Nothing posted is ever deleted. A correction can only add what was missed; a wrong one can be cancelled from its row only while <post day> is open." I measured that this is true: a correction on the open next day was cancelled with Undo this entry, with no refusal. I did **not** write "a correction is undone by posting another correction". This engine's corrections only add, so one correction cannot take back another.
3. **Post another correction.** It appears on the posted-correction note on Today, in the open-day correction row's sheet and on each correction line in Day detail. Each opens the same flow for the corrected entry.
4. **N25 (copy).** The Today note now reads "Correction posted on {post day}: +{x} to {entry}, {day} {time}." It names the entry correctly when it lands on the next day. The Day detail line now has one line per live correction, naming the entry and the amount (before, it had one line per posting day).
5. **Render.** The J9 step `today-after-correction` was replaced by `correction-preview` (J9-07, key) and `correction-confirm` (J9-08, key). The old step's checks moved into `correction-confirm` unchanged, so J9-07 now names a different screen. Added checks: every preview figure is compared with the node engine's `correctionPreview` on the story book with today closed (`nodeEngine().book`, newly exposed), by `data-paise` and by visible text; no reduction is shown; the preview wrote nothing; Confirm and Back are present; after posting, the day figure and cash on the post day equal the preview's "after"; the closed day is unchanged; the note with Post another correction is present.
6. **Removed:** `bothStay` (en, hi, od) and its line on the locked sheet (the D1 line replaces it). **Added:** 11 keys (`corrCheck`, `corrPrevTitle`, `corrThis`, `corrOnDay`, `corrCash`, `corrStays`, `corrSame`, `corrD1`, `corrPost`, `corrAnother`, plus the rewritten `corrBanner` and `corrPosted`), and one screen (the preview).

**Checkpoint (measured):** `build-prototype.mjs` prototype.html 574010 bytes. Quick render (en 1.0, hi 2.0, output to a temp dir): 141 PNGs, 0 problem entries, 0 unreachable, consistency 3739 comparisons, 60 bridge-sum checks, 0 mismatches. A first quick run flagged J9-07 hi 2.0 (the before → after pair did not fit). I fixed that by letting the pair wrap at the arrow, without changing the check. Opened by eye: J9-07 en s1 and hi s2.

## Round 6 item 3b (picker)

The Reports custom-range From and To selects now store the ISO string (`S.cf=cf.value`, `S.ct=ct.value`) and keep From <= To with `E.compareIsoDate` (a string compare). They had set `+cf.value`, which turned a date into NaN and threw "Not an ISO date (YYYY-MM-DD): NaN". New render step `reports-custom-picked` (NAV-18, key, last in the NAV list so nothing is renumbered): the real selects are driven with `page.selectOption` (From 14 Nov, To 19 Nov), and it fails if the pickers do not read the picked dates, the header or card do not show "14-19", or NaN appears. Any console or page error during the step is a problem entry (the per-combination error list is already counted as problems). Measured on the quick render (en 1.0 and hi 2.0): 0 problem entries, 0 console errors. Shot: `NAV-18-reports-custom-picked-<lang>-s<n>.png` (Reports, 14-19 Nov, pickers and the bridge card).

## Round 6 item 4 (N23, N24, NAV-16 and the round-5 severity-2 pass)

Hindi and Odia copy is DRAFT (H13), not reviewed.

- **N23** (J8-11 "Nothing is adjusted" vs NAV-08 profit includes the ₹20): `reasonNoneNote` now reads "The cash is not adjusted. The difference stays in the record as unexplained and is counted in Estimated profit." (en, hi, od). The old "nothing is adjusted" wording is gone. Wording change only; profit is unchanged (decision 19).
- **N24** (J9-03 "Tap an entry to cancel or correct it." under "Today is closed."): on a closed day the line reads `tapToAdd`, "Tap an entry to add what was missed." (en, hi, od).
- **NAV-16** was slug `premium-empty`, files `NAV-16-premium-empty-<lang>-s<n>.png`: a preset that emptied the book and showed "No closed days" under a week that has 7. It is now slug `premium-preview`, files `NAV-16-premium-preview-<lang>-s<n>.png`: the story, closed as the story closes it, Reports week 15-21 Nov, Premium preview open ("Your best day so far: Sat 14 Nov, sales ₹3,700.00"). The step asserts the figure equals the node engine's best day over the story days and that it is in view. The empty-state string `premEmpty` stays in the app for a genuinely new book but no render step reaches it now (a coverage gap, stated).
- **Severity-2 pass (PHASE4-PANEL-ROUND5 section 6, item 3):**
  - "Explain ₹50 and close" on the Review button: done (`explainClose`, en, hi, od), shown when there is a difference.
  - Foot padding on the refusal sheet at 2.0: `.sheet` bottom padding raised from 12px to 24px (times the font scale), for every sheet.
  - "Shows as paid ahead": reworded earlier to "money paid before you buy" (`savedSup`, `advance`); no "paid ahead" remains.
  - "only on this phone" and "sending now" together: the sync sheet's extra "On this phone only: n" paragraph is removed; the banner already says it (waiting: "n on this phone only. Will send ...", or "Sending n now").
  - "box" versus "drawer": the visible copy says "drawer" throughout; the only "box" left is the Today tab's icon name and a code comment, not copy.
  - NAV-09 note names the entry and the amount: done in item 3 (N25).
  - Shorten the profit paragraph: done in item 2 (the bridge replaced it; 129 words removed).
  - Draft hi/od jargon (प्रभेद / ସମନ୍ୱୟ / ଗୃହୀତ / टाइप किए समायोजन): **skipped**, it needs a native reviewer (H13). The terms were not changed and nothing is marked reviewed.
  - Instrument item (Wed 18 part 3 in CORE at 2.0) and persona files: **skipped**, the panel's instrument, not the prototype.
- **Content budget (English):** added: 0 new keys. Reworded: `reasonNoneNote`, `tapToAdd` use. Removed: the sync sheet paragraph (6 words; its key `syncPhone` is now unused, left in place), and the `premempty` preset.

## Round 6 final (full render, consistency, planted defects)

Hindi and Odia copy is DRAFT (H13), not reviewed.

**Fixes made at the source after the first full render** (the first full run had 4 problem entries; none was relaxed):
- NAV-17 en 2.0 and od 2.0: the bridge total and the Money you took box did not fit in view. The bridge's line text is now capped at 1.5x (`.bridge .line`), so a label and its amount stay on one line at 2.0.
- J6-03 od 2.0: the saved supplier-payment message hid the last keypad row. `savedSup` shortened in en, hi, od ("It is money paid before you buy."; the reason, "You owed them nothing", stays behind Why?).
- J9-08 od 1.0: 4 of 6 action tiles in view. Odia `corrBanner` and `boxHidden` shortened (draft copy).
- One run showed NAV-03 en 2.0 "past-days-heading-not-in-view" and the next run, unchanged, did not: a scroll-timing flake, seen once, not reproduced in the final full run.
- New debugging aid in `render-shots.mjs`: `--combos=en:2,od:2` renders only those combinations; it refuses to run without `--quick` or `--out`, so it can never replace `shots/`.

**Final full render** (`render-shots.mjs`, six combinations, one background process): 429 PNGs, 0 problem entries (overflow, clipped text, outside the frame, console errors, keypad, tiles), 0 unreachable, 0 console errors, consistency 9 days, 2 combinations, 3739 comparisons, 60 bridge-sum checks, 0 mismatches; tapped close vs the story's close checked in 6 combinations. Today tiles: scale 1.0, 60 shots, all six in view in 60; scale 2.0, 36 shots, the four most used in view in 36, all six in view in 36. `story-figures.mjs`: all checks passed. prototype.html 574605 bytes.

**Planted defects** (`consistency.mjs --plant-defect=...`; the `shots/CONSISTENCY-PLANTED-*.md` files were deleted after these lines were copied):
- reports: Reports (day) profit for 2026-11-14 shows 3351.00 vs 3350.00; exit 1.
- daydetail: Day detail sales for 2026-11-19 shows 2399.00 vs 2400.00; exit 1.
- zerodiff: 1 mismatch, "Day detail: difference is missing" (2026-11-15); exit 1.
- bridgesum: 1 mismatch, Reports week lines add up to 15350.00 but the bridge shows 6550.00; exit 1.

**Skipped:** hi/od jargon review (needs a native reviewer, H13); the panel's instrument items; `premEmpty` (the empty-state copy) is no longer reached by any render step. Unused string `syncPhone` left in place.

## Round 7 item 1 (N12 + N27: the Supplier tile and suppliers in the Ledger) [checkpoint: code landed, render pending]

Hindi and Odia copy is DRAFT (H13), not reviewed. Every figure is the engine's (`SwaftoEngine.dues(book, 'supplier', day)`, duesByAge, P8).

- Today keeps exactly six tiles. The tile formerly "Pay supplier" is now "Supplier" (`tilePay`: en, hi, od). It opens the supplier picker (`R.suppick`), then `R.supchoice`: "You owe Mahesh Traders ₹600.00" first (`supOwes`, or `supOwesNone` when the engine has no due), then two buttons: **Bought** (a purchase: the same entry screen as the close-list purchase, the mode chosen explicitly, Cash / UPI / On credit, the supplier already chosen and kept on screen) and **Paid** (the existing supplier-payment entry). The Purchases row of the day-close list is unchanged.
- Ledger tab: two lists under two headings, "Customers who owe you" and "Suppliers you owe" (`ledgerCust`, `ledgerSup`), the second from duesByAge 'supplier' ("You owe ₹600.00"); empty states `noPeople`, `noSupDue`. No tile added.
- Content budget: added 21 keys per language (`supOwes, supOwesNone, supBought, supBoughtSub, supPaid, supPaidSub, chooseSup, payWithin, payExcess, payNone, payRowWithin, payRowExcess, payRowNone, ledgerCust, ledgerSup, youOwe, noSupDue, moLead, moPur, moExp, moSup, moOth`; the last five serve item 4), two screens (`suppick`, `supchoice`). Removed: `savedSup`, `advance` (item 2), the Why? sheet `adv`, the tile word "Pay supplier" (the Paid entry screen header keeps `paySup`).

## Round 7 item 2 (N11: payment copy follows what is owed) [checkpoint: code landed, assertions pending]

- `engine-bridge.ts`: new `supplierPaymentEffect(book, partyId, amount, day)` (what a payment about to be saved does) and `paymentEffectOf(book, entryId)` (a payment already in the book). Both read duesByAge before and after the payment: `owed`, `settles` = owed before minus owed after, `advance` = amount minus settles, so an advance appears only for the part above what is owed.
- The saved line (Paid) is built from it: within owed "Saved ₹300.00. Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders."; with an excess "... Settles ₹600.00 of the ₹600.00 you owe Mahesh Traders, and an advance of ₹300.00."; owed nothing "Saved ... You owe X nothing, so this is an advance of ...". Measured by hand on en: 900 typed against 600 owed shows exactly the second line. The unconditional line ("It is money paid before you buy"), its Why? text ("You owed them nothing") and the `adv` sheet are deleted in all three languages.
- Day detail shows the same copy as a sub-line on each supplier-payment row (`payRowWithin/Excess/None`), so every seeded payment has visible copy to check (one is seeded: e18-2, Wed 18 Nov, ₹2,000.00 against ₹2,000.00 owed). The story needed no edit.

## Round 7 item 3 (N10: Post a correction from the Day detail of any closed day) [checkpoint: code landed, render pending]

- Each live entry of a closed day's Day detail is now a row button with a second line "Post a correction" (cancelled entries and entries that are themselves corrections stay plain rows, as on Today). It opens the same flow: amount screen, "Check before posting" (J9-07), "Post this correction" (J9-08). The new entry is posted on the open day, or on the next business day when today is closed (O-10, unchanged); the corrected day is never written (D1, D7).
- New render steps (appended last so no earlier step is renumbered): `day-detail-correction-fri20` (key; fresh session, today open; Day detail of Fri 20 Nov, Post a correction on its purchase entry e20-2, the story's correction amount typed, the preview) and `day-detail-correction-fri20-posted` (after Post this correction). The checks: every Fri 20 entry offers the button; the preview figures equal the node engine's `correctionPreview`; Fri 20's whole engine record (`window.__story.figures`) is byte-identical before the preview, at the preview and after posting; exactly one entry is appended, referring to e20-2, on the open day; the "stays closed" line is in view.
- J9-07 (c): "Fri 20 Nov stays closed and does not change." moved from the foot of the preview to directly under the entry heading (nothing removed, one line moved), so it is above the fold at hi and od 2.0; the check `correction-preview` now fails if the line is below the fold.

## Round 7 item 4 (N28: Money out names its parts) [checkpoint: code landed, render pending]

- What the number is, unchanged: `moneyOut` = P2 (`primary.ts totalCashPaid`) without the withdrawal line = **cash** purchases + **cash** expenses + **cash** supplier payments (+ a cash refund paid, none in the story). It is cash only (D2): a purchase paid by UPI or taken on credit is not in it, which is why it differs from the bridge's Purchases (all modes). Money you took is NOT in it; it is shown beside it, as before.
- It is now decomposed with the engine's own working lines (`moneyOutParts` in `engine-bridge.ts`, read from `working.cash_purchase`, `working.cash_expenses`, `working.cash_party_payment`; a fourth `other` = the remainder, zero in the story and then not shown). Shown as one extra muted line: Past days rows: "Money out ₹3,220.00 = cash purchases ₹3,000.00 + cash expenses ₹220.00"; the day summary (Review, Day closed, Day detail): "Money out = cash purchases ... + ..."; the Reports card (day, week, month, custom): "Money out ₹7,420.00 = ...", beside the bridge, with the existing "Supplier payments settle what you owed" sentence; the drawer detail sheet and the count result: the same line under "Went out". A zero part is not shown. Today's hero (the hidden-by-default one-line "Came in / Went out") is not decomposed: its drawer detail is.
- Past days rows: the Sales and Money out figures moved to a line each (they were one line), so a row has one more line (the parts wrap under the figure at 1.0).
- consistency.mjs: on Day closed, Day detail, the Past days row, Reports (day), and Reports week, month and custom: the visible parts add up to the visible money out (text and data-paise), equal the node engine's `moneyOutParts`, a part the engine has is shown once, a zero part is not shown. `render-shots.mjs` also checks every Past days row in `past-days-scrolled`.
- Planted defect `--plant-defect=moneyout`: Day detail of Wed 18 Nov loses its "cash supplier payments" part.

## Round 7 item 5 (small fixes) [checkpoint: code landed, render pending]

- (a) Money you took: the bridge aside printed "₹X" unsigned while the summary, the hero, the drawer detail and the entry rows print "-₹X". The aside now prints "-₹X" (`sg("-", ...)`); zero prints no sign. consistency.mjs checks it on every bridge (a non-zero aside needs the leading minus) and checks that every `took` on one surface has the same convention.
- (b) The Details arrow: `.tg.open svg:last-child{transform:rotate(90deg)}` already existed. I kept it and added a check to `review-details`: with Details open, the arrow's computed transform must not be "none". (Not a code change; recorded so the panel's J8-15/17 note is answered by a test, not a claim.)
- (c) The lock line: see item 3.
- (d) O2: Book found reads "Your book is safe on our server. This version cannot bring it back to this phone yet." (`bfLead`), then only the facts "On the server for this number: n entries, the last on <day>." (`bfBody`; the old body repeated the restore sentence). Get help (`ghTrue`) now opens "Your book is safe on our server, and nothing is deleted. This version cannot bring it back to this phone yet." The old "This phone shows nothing until it is restored." and the "until it is brought back" forms are gone in all three languages. The steps `book-found` and `get-help` now fail if any restore wording (en "restor"; hi, od equivalents listed in the script) is on the screen, if the lead is missing, or if Get help is missing.
- (e) J8-19: with On credit chosen and no supplier the footer button reads "Choose a supplier first" (`chooseSup`, en, hi, od); the step `purchase-mode-chosen` checks it. The same string serves the Supplier flow.

## Round 7 final (full render, consistency, planted defects)

Hindi and Odia copy is DRAFT (H13), not reviewed. Measured, final run (`render-shots.mjs`, six combinations, one background process; `shots/` was emptied of PNGs at the start and regenerated, 468 PNG files on disk, 468 reported by the run):

- PNGs 468; problem entries 0 (overflow, clipped text, outside the frame, console errors, keypad, tiles); unreachable 0; console errors 0; keypad findings 0.
- Today tiles: scale 1.0, 63 shots, all six in view in 63; scale 2.0, 36 shots, the four most used in view in 36, all six in view in 36. Today still has exactly six tiles.
- Consistency: 9 days, 2 combinations, 4748 comparisons (3739 in round 6), 60 bridge-sum checks, 0 mismatches. New: money-out reconciliation 78 checks, Money you took sign convention 54 surface checks, seeded supplier-payment copy vs the engine 2 (one seeded payment, e18-2, in two combinations), Ledger 8. Tapped close vs the story's close checked in 6 combinations. `story-figures.mjs`: all checks passed (no story change was needed: the owed case is in the story, Mahesh ₹600 owed on Sat 21; the within-owed and excess cases are made by the render steps and compared with the node engine).
- Two defects found by the first full run and fixed at the source (nothing relaxed): (1) Odia tile "ଯୋଗାଣକାରୀ" 155 px in a 150 px tile at 2.0 on 13 shots: the Odia `tilePay` now carries a zero-width space after "ଯୋଗାଣ" so it can wrap (a draft word break a native reviewer should look at); (2) the Odia saved line for Paid with an excess hid half the keypad's last row at 2.0: the Odia payment strings no longer repeat the supplier's name (the supplier is on the screen directly above), so they are shorter. A first quick run also flagged the Past days row at hi 2.0 (a figure wrapper made the whole "Short by ..." sentence unbreakable) and the Ledger supplier row: the no-wrap rule was narrowed to amounts, and the supplier row puts "You owe" under the name.
- prototype.html: 585403 bytes (574605 in round 6).

**Planted defects** (`consistency.mjs --plant-defect=...`, output sent to a scratch folder, so no `shots/CONSISTENCY-PLANTED-*.md` file exists):
- reports: Reports (day) 2026-11-14 bridge lines add up to 3350.00, total shows 3351.00; exit 1.
- daydetail: Day detail 2026-11-19 bridge lines add up to 2269.00, total 2270.00 (sales 2,399.00 vs 2,400.00); exit 1.
- zerodiff: Day detail 2026-11-15 "difference is missing"; exit 1.
- bridgesum: Reports week lines add up to 15350.00, the bridge shows 6550.00; exit 1.
- paycopy (new): Wed 18 Nov payment e18-2 shows an advance for a payment within what was owed (owed 2000.00, advance 0.00); 3 mismatches; exit 1.
- moneyout (new): Wed 18 Nov Day detail, the visible parts add up to 100.00 and the visible money out is 2100.00; "cash supplier payments" missing; 4 mismatches; exit 1.

**Skipped / not done:** the Today hero's one-line "Came in / Went out" is not decomposed (its drawer detail is); hi/od jargon review (needs a native reviewer, H13); Today's own supplier-payment rows carry no payment-copy line (Day detail and the saved line do); the old-flow unused strings (`syncPhone`, `premEmpty`, `chooseParty` for suppliers) left in place.

## Round 7b (the four S3 copy findings of LEAD-RULING round 7)

Hindi and Odia copy is DRAFT (H13), not reviewed; every new hi/od string below is a short draft.

1. **NAV-20 / J9-07.** The preview keeps "<day> stays closed and does not change." (above the fold, check unchanged) and adds one line under it, `corrPostsOn`: "The +₹150.00 is posted on Sat 21 Nov." Both day and amount are the preview's own (`pv.postDay`, `pv.added`; the next business day when today is closed, O-10). The first row is relabelled (`corrThis` now takes the corrected day): "Fri 20 Nov entry, with this correction". No figure changed.
2. **J8-12.** New key `typeAmt` ("Type the amount"; hi, od drafts) is used only by the adjustment amount screen. `typeToAdd` is untouched for the other entry kinds.
3. **Footer after a save.** Right after a save (toast present, no amount, no mode) the footer shows a pair of buttons, "Done" (primary, back to Today; `doneSave`) and "Add another" (secondary; clears the saved card so the form returns to its normal prompt; `addAnother`). Chosen over a link in the Saved card: the first try (two stacked buttons) pushed the keypad's last row out of view on 4 shots, and the second (Add another as a second link beside Undo) on 2 Odia shots; the side-by-side pair keeps the footer one button high. Nothing saved changes.
4. **NAV-16.** `price` now reads "... These scores are a judgement, not yet tested with shops." (hi "ये स्कोर एक अनुमान हैं, ...", od "ଏହି ସ୍କୋର୍ ଗୁଡ଼ିକ ଏକ ଅନୁମାନ, ..."; before, hi and od already had a subject but spoke of the price, not the scores; drafts).

**New / extended checks (render-shots.mjs):** J8-12 `adjustment-amount` (footer equals `typeAmt`, not `typeToAdd`); J9-07 `correction-preview` ("posted on" line present, in view, its day and amount equal the preview's data and the text equals `corrPostsOn`; the first row text equals `corrThis` for the corrected day); every shot with a Saved card (all `*-saved` steps incl. J6-04/06/07, J8-21) fails if Done or Add another is missing or a "Choose ..."/"Type an amount to add" prompt is in the footer; NAV-16 `premium-preview` (price line shown; en text must contain the subject sentence). Each was shown to fail on a temporary revert (adjustment footer, `postSave` off, the posted-on line removed, the subject removed), then restored.

**Source fix, not a relaxation:** `past-days-scrolled` (NAV-03) had a scroll that sometimes had not applied when the shot was taken (it failed on en 2.0 in one full run, and on hi/od 2.0 in two `--combos` runs, scrollTop 0). The step now retries the scroll until the heading is at the top or the list is at its end; its check is unchanged.

**Measured (final full run, `render-shots.mjs`, six combinations; 468 PNG files on disk):** PNGs 468; problem entries 0; unreachable 0; console errors 0 (any would be a problem entry); consistency: days 9, combos 2, comparisons 4748, bridge-sum checks 60, mismatches 0. Today tiles: scale 1.0, 63 shots, all six in view in 63; scale 2.0, 36 shots, four most used in view in 36, all six in 36. `story-figures.mjs`: all checks passed. prototype.html 585521 bytes. Earlier runs of this round had 4, 2 and 1 problem entries (the keypad pushed down by the two-link/two-button footers, then the NAV-03 scroll), fixed as above.

**Planted defects** (`consistency.mjs --plant-defect=...`, output to a scratch folder): reports exit 1 (2026-11-14 profit 3350.00 vs 3351.00); daydetail exit 1 (2026-11-19 sales 2399.00 vs 2400.00); zerodiff exit 1 (1 mismatch, difference missing 2026-11-15); bridgesum exit 1 (1 mismatch, lines 15350.00 vs 6550.00); paycopy exit 1 (e18-2 advance 1.00 vs 0.00); moneyout exit 1 (moSupplier missing 2026-11-18).

Gate inputs re-made: `capture-r7.mjs` and `lists-r7.mjs` re-run (lists: en 1, od 1, hi 1, hi 2, en 2 each core 60, missing none).
