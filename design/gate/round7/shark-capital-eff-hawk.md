# shark-capital-eff-hawk · round 7 verdict (synthetic, role-played; model: sonnet)

Screens opened (33 given / 33 opened, all en-s1): J6-01-supplier-picker, J6-02-supplier-owed-choices, J6-03-supplier-bought, J6-04-supplier-bought-saved, J6-05-supplier-paid, J6-06-supplier-paid-owed, J6-07-supplier-paid-excess, NAV-19-ledger-suppliers, NAV-01-ledger, NAV-20-day-detail-correction-fri20, NAV-21-day-detail-correction-fri20-posted, J9-07-correction-preview, J9-08-correction-confirm, NAV-03-past-days-scrolled, NAV-17-reports-bridge-week, J1-07-book-found, J1-08-get-help, J8-12-adjustment-amount, J8-19-purchase-mode-chosen, J8-21-purchase-saved, J9-04-locked-sheet, NAV-09-day-detail-correction, NAV-16-premium-preview, J8-17-day-closed-details, NAV-04-day-detail, NAV-06-reports-day, NAV-05-reports-custom, NAV-18-reports-custom-picked, NAV-02-reports-week, J8-15-review-details, J8-13-adjustment-typed, J8-20-purchase-typed, J9-06-correction-typed.

First impression 7/10 · Flow 6/10 (synthetic). Fundable-grade design: yes, with a taps warning. Money is honest and the six tiles held; the cost is depth (a credit purchase is ~8 taps, a past-day correction ~9) and a Reports screen that is turning into an accounts statement. Design only; no pilots (out of scope).

| Item | Status | Screen | Quote |
|---|---|---|---|
| N12/N27 suppliers visible | RESOLVED | NAV-19, J6-02 | "Suppliers you owe" / "You owe Mahesh Traders ₹600.00"; tile "Supplier", still six tiles (NAV-21) |
| N11 payment copy | RESOLVED | J6-06, J6-07 | "Saved ₹300.00. Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders." / "Saved ₹900.00. Settles ₹600.00 of the ₹600.00 you owe ... and an advance of ₹300.00." (600+300=900 ok) |
| N10 correct from Day detail | RESOLVED | NAV-20, NAV-21 | "Fri 20 Nov stays closed and does not change." / "Correction posted on Sat 21 Nov: +₹150.00 to Purchase · Cash, Fri 20 Nov 11:30." |
| N28 Money out parts | RESOLVED | NAV-17, NAV-03 | "Money out ₹6,820.00 = cash purchases ₹3,800.00 + cash expenses ₹1,020.00 + cash supplier payments ₹2,000.00" (3,800+1,020+2,000=6,820); Fri 20: 3,000+220=3,220; Wed 18: 100+2,000=2,100 |
| Profit bridge | RESOLVED | NAV-17 | 12,000-4,400-1,020-50+20 = 6,550 matches "= Estimated profit ₹6,550.00"; NAV-05: 18,700-6,900-1,270-250+20=10,300; NAV-18: 12,100-800-800-200+20=10,320 |
| Money you took sign | RESOLVED | NAV-09, NAV-17 | "Money you took -₹2,000.00" in both bridge aside and summary; zero prints "₹0.00" unsigned (NAV-04) |
| O2 Book found | PARTLY | J1-07, J1-08 | "Your book is safe on our server. This version cannot bring it back to this phone yet." Lead line is good; "yet" still reads as a promise; the screen offers no restore |
| 600->750 reads as edit | RESOLVED | J9-07 | "The +₹150.00 is posted on Sun 22 Nov." and "₹600.00 → ₹750.00 (+₹150.00)", cash "₹5,850.00 → ₹5,850.00" |
| Footer after save | RESOLVED | J8-21, J6-04 | "Done" / "Add another" under "Undo this entry" |
| J8-12 footer | RESOLVED | J8-12 | disabled "Type the amount"; header, placeholder and button now say it three times |
| NAV-16 price subject | RESOLVED | NAV-16 | "These scores are a judgement, not yet tested with shops. Buying is not open yet." |
| NAV-03 Past days legibility | PARTLY | NAV-03 | "Money out ₹3,220.00 = cash purchases ₹3,000.00 + cash expenses ₹220.00" wraps to 2 lines; a row is now 4-5 lines, 3.5 rows per screen. Correct, but dense for a ₹7,000 phone |

Thesis lens (taps and scope, directional counts from the screens):
- J6-02 credit purchase: Supplier, Mahesh, Bought, "On credit", 3 digits, Add = 8 taps for ₹450 (J8-20). A cash expense is ~5. Supplier name is carried (J6-03 shows it prefilled), good, but the mode strip has no selected state until tapped and "Choose Cash, UPI or On credit" is a dead button. Taps per entry rose; the Supplier tile adds a picker and a choice screen in front of every purchase.
- NAV-20 / J9-06 correction: reach Reports, Past days row, entry row, 3 digits, "See what this changes", "Post this correction" = ~8-9 taps for a ₹150 miss, and the user reads 3 comparison rows plus 2 legal-ish lines. Honest but heavy; one-line fix would be a default "add ₹X" path.
- Scope creep: Today stays six tiles, which I credit. The creep moved to Reports (bridge, Money out sentence, Past days, premium card) and Ledger (a second list). It is read-only, so no entry cost, but each is surface to build, translate (3 languages) and test.

New:
- S2 J6-04-supplier-bought-saved: "Saved ₹200.00." with no mode and no effect. J8-21 says "Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer." The same Supplier-tile flow gives the shopkeeper less than the old flow on the one thing that matters (did cash leave the drawer, what do I now owe).
- S3 J6-04 / J8-21: after save the Cash/UPI/On credit strip shows no selection, so "Add another" starts blank; fine, but the saved mode is not echoed.
- S3 NAV-03: Money out line wraps mid-figure ("cash expenses / ₹150.00"); break after "=" would read cleaner.
- S3 J9-04-locked-sheet: "Pick the entry that was short and type only the amount that was missed" is 5 wrapped lines before the first entry; entries start at y~720 of 1600.

Verdict: pass on design, conditional on trimming steps; the arithmetic is clean in every figure I re-added, and the six-tile Today survived. Proof wanted with real shops: median taps and seconds for a credit purchase and for a past-day correction by a shopkeeper on a cheap phone, and whether they ever use the correction path versus ignoring the ₹150 miss.
