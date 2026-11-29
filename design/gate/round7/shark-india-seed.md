# shark-india-seed · round 7 verdict (synthetic, role-played; model: sonnet)

Screens opened (33 given / 33 opened, en-s1 unless suffixed): J6-01-supplier-picker, J6-02-supplier-owed-choices, J6-03-supplier-bought, J6-04-supplier-bought-saved, J6-05-supplier-paid, J6-06-supplier-paid-owed, J6-07-supplier-paid-excess, NAV-19-ledger-suppliers, NAV-01-ledger, NAV-20-day-detail-correction-fri20, NAV-21-day-detail-correction-fri20-posted, J9-07-correction-preview, J9-08-correction-confirm, NAV-03-past-days-scrolled, NAV-17-reports-bridge-week, J1-07-book-found, J1-08-get-help, J8-12-adjustment-amount, J8-19-purchase-mode-chosen, J8-21-purchase-saved, J9-04-locked-sheet, NAV-09-day-detail-correction, NAV-16-premium-preview, J8-17-day-closed-details, NAV-04-day-detail, J1-13-today-first-run, J2-01-today, J8-01-dayclose-start, J8-18-purchase-entry, J8-20-purchase-typed, J6-02-supplier-owed-choices-hi-s1, J6-06-supplier-paid-owed-od-s1, J9-07-correction-preview-hi-s2

First impression 7/10 · Flow 7/10 (synthetic). Fundable-grade design: yes (design only). The money story now closes end to end; the supplier gap that worried me in round 6 is shut.

| Item | Status | Screen | Quote |
|---|---|---|---|
| N12/N27 suppliers visible | RESOLVED | NAV-19 / J6-02 | "Suppliers you owe" / "Mahesh Traders ... You owe ... ₹600.00"; "You owe Mahesh Traders ₹600.00" |
| N11 payment copy | RESOLVED | J6-06 / J6-07 | "Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders." / "Saved ₹900.00. Settles ₹600.00 of the ₹600.00 you owe ... and an advance of ₹300.00." (600+300=900, adds) |
| N10 correct from Day detail | RESOLVED | NAV-20 / NAV-21 / NAV-09 | "Fri 20 Nov stays closed and does not change." / "Correction posted on Sat 21 Nov: +₹150.00 to Purchase · Cash, Fri 20 Nov 11:30." / "Post another correction" |
| N28 Money out parts | RESOLVED | NAV-17 | "Money out ₹6,820.00 = cash purchases ₹3,800.00 + cash expenses ₹1,020.00 + cash supplier payments ₹2,000.00" (3,800+1,020+2,000=6,820). Bridge re-add: 12,000-4,400-1,020-50+20=6,550. NAV-04: 2,000-600-150-50+0=1,200 |
| N28 on other rows | RESOLVED | J8-17 / NAV-04 / NAV-03 | "Money out = cash expenses ₹150.00"; Fri 20 "₹3,220.00 = cash purchases ₹3,000.00 + cash expenses ₹220.00" (adds); Wed 18 "₹2,100.00 = ... ₹100.00 + ... ₹2,000.00" (adds) |
| Money you took sign | RESOLVED | NAV-17 / NAV-09 | "Money you took -₹2,000.00 Not in profit" (box) and "-₹2,000.00" (summary); zero prints "₹0.00" on J8-17 |
| O2 Book found lead | RESOLVED | J1-07 / J1-08 | "Your book is safe on our server. This version cannot bring it back to this phone yet." (lead now reassures; "yet" is D-4, out of scope) |
| "₹600 -> ₹750 reads as an edit" | RESOLVED | J9-07 | "Sat 21 Nov stays closed and does not change." + "The +₹150.00 is posted on Sun 22 Nov." + "Sat 21 Nov entry, with this correction ₹600.00 -> ₹750.00 (+₹150.00)" |
| After-save footer | RESOLVED | J6-04 / J6-06 / J8-21 | "Done" and "Add another" under "Undo this entry" |
| J8-12 footer | RESOLVED | J8-12 | "Type the amount" on the disabled button |
| NAV-16 price subject | PARTLY | NAV-16 | "These scores are a judgement, not yet tested with shops." The card shows no score, only "Your best day so far: Sat 14 Nov, sales ₹3,700.00" |
| NAV-03 Past days legibility | RESOLVED | NAV-03 | One figure per line, parts wrap under it: "Money out ₹150.00 = cash expenses / ₹150.00". Legible at 1.0; orphaned "₹150.00" is cosmetic |
| Purchase entry copy | RESOLVED | J8-19 / J8-21 | "Choose a supplier first" / "Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer." |

New:
- S3, J6-04: "Saved ₹200.00." names no mode and no owed amount, unlike J8-21 "owed to Biswal Wholesale". A supplier "Bought" entry should say whether it went on credit.
- S3, J6-03 / J8-18: the mode strip "Cash UPI On credit from the supplier" has no selected state after "Bought", so the owner needs an extra tap. Defensible under no-inference; costs a step in a daily habit flow.
- S3, NAV-19: supplier row reads "Mahesh Traders / You owe / ₹600.00", but customer rows read "owes ₹850.00". Two phrasings for one idea. No chevron on rows, so it is not clear that a row opens anything.
- S3, NAV-16: "These scores" has no antecedent on screen (see table).
- S3, J9-07-hi-s2 (scale 2.0 only): the entry row takes about two screens of Devanagari; "रवि 22 नवंबर को खरीद" and the cash row sit under the pinned buttons. The lock line and posted-on line are above the fold, so reassurance survives.
- S3, J2-01 / J6-01: the Supplier and Money you took tiles share one grey style and one up-arrow, so a buy and a payment look alike at a glance.

Thesis lens (first-run clarity, daily habit): J1-13 is clean. "Nothing entered yet today. Start with a sale." sits over six tiles, which is the right first action. "Close the day 0 of 9 steps" is as heavy as Sale on a first run, but that is a hypothesis for shops. J8-01 gives a repeatable evening ritual ("6 of 9 steps", ticks, "Count the cash"). It is typed entry only, so the daily load is the habit risk, not the design.

Verdict: fundable-grade design (conviction on design 3/5, no pilots so no cheque); supplier payables, correction path and Money out parts now tie out on the pixels.
Prove with real shops: what share of pilot shops close the day 5+ times a week by week 4, and whether owners with supplier credit key purchases on credit or only on the day they pay.
