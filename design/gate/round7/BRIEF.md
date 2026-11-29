# Round 7 brief for every shark (design gate, synthetic, role-played)

You are an investor ARCHETYPE stress-testing the DESIGN of SWAFTO Retail Desk (offline-first daily cash-and-credit closing app for small Indian retail shops; Odia/Hindi/English). This is a design gate, not an investment decision. Your scores are synthetic and role-played; never present anything as measured. Do not edit any file except your own verdict file.

Screens: `D:/SWAFTO/code base/design/proposals/shots/<NAME>.png`, where NAME is the stem you are given plus the suffix, e.g. `J6-02-supplier-owed-choices-en-s1.png`. Suffix = language (en/hi/od) + `-s1` (scale 1.0) or `-s2` (scale 2.0, large text). Use the Read tool to OPEN each PNG. `shots/INDEX.md` has a "Scrolls (px)" column: a scrolling screen's PNG shows only the top, so do not claim something is "missing" below the fold without saying it may be scrolled.

Read first: `D:/SWAFTO/code base/design/gate/SHARKS-ROUND6.md` (the open items and objections of the last round) and the sections "Round 7" and "Round 7b" of `D:/SWAFTO/code base/design/proposals/RENDERING-FIXES.md` (what changed). Round 7 claims to fix:
- N12/N27 suppliers you owe now appear: Today tile "Supplier" (J6-01..J6-07), Ledger "Suppliers you owe" (NAV-19).
- N11 (was N26): supplier-payment copy now follows what is owed (J6-06 within owed, J6-07 excess, Day detail row copy).
- N10: "Post a correction" from the Day detail of any closed day (NAV-20 preview, NAV-21 posted).
- N28: Money out is decomposed into its parts (NAV-03, NAV-17, J8-17, NAV-04).
- Sign of "Money you took" now "-" everywhere (NAV-09 bridge aside).
- O2: Book found lead line (J1-07, J1-08).
- Round 7b: J9-07/NAV-20 "posted on" line, J8-12 "Type the amount", after-save footer "Done / Add another", NAV-16 price subject.
- Round 6 residuals to re-judge: no supplier payables surface, Money out not itemised, "₹600 -> ₹750 reads as an edit" (J9-07), purchase entry copy.

Out of scope (do not raise): N3 (Odia digits, Latin digits in Anek Odia), D-1, D-4 (restore), O-10 (a correction is posted on the next open day), O-5 (additive-only corrections), H6 (grievance officer), H13 (hi/od copy is draft), pricing, zero pilots / no traction (those are business, not design).

Rules for what you report:
- Open every screen you cite. For every objection give the screen name and a verbatim quote of the text you saw. Re-add any arithmetic you rely on (the profit bridge, Money out parts, correction preview) by hand and show the sum.
- Rule each open item RESOLVED / PARTLY / OPEN from the pixels, with a quote. Do not mark anything resolved without opening its screens.
- New objections only if they are real defects on screen; label severity S1 (wrong money, lost data, blocked core journey), S2 (misleading about the user's money or a confusing core step), S3 (copy/cosmetic). Say if it appears only at hi/od or scale 2.0.
- Tell the rest of the story honestly: what is good. Do not invent defects.

Items to rule (each shark covers all that its screens allow): N12/N27 (suppliers visible), N11 (payment copy), N10 (correct from Day detail), N28 (Money out parts), Money-you-took sign, O2, "₹600->₹750 reads as an edit", footer after save, J8-12 footer, NAV-16 price subject, NAV-03 Past days rows (legibility).

Output: write your own file `D:/SWAFTO/code base/design/gate/round7/<your-agent-name>.md` in exactly this structure (see `design/gate/round6/shark-tier2-fund.md`):
1. Title line `# <shark> · round 7 verdict (synthetic, role-played; model: sonnet)`
2. `Screens opened: <every file stem you opened>` (the full list, with counts given/opened).
3. `First impression N/10 · Flow N/10 (synthetic). Fundable-grade design: yes/no (reason).`
4. A table: Item | Status | Screen | Quote.
5. `New:` list of new objections with severity, screen, quote.
6. One-line verdict, and the one thing you would want proven with real shops.
Keep the file under 60 lines. Then reply with the same file's contents in under 200 words.
