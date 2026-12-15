# shark-startup-odisha · round 7 verdict (synthetic, role-played; model: sonnet)

Screens opened: 33 given / 33 opened. J6-01-supplier-picker, J6-02-supplier-owed-choices, J6-03-supplier-bought, J6-04-supplier-bought-saved, J6-05-supplier-paid, J6-06-supplier-paid-owed, J6-07-supplier-paid-excess, NAV-19-ledger-suppliers, NAV-01-ledger, NAV-20-day-detail-correction-fri20, NAV-21-day-detail-correction-fri20-posted, J9-07-correction-preview, J9-08-correction-confirm, NAV-03-past-days-scrolled, NAV-17-reports-bridge-week, J1-07-book-found, J1-08-get-help, J8-12-adjustment-amount, J8-19-purchase-mode-chosen, J8-21-purchase-saved, J9-04-locked-sheet, NAV-09-day-detail-correction, NAV-16-premium-preview, J8-17-day-closed-details, NAV-04-day-detail, J1-01-splash-language, J1-02-consent (all en-s1); J2-01-today-od-s1, J6-02-supplier-owed-choices-od-s2, J6-07-supplier-paid-excess-od-s2, NAV-19-ledger-suppliers-od-s1, NAV-03-past-days-scrolled-od-s2, J9-07-correction-preview-od-s1.

First impression 7/10 · Flow 7/10 (synthetic). Fundable-grade design: yes, design only (suppliers, corrections and the bridge now hold together; the Odia/consent trust surface is still thin; no pilots, which is out of scope).

| Item | Status | Screen | Quote |
|---|---|---|---|
| N12/N27 suppliers visible | RESOLVED | J6-02, NAV-19 | "You owe Mahesh Traders ₹600.00"; "Suppliers you owe" / "Mahesh Traders ... You owe ... ₹600.00". Od: "ଯେଉଁ ଯୋଗାଣକାରୀଙ୍କୁ ଆପଣ ଦେବେ" / "ଆପଣ ଦେବେ". Biswal (₹450 on credit, J8-21) not on NAV-19, which is a different story state, not checked. |
| N11 payment copy | RESOLVED | J6-06, J6-07 | "Saved ₹300.00. Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders."; "Saved ₹900.00. Settles ₹600.00 of the ₹600.00 ... and an advance of ₹300.00." (600+300=900 ✓). Od J6-07 same sums ✓. |
| N10 correct from Day detail | RESOLVED | NAV-20, NAV-21 | "Fri 20 Nov entry, with this correction ₹3,000.00 → ₹3,150.00 (+₹150.00)"; "Cash by your book on Sat 21 Nov ₹5,900.00 → ₹5,750.00" (5,900−150 ✓); posted: "Correction posted on Sat 21 Nov: +₹150.00 to Purchase · Cash, Fri 20 Nov 11:30." Hero went out −₹150 → −₹300 ✓. |
| N28 Money out parts | PARTLY | NAV-17, NAV-03, J8-17 | Parts add up: week "cash purchases ₹3,800.00 + cash expenses ₹1,020.00 + cash supplier payments ₹2,000.00" = 6,820 ✓; Fri 20 3,000+220=3,220 ✓; Wed 18 100+2,000=2,100 ✓. But the bridge shows "Purchases -₹4,400.00" and Money out uses ₹3,800.00; the ₹600.00 credit purchase is named nowhere (J8-17: "Purchases -₹600.00" beside "Money out = cash expenses ₹150.00"). The gap is explained by arithmetic, not by a word. |
| Money you took sign | RESOLVED | NAV-17, NAV-09 | "Money you took -₹2,000.00 Not in profit" in the box and "-₹2,000.00" in the summary. Zero reads "₹0.00" (J8-17, NAV-04). |
| O2 Book found lead | RESOLVED | J1-07, J1-08 | "Your book is safe on our server. This version cannot bring it back to this phone yet." Old "shows nothing until restored" gone. "yet" still hints at a date nobody has given. |
| ₹600→₹750 reads as an edit | RESOLVED | J9-07 | "Sat 21 Nov stays closed and does not change." then "The +₹150.00 is posted on Sun 22 Nov." sit above the figures; Od has both lines above the box. |
| Footer after save | RESOLVED | J8-21, J6-04/06/07 | "Done" / "Add another"; Od "ହୋଇଗଲା" / "ଆଉ ଗୋଟିଏ" (wraps to two lines at 2.0, fits). |
| J8-12 footer | RESOLVED | J8-12 | Header "Type the amount of this adjustment", footer "Type the amount". |
| NAV-16 price subject | PARTLY | NAV-16 | "These scores are a judgement, not yet tested with shops." The card above shows a best-day figure, not scores, so "These scores" has no antecedent on screen. |
| NAV-03 Past days legibility | RESOLVED (en) / PARTLY (od 2.0) | NAV-03 | En: one clear block per day, "Money out ₹3,220.00 = cash purchases ₹3,000.00 + cash expenses ₹220.00". Od-s2: one day takes about 5 lines and a screen holds about 1.5 days; the "= ନଗଦ ଖର୍ଚ୍ଚ" part is the line that gets split. Scrolls, not clipped. |

New:
- S2 · J1-02-consent: "Your shop's entries are kept on this phone and copied to our server." The screen has no where (country), who runs the server, what the two optional uses are for, or a way to read the notice or withdraw. For an Odisha shopkeeper trusting a stranger with the credit book, that is the consent step doing too little. Only English was opened; I did not open the od version.
- S3 · J1-01-splash-language: Hindi and Odia carry a Latin "DRAFT" badge. Honest, but the Odia user is told their language is unfinished in English, before choosing it.
- S3 · J6-04-supplier-bought-saved: "Saved ₹200.00." names no mode and no supplier balance, while J8-21 says "owed to Biswal Wholesale, nothing from the drawer". A credit purchase and a cash purchase save with different clarity.
- S3 · J6-01-supplier-picker: rows show only "Mahesh Traders" / "Biswal Wholesale"; what is owed shows one tap later (J6-02).
- S3 (od only) · J2-01-today-od-s1: "ଯୋଗାଣକାରୀ" is a formal word for the tile; a kirana owner may say mahajan or the firm's name. J6-07-od-s2 uses the transliterations "ସେଭ୍" and "ଅଗ୍ରିମ". Draft copy (H13), so noting not counting.
- S3 · J1-07/J1-08: a shopkeeper with a lost phone gets "Get help", then "Not yet published" with no contact. H6 and D-4 are out of scope; I am noting only that the trust path ends there.

Verdict: a state scheme would back this design for a Startup Odisha demo (local language, offline, honest labels), but would want the consent notice and the Odia words checked by Odia-speaking shopkeepers before any show-and-tell. I put no money in on design alone.

Prove with real shops: 10 Odisha kirana owners, Odia UI only, no help. Do they read "ଆପଣ ... ଦେବେ" and "ଶୁଝାଗଲା" correctly as what they owe, and can they say what the consent screen does with their book?
