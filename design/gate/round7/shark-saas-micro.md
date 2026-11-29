# shark-saas-micro · round 7 verdict (synthetic, role-played; model: sonnet)

Screens opened (34 files opened for the 33 given names; NAV-16 opened at en-s1 and od-s2): J6-01-supplier-picker, J6-02-supplier-owed-choices, J6-03-supplier-bought, J6-04-supplier-bought-saved, J6-05-supplier-paid, J6-06-supplier-paid-owed, J6-07-supplier-paid-excess, NAV-19-ledger-suppliers, NAV-01-ledger, NAV-20-day-detail-correction-fri20, NAV-21-day-detail-correction-fri20-posted, J9-07-correction-preview, J9-08-correction-confirm, NAV-03-past-days-scrolled, NAV-17-reports-bridge-week, J1-07-book-found, J1-08-get-help, J8-12-adjustment-amount, J8-19-purchase-mode-chosen, J8-21-purchase-saved, J9-04-locked-sheet, NAV-09-day-detail-correction, NAV-16-premium-preview (en-s1, od-s2), J8-17-day-closed-details, NAV-04-day-detail, NAV-15-plan, NAV-11-premium-reports, NAV-10-reports-week-again, NAV-05-reports-custom, NAV-18-reports-custom-picked, NAV-12-settings, J2-01-today. All en-s1 except NAV-16 od-s2.

First impression 7/10 · Flow 7/10 (synthetic). Fundable-grade design: yes for the free core (money-out decomposition and correction preview now tie out by hand); no for the paid surface (the one premium figure shown is too thin to anchor a subscription, see Thesis).

| Item | Status | Screen | Quote |
|---|---|---|---|
| N12/N27 suppliers visible | RESOLVED | J2-01, NAV-19 | Tile "Supplier"; ledger "Suppliers you owe" / "Mahesh Traders ... You owe ₹600.00" |
| N11 payment copy | RESOLVED | J6-06, J6-07 | "Saved ₹300.00. Settles ₹300.00 of the ₹600.00 you owe" ; "Saved ₹900.00. Settles ₹600.00 ... and an advance of ₹300.00" (600+300=900) |
| N10 correct from Day detail | RESOLVED | NAV-20, NAV-21 | "Check before posting ... Fri 20 Nov stays closed"; "Correction posted on Sat 21 Nov: + ₹150.00 to Purchase · Cash, Fri 20 Nov 11:30" |
| N28 Money out parts | RESOLVED | NAV-17 | "Money out ₹6,820.00 = cash purchases ₹3,800.00 + cash expenses ₹1,020.00 + cash supplier payments ₹2,000.00" (3800+1020+2000=6820). NAV-03 Fri 20: 3000+220=3220; Wed 18: 100+2000=2100. Bridge: 12000-4400-1020-50+20=6550 |
| Money you took sign | RESOLVED | NAV-09, NAV-17 | "Money you took -₹2,000.00 Not in profit" |
| O2 Book found lead | RESOLVED | J1-07 | "Your book is safe on our server." (the "yet" is D-4, out of scope) |
| ₹600 -> ₹750 reads as edit | RESOLVED | J9-07 | "Sat 21 Nov entry, with this correction ₹600.00 → ₹750.00 (+₹150.00)"; "The +₹150.00 is posted on Sun 22 Nov." |
| Footer after save | RESOLVED | J6-04, J8-21 | "Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer." + "Done" / "Add another" |
| J8-12 footer | RESOLVED | J8-12 | "Type the amount of this adjustment"; disabled "Type the amount" |
| NAV-16 price subject | PARTLY | NAV-16, NAV-15 | "₹99 a month or ₹799 a year, GST included. These scores are a judgement, not yet tested with shops." (no scores are shown on either screen) |
| NAV-03 legibility | PARTLY | NAV-03 | "Money out ₹2,100.00 = cash expenses ₹100.00 + cash supplier payments ₹2,000.00" (4 lines, orphaned amounts; legible but dense) |
| Supplier payables surface | RESOLVED | NAV-19 | "Suppliers you owe" |

Thesis (is there a paid surface worth a subscription): honest, yes; compelling, not yet.
- Honest: NAV-15 "These are never behind a payment." and disabled "Buying is not open yet"; NAV-16 "It is not a prediction, and nothing is filled in for you." Clear what is free.
- Thin: NAV-16 shows only "Your best day so far: Sat 14 Nov, sales ₹3,700.00", a max() over closed days. Nobody renews at ₹99/month for that. NAV-05/NAV-18 custom ranges (up to 366 days, tie out: 18700-6900-1270-250+20=10300; 12100-800-800-200+20=10320) are free and are the better paid candidate, or the supplier-credit ageing; neither is positioned as premium.
- Contradiction: NAV-15 lists "Forecasts shown as estimates" while NAV-16 says "not a prediction".

New:
- S3, NAV-15/NAV-16: "These scores are a judgement" has no antecedent (see above). Appears at en-s1 and od-s2.
- S3, NAV-15 vs NAV-16: "Forecasts shown as estimates" vs "It is not a prediction".
- S3, NAV-04/J8-17 (Sat 21): "Purchases -₹600.00" in the bridge but "Money out = cash expenses ₹150.00"; nothing says the 600 was on credit, so the gap reads as lost money. Same on NAV-17 (4,400 vs 3,800 cash).
- S3, J9-07: preview shows cash and Purchases but not the supplier balance ("You will owe Mahesh Traders ₹750.00"), the thing a credit buyer cares about.
- S3, J6-03/J6-05/J6-04: Cash/UPI/On credit chips show no selected state (J8-19 does); J6-04 "Saved ₹200.00." omits supplier and mode, unlike J8-21.
- S3, J6-01: supplier picker rows carry no owed amount, J6-02 does.
- S3, NAV-21/J9-08: banner wraps "+" away from "₹150.00".
- S3, NAV-16 od-s2 only: "ପ୍ରିମିୟମ୍ ଝଲକ" header and "ହିସାବ ମିଳିଲା" render far larger than body text.

Verdict: the supplier and correction fixes are real and arithmetic-clean; the free app is now a credible closing book, but the premium tier is one trivial figure and needs a surface a shop would pay to keep.
Prove with real shops: that a closing-book user returns daily for 8+ weeks and that one specific premium view (supplier ageing or item margin) is opened weekly.
