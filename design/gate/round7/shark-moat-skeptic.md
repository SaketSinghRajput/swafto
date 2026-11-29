# shark-moat-skeptic · round 7 verdict (synthetic, role-played; model: sonnet)

Screens opened (33 given / 33 opened, all en-s1): J6-01-supplier-picker, J6-02-supplier-owed-choices, J6-03-supplier-bought, J6-04-supplier-bought-saved, J6-05-supplier-paid, J6-06-supplier-paid-owed, J6-07-supplier-paid-excess, NAV-19-ledger-suppliers, NAV-01-ledger, NAV-20-day-detail-correction-fri20, NAV-21-day-detail-correction-fri20-posted, J9-07-correction-preview, J9-08-correction-confirm, NAV-03-past-days-scrolled, NAV-17-reports-bridge-week, J1-07-book-found, J1-08-get-help, J8-12-adjustment-amount, J8-19-purchase-mode-chosen, J8-21-purchase-saved, J9-04-locked-sheet, NAV-09-day-detail-correction, NAV-16-premium-preview, J8-17-day-closed-details, NAV-04-day-detail, J8-14-review-with-adjustment, J8-11-reason-screen, J8-16-day-closed, J11-08-sync-sheet-refused, J11-09-recorded-on-today, J9-03-closed-today-locked, J9-05-correction-amount, J2-01-today

First impression 7/10 · Flow 8/10 (synthetic). Fundable-grade design: yes (the invariants are visible on screen, not just in the schema; moat doubts below are strategy, not design).

| Item | Status | Screen | Quote |
|---|---|---|---|
| N12/N27 suppliers visible | RESOLVED | NAV-19 / J6-02 | "Suppliers you owe ... Mahesh Traders You owe ₹600.00"; "You owe Mahesh Traders ₹600.00" |
| N11 payment copy | RESOLVED | J6-06 / J6-07 | "Settles ₹300.00 of the ₹600.00 you owe"; "Settles ₹600.00 ... and an advance of ₹300.00" (600+300=900 ✓) |
| N10 correct from Day detail | RESOLVED | NAV-20 / NAV-21 | "Post another correction"; "Correction posted on Sat 21 Nov: +₹150.00 to Udhar sale, 15:00." |
| N28 Money out parts | RESOLVED | NAV-17 | "Money out ₹6,820.00 = cash purchases ₹3,800.00 + cash expenses ₹1,020.00 + cash supplier payments ₹2,000.00" (3,800+1,020+2,000=6,820 ✓) |
| Bridge ties | RESOLVED | NAV-17 / J8-17 | week 12,000−4,400−1,020−50+20=6,550 ✓; day 2,000−600−150−50+0=1,200 ✓ (NAV-04 same) |
| Money you took sign | RESOLVED | NAV-09 / NAV-17 | "-₹2,000.00" "Not in profit"; J8-16 shows "₹0.00" (no sign on zero, fine) |
| O2 book found | PARTLY | J1-07 | "This version cannot bring it back to this phone yet." (honest lead line; "yet" is a restore promise; D-4 out of scope) |
| 600->750 reads as edit | RESOLVED | J9-07 | "Sat 21 Nov entry, with this correction ₹600.00 → ₹750.00 (+₹150.00)" plus "The +₹150.00 is posted on Sun 22 Nov." and "Purchases on Sun 22 Nov ₹0.00 → ₹150.00"; cash "₹5,850.00 → ₹5,850.00" ✓ for credit. NAV-20 cash 5,900−150=5,750 ✓ |
| Footer after save | RESOLVED | J6-04 / J8-21 | "Done" / "Add another" |
| J8-12 footer | RESOLVED | J8-12 | "Type the amount" (field and disabled button agree) |
| NAV-16 price subject | RESOLVED | NAV-16 | "₹99 a month or ₹799 a year, GST included." under "Your best day so far: Sat 14 Nov, sales ₹3,700.00" |
| NAV-03 legibility | RESOLVED | NAV-03 | "Money out ₹3,220.00 = cash purchases ₹3,000.00 + cash expenses ₹220.00" (✓); rows wrap to 3 lines but readable |

New:
- S3, J6-01-supplier-picker: rows show only "Mahesh Traders" / "Biswal Wholesale", no owed balance, though J6-02 has one; picker is where "who do I owe" is decided.
- S3, J6-03/J6-05/J8-21: the Cash / UPI / On credit control has no selected state in the empty or post-save screens (J8-19 shows the selected state correctly with "✓ On credit from the supplier").
- S3, NAV-21: banner breaks "+" from "₹150.00" across lines ("+ / ₹150.00 to Purchase").

What is good (and what is hard to copy): J11-08 "It is NOT in your book, so the figure in the drawer does not include it." and J9-03 "Tap an entry to add what was missed." make freeze and additive-only correction visible to the shopkeeper. J8-11 typed adjustments ("recorded as a typed adjustment from a fixed list") and J8-16 "Short by ₹50.00 · Fake note received" make Cash Confidence meaningful. NAV-17's bridge ties to the rupee. Moat objection (strategy, NOT design): every screen above is a weekend of UI for Khatabook/Vyapar/OkCredit. The real defensibility is the DB trigger freeze, the 77-vector corpus, and the shop-defined day, none of which a shopkeeper can see or value. A bigger player can also copy "correct, not edit" as a feature flag. The design shows the invariants but cannot prove they are a moat.

Verdict: strong design of a copyable idea; the defensibility has to come from trust and data that accumulates, not from screens.
Prove with real shops: that closing-day reconciliation (counted vs book, typed reasons) is something shops return to daily and cannot get by switching to a free incumbent app (measure 30-day repeat closing and the churn-to-incumbent rate).
