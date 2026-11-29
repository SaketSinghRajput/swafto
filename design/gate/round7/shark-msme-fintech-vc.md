# shark-msme-fintech-vc · round 7 verdict (synthetic, role-played; model: sonnet)

Screens opened (33 given / 33 opened): J6-01-supplier-picker, J6-02-supplier-owed-choices, J6-03-supplier-bought, J6-04-supplier-bought-saved, J6-05-supplier-paid, J6-06-supplier-paid-owed, J6-07-supplier-paid-excess, NAV-19-ledger-suppliers, NAV-01-ledger, NAV-20-day-detail-correction-fri20, NAV-21-day-detail-correction-fri20-posted, J9-07-correction-preview, J9-08-correction-confirm, NAV-03-past-days-scrolled, NAV-17-reports-bridge-week, J1-07-book-found, J1-08-get-help, J8-12-adjustment-amount, J8-19-purchase-mode-chosen, J8-21-purchase-saved, J9-04-locked-sheet, NAV-09-day-detail-correction, NAV-16-premium-preview, J8-17-day-closed-details, NAV-04-day-detail, NAV-08-day-detail-over, NAV-02-reports-week, J8-11-reason-screen, J8-14-review-with-adjustment, J2-01-today, J8-16-day-closed (all en-s1); J6-07-supplier-paid-excess-hi-s2; NAV-19-ledger-suppliers-od-s2.

First impression 7/10 · Flow 7/10 (synthetic). Fundable-grade design: yes (design only). The book now has a payables side a lender could read; no pilots, so it is still a design and not data.

| Item | Status | Screen | Quote |
|---|---|---|---|
| N12/N27 suppliers visible | RESOLVED | NAV-19, NAV-01, J2-01 | "Suppliers you owe" / "Mahesh Traders · You owe ₹600.00"; Today tile "Supplier" |
| N27 ties to the week | RESOLVED | NAV-17 | 4,400 purchases - 3,800 cash = 600 credit = Mahesh's 600 (re-added) |
| N11 payment copy | RESOLVED | J6-06 / J6-07 | "Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders" / "...and an advance of ₹300.00" (hi s2 agrees: "₹300.00 अग्रिम") |
| N10 correct from Day detail | RESOLVED | NAV-08, NAV-20, NAV-21 | "Post a correction" on the entry row; "Correction posted on Sat 21 Nov: +₹150.00 to Purchase" |
| N28 Money out parts | RESOLVED | NAV-17, NAV-03, J8-17 | "Money out ₹6,820.00 = cash purchases ₹3,800.00 + cash expenses ₹1,020.00 + cash supplier payments ₹2,000.00" (3,800+1,020+2,000 = 6,820); NAV-03 Wed 18: 100+2,000 = 2,100; Fri 20: 3,000+220 = 3,220 |
| Bridge still ties | RESOLVED | NAV-17, NAV-04, NAV-08 | 12,000-4,400-1,020-50+20 = 6,550; 2,000-600-150-50+0 = 1,200; 2,400-0-150+20 = 2,270 |
| "Money you took" sign | RESOLVED | NAV-09 | "-₹2,000.00" in summary and in the dashed box |
| O2 Book found | RESOLVED | J1-07 | lead "Your book is safe on our server." ("yet" now sits in the second sentence) |
| 600->750 reads as edit | RESOLVED | J9-07 | "₹600.00 → ₹750.00 (+₹150.00)" under "Sat 21 Nov stays closed and does not change." and "The +₹150.00 is posted on Sun 22 Nov." |
| Footer after save | RESOLVED | J6-06, J8-21, J6-04 | "Done" / "Add another" |
| J8-12 footer | RESOLVED | J8-12 | disabled "Type the amount" |
| NAV-16 price subject | RESOLVED | NAV-16 | "Your best day so far: Sat 14 Nov, sales ₹3,700.00" |
| NAV-03 legibility | PARTLY | NAV-03 | "Money out ₹2,100.00 = cash expenses ₹100.00 + cash supplier payments ₹2,000.00" wraps to 3 lines; readable, dense |

New:
- S2, J9-07 / NAV-20: a credit-purchase correction shows Purchases and cash but not the payable. "Purchase · On credit · Mahesh Traders" +₹150.00 should move "You owe Mahesh Traders" 600 -> 750; the preview never says so, and the supplier ledger is the whole point of this round.
- S3, J6-06: after paying, "Settles ₹300.00 of the ₹600.00 you owe" omits what is still owed (₹300.00). The balance before typing is also not shown on the Pay supplier screen (J6-05 shows only "Mahesh Traders >"); J6-01 picker rows carry no balance.
- S3, J6-04: "Saved ₹200.00." with no mode selected in the strip and no "owed" wording; if this was on credit it is silent about the payable (J8-21 says "owed to Biswal Wholesale").
- S3, NAV-19/NAV-01: ledger rows have no chevron; the supplier row does not look tappable, and no total owed is given. Biswal Wholesale (J8-21 owes ₹450.00) is absent from this render; this may be a different story state, so I do not claim a bug.

Verdict: payables are now a first-class surface and every money line re-adds; the design is credible as the start of a two-sided book. Add the payable to correction previews and the remaining balance to the payment confirmation.

Prove with real shops: do shopkeepers enter on-credit purchases and supplier payments weekly without being prompted, and does the Ledger "Suppliers you owe" balance match what their supplier says? That is the only signal that this book can be read as credit data.
