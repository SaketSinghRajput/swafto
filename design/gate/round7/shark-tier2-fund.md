# shark-tier2-fund · round 7 verdict (synthetic, role-played; model: sonnet)

Screens opened (33 given / 33 opened): J6-01-supplier-picker-en-s1, J6-02-supplier-owed-choices-en-s1, J6-03-supplier-bought-en-s1, J6-04-supplier-bought-saved-en-s1, J6-05-supplier-paid-en-s1, J6-06-supplier-paid-owed-en-s1, J6-07-supplier-paid-excess-en-s1, NAV-19-ledger-suppliers-en-s1, NAV-01-ledger-en-s1, NAV-20-day-detail-correction-fri20-en-s1, NAV-21-day-detail-correction-fri20-posted-en-s1, J9-07-correction-preview-en-s1, J9-08-correction-confirm-en-s1, NAV-03-past-days-scrolled-en-s1, NAV-17-reports-bridge-week-en-s1, J1-07-book-found-en-s1, J1-08-get-help-en-s1, J8-12-adjustment-amount-en-s1, J8-19-purchase-mode-chosen-en-s1, J8-21-purchase-saved-en-s1, J9-04-locked-sheet-en-s1, NAV-09-day-detail-correction-en-s1, NAV-16-premium-preview-en-s1, J8-17-day-closed-details-en-s1, NAV-04-day-detail-en-s1, J6-02-supplier-owed-choices-hi-s2, J6-06-supplier-paid-owed-od-s2, J9-07-correction-preview-od-s2, J2-01-today-od-s1, NAV-03-past-days-scrolled-hi-s2, NAV-17-reports-bridge-week-od-s2, J8-21-purchase-saved-hi-s2, J1-07-book-found-od-s1

First impression 8/10 · Flow 7/10 (synthetic). Fundable-grade design: yes (the supplier loop and the money-out arithmetic now hold; remaining gaps are copy and large-text polish, not wrong money).

Arithmetic re-added by hand: NAV-17 week 12,000 - 4,400 - 1,020 - 50 + 20 = 6,550 (matches "= Estimated profit ₹6,550.00"); Money out 3,800 + 1,020 + 2,000 = 6,820 (matches). NAV-04 Sat 21: 2,000 - 600 - 150 - 50 + 0 = 1,200 (matches). NAV-03: Fri 20 3,000 + 220 = 3,220; Wed 18 100 + 2,000 = 2,100 (both match). NAV-20: cash 5,900 - 150 = 5,750 (matches). J9-07: ₹5,850 -> ₹5,850 correct for an on-credit correction.

| Item | Status | Screen | Quote |
|---|---|---|---|
| N12/N27 suppliers visible | RESOLVED | NAV-19, J6-02 | "Suppliers you owe" / "Mahesh Traders ... You owe ₹600.00"; tile "Supplier" on Today |
| N11 payment copy | RESOLVED | J6-06 / J6-07 | "Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders." / "...and an advance of ₹300.00." (300 and 600+300=900 add) |
| N10 correct from Day detail | RESOLVED | NAV-20, NAV-21 | "The +₹150.00 is posted on Sat 21 Nov." / "Correction posted on Sat 21 Nov: +₹150.00 to Purchase · Cash, Fri 20 Nov 11:30." |
| N28 Money out parts | RESOLVED | NAV-03, NAV-17, J8-17, NAV-04 | "Money out ₹3,220.00 = cash purchases ₹3,000.00 + cash expenses ₹220.00" |
| Money you took sign | RESOLVED | NAV-17, NAV-09 | "Money you took -₹2,000.00 Not in profit" |
| O2 Book found lead | PARTLY | J1-07 | "Your book is safe on our server. This version cannot bring it back to this phone yet." (lead good; "yet" still promises a restore) |
| "₹600 -> ₹750 reads as an edit" | PARTLY | J9-07 | "Sat 21 Nov entry, with this correction ₹600.00 → ₹750.00 (+₹150.00)" (relabel and "posted on Sun 22 Nov" help; the arrow row still looks like a changed entry) |
| After-save footer | RESOLVED | J6-05..07, J8-21 | "Done" / "Add another" beside "Undo this entry" |
| J8-12 footer | RESOLVED | J8-12 | "Type the amount" (disabled footer, no longer "Choose...") |
| NAV-16 price subject | PARTLY | NAV-16 | "These scores are a judgement, not yet tested with shops." (the card shows only "Your best day so far"; no scores on screen) |
| NAV-03 Past days legibility | RESOLVED | NAV-03 en-s1, hi-s2 | en: one row ~4 lines, legible. hi-s2: "बाहर गया पैसा ₹150.00 = नकद खर्च ₹150.00" legible but ~1.5 rows per screen |
| Purchase entry copy | RESOLVED | J8-19, J8-21 | "Choose a supplier first" / "Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer." |

New:
- S2 · J9-07-correction-preview-od-s2 only: the before/after card is cut under the pinned buttons; the label wraps to 3 lines and only "₹600.00 →" is visible with no result and no cash line (scrolls 835 px per INDEX, so the answer is below the fold at large text in Odia).
- S3 · J8-19-purchase-mode-chosen-en-s1: "Supplier: Choose" is plain text with a chevron; the row looks like a label, not a required field.
- S3 · NAV-04-day-detail-en-s1: "Purchases -₹600.00" in the bridge but "Money out = cash expenses ₹150.00"; nothing says the 600 was on credit, so a shopkeeper will ask where it went.
- S3 · NAV-09-day-detail-correction-en-s1: "Post another correction" is bare underlined text, a small tap target for a cheap-phone user.
- S3 · J2-01-today-od-s1: "୨ ମଧୁରୁ 6 ଧାପ" mixes digit scripts (N3, out of scope, noted only).

Good: Supplier is the sixth tile, and the debt now sits in the Ledger beside what customers owe. The payment copy is computed from what is owed. The profit bridge and Money out parts tie. Odia/Hindi layouts do not break at 2.0 except J9-07. Hindi J6-02 states the debt in 3 big lines.

Verdict: design is fundable for a Bharat khata-plus-closing product; the supplier gap is closed. Remaining items are polish.
Prove with real shops: that an Odia/Hindi kirana owner reads "you owe / settles / advance" on their own phone and closes the day 4+ days a week for a month without help.
