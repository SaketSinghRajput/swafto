# shark-unit-econ-hawk · round 7 verdict (synthetic, role-played; model: sonnet)

Screens opened (33 of 33 given, all en-s1): J6-01-supplier-picker, J6-02-supplier-owed-choices, J6-03-supplier-bought, J6-04-supplier-bought-saved, J6-05-supplier-paid, J6-06-supplier-paid-owed, J6-07-supplier-paid-excess, NAV-19-ledger-suppliers, NAV-01-ledger, NAV-20-day-detail-correction-fri20, NAV-21-day-detail-correction-fri20-posted, J9-07-correction-preview, J9-08-correction-confirm, NAV-03-past-days-scrolled, NAV-17-reports-bridge-week, J1-07-book-found, J1-08-get-help, J8-12-adjustment-amount, J8-19-purchase-mode-chosen, J8-21-purchase-saved, J9-04-locked-sheet, NAV-09-day-detail-correction, NAV-16-premium-preview, J8-17-day-closed-details, NAV-04-day-detail, NAV-06-reports-day, NAV-05-reports-custom, NAV-18-reports-custom-picked, NAV-02-reports-week, NAV-08-day-detail-over, NAV-07-day-detail-short, J8-10-review, J8-15-review-details

First impression 7/10 · Flow 7/10 (synthetic). Fundable-grade design: yes (every figure I re-added ties; the open gaps are explanatory copy, not arithmetic).

Hand re-adds (all from pixels): Week NAV-17/NAV-02: 12,000-4,400-1,020-50+20 = 6,550 ok. Money out 3,800+1,020+2,000 = 6,820 ok. Custom NAV-05: 18,700-6,900-1,270-250+20 = 10,300 ok. NAV-18: 12,100-800-800-200+20 = 10,320 ok; Money out 800+800+2,000 = 3,600 ok. Days: Sat 21 2,000-600-150-50 = 1,200 (NAV-06/J8-17); Thu 19 2,400-0-150+20 = 2,270 (NAV-08); Sat 14 3,700-0-150-200 = 3,350 (NAV-07); Tue 17 2,200-200 = 2,000 (NAV-09). Past-days rows: Fri 3,000+220 = 3,220; Wed 100+2,000 = 2,100; Thu 150; Sat 150; Sun 15 80 (NAV-03, NAV-16). Week cross-check by day: Money out 80+Mon+200+2,100+150+3,220+150; Mon = 6,820-5,900 = 920 = 800 cash purchases + 120 expenses, and 14-19 Nov (Mon in range) reproduces 800 purchases and 800 expenses exactly. Custom less week (NAV-05 minus NAV-02) = Sat 14 + one day, adjustment 250-50 = 200 = Sat 14 ok. Cash: Book 5,900 -150 = 5,750 (NAV-20); Sat close 5,850 = Sun 22 opening (J9-07 "₹5,850.00 → ₹5,850.00"). Supplier: 600 owed (J6-02, NAV-19) = Sat credit purchase 600 (J9-04); 300 settles 300 of 600; 900 settles 600 + advance 300 (J6-07) ok.

| Item | Status | Screen | Quote |
|---|---|---|---|
| N12/N27 suppliers visible | RESOLVED | NAV-19, J6-02 | "Suppliers you owe" / "You owe Mahesh Traders ₹600.00"; Today tile "Supplier", six tiles |
| N11 payment copy | RESOLVED | J6-06, J6-07 | "Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders." / "...and an advance of ₹300.00." |
| N10 correct from Day detail | RESOLVED | NAV-20, NAV-21 | "Post a correction" under each entry; "Correction posted on Sat 21 Nov: +₹150.00 to Purchase · Cash, Fri 20 Nov 11:30." |
| N28 Money out parts | RESOLVED (itemised), gap in New S2 | NAV-17, NAV-03, J8-17 | "Money out ₹6,820.00 = cash purchases ₹3,800.00 + cash expenses ₹1,020.00 + cash supplier payments ₹2,000.00" |
| Money you took sign | RESOLVED | NAV-17, NAV-09 | "-₹2,000.00" in aside and hero; zero prints "₹0.00" |
| O2 Book found lead | RESOLVED (lead); "yet" is D-4, out of scope | J1-07, J1-08 | "Your book is safe on our server." / "nothing is deleted." |
| ₹600→₹750 reads as an edit | RESOLVED | J9-07 | "The +₹150.00 is posted on Sun 22 Nov." / "Sat 21 Nov entry, with this correction ₹600.00 → ₹750.00 (+₹150.00)" |
| Footer after save | RESOLVED | J6-04, J6-06, J8-21 | "Done" / "Add another" |
| J8-12 footer | RESOLVED | J8-12 | "Type the amount" (disabled footer; header "Type the amount of this adjustment") |
| NAV-16 price subject | RESOLVED | NAV-16 | "These scores are a judgement, not yet tested with shops. Buying is not open yet." |
| NAV-03 rows legibility | RESOLVED | NAV-03 | "Money out ₹3,220.00 = cash purchases ₹3,000.00 + cash expenses ₹220.00" (3 lines, readable at 1.0) |
| Purchase entry copy | RESOLVED | J8-19, J8-21 | "Choose a supplier first" / "Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer." |
| No supplier payables surface | RESOLVED | NAV-19 | "Mahesh Traders ... You owe ₹600.00" |

New:
- S2, J8-17 / NAV-17 / NAV-06: bridge "Purchases -₹600.00" beside "Money out = cash expenses ₹150.00" never says the 600 is on credit; at week level Purchases 4,400 vs cash purchases 3,800 and Money out 6,820 vs bridge costs 5,420 (4,400+1,020) leave 1,400 (+2,000 supplier, -600 credit) unreconciled in words. Only "Supplier payments settle what you owed" is given. A shopkeeper cannot tie drawer to profit.
- S2, J6-04: "Saved ₹200.00." names no mode or supplier effect, unlike J8-21 "owed to Biswal Wholesale, nothing from the drawer"; mode pill shows no selection, so a saved credit purchase does not confirm the payable rose.
- S3, NAV-03 / NAV-06: "Money out ₹150.00" unsigned in rows and Reports, "-₹150.00" in the J8-17 / NAV-08 hero. Same figure, two sign conventions.
- S3, J6-07 vs NAV-19: the ₹300.00 advance has no home on the Ledger ("Suppliers you owe" lists only what you owe); the money disappears from view.
- S3, J6-01: supplier picker rows show no owed amount ("Mahesh Traders", "Biswal Wholesale"); balance appears only after the tap (J6-02).
- S3, J8-12: "Type the amount" appears three times (header, placeholder, footer).

Verdict: IDEA Maybe (watch) 2/5 and STRATEGY Pass-for-now 2/5, synthetic; the math on screen is clean, the business math (CAC, ₹99/month on a ₹7,000 handset, retention) is untested and out of scope this round.
Prove with real shops: that a shopkeeper can tie the drawer to profit unaided (Purchases vs cash purchases vs supplier payments) and keeps closing days after week four.
