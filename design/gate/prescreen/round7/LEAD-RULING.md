# Lead ruling, round 7 local pre-screen (54 clusters)

Not the gate. Ruled by the panel lead from the PNGs in `design/proposals/shots/` (X shots in `design/gate/panel/swafto/round7/x/`), with `prototype.html` where behaviour mattered. Out of scope per BRIEF facts 1-10 (O-5, O-10 included) and CLAUDE.md D1/D2. Severity is the lead's judgement, not a measurement.

Key behaviour read from source: `case"add"` in `prototype.html` ends with `S.amt="";S.party=...;S.mode=null` ("nothing carries over", O-3). So the disabled footer "Choose Cash, UPI or ..." returns after every save, and appears before any mode is chosen. It is never shown once a mode is chosen: J8-20 (typed, On credit chosen) shows the button "Add".

## 1. Ruling table

| Clusters | Screen | Ruling | Evidence (seen on the PNG) | Reason |
|---|---|---|---|---|
| C1, C9, C10 | NAV-20, J9-07 | S3 | NAV-20: "Fri 20 Nov stays closed and does not change." directly above "This entry ₹3,000.00 → ₹3,150.00 (+₹150.00)" and "Cash by your book on Sat 21 Nov ₹5,900.00 → ₹5,750.00" | Not a contradiction: the sections name Sat 21 and the arithmetic is right (a ₹150 cash purchase posted on Sat lowers Sat's drawer). But the first row reads as if the Fri entry itself changes, and no line says the +₹150 is posted on Sat 21. J9-07 is the same pattern (Sat closed, Sun 22 sections). |
| C2, C24 | NAV-17 | not a defect | "Sales ₹12,000.00, Purchases -₹4,400.00, Expenses -₹1,020.00, Adjustment -₹50.00, Left unexplained +₹20.00 = Estimated profit ₹6,550.00"; "Supplier payments settle what you owed. They are not in profit." | Lines add up (12,000-4,400-1,020-50+20 = 6,550). Money out ₹6,820 = 3,800+1,020+2,000. By design (fact 7). The note sits inside the card. |
| C3, C32 | J8-11 | not a defect | "Leave it unexplained: The cash is not adjusted. The difference stays in the record as unexplained and is counted in Estimated profit." | The disclosure is the honest copy. A fixed list is decision 2; counting the unexplained in profit is fact 7. |
| C4, C21, C22, C38, C39, C54 | J6-02 | not a defect | "You owe Mahesh Traders ₹600.00"; "Bought / Goods you got from them"; "Paid / Money you gave them" | Owed amount is shown first; each button has a plain subtitle. Settle vs advance is stated after saving (J6-06, J6-07). |
| C5, C44 | J6-04 | not a defect | "Saved ₹200.00." with a check mark and "Undo this entry" | A cash purchase was saved, not a credit one. A saved line plus Undo is a complete confirmation. |
| C6, C25 | J6-07, J6-06 | not a defect | J6-07: "Saved ₹900.00. Settles ₹600.00 of the ₹600.00 you owe Mahesh Traders, and an advance of ₹300.00." J6-06: "Saved ₹300.00. Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders." | This is the N11 fix working. The "advance" appears only for the excess. |
| C7 | J4-02 | not a defect | Picker lists "Ramesh Patra", "Sunita Das", "Add a customer" | Existing customers are shown by default. The judge claim is false. |
| C8, C11 | J1-02 | not a defect | "Your shop's entries are kept on this phone and copied to our server."; both toggles "Off"; "Continue" active | The consent is honest. The toggles are optional and do not block Continue. |
| C12 | J8-12 s1/s2 | S3 | "Fake note received · Takes it off the cash you should have." above the disabled footer "Type an amount to add" | The footer says "add" while the line above says it takes cash off. Recoverable: after typing, J8-13 shows "Save adjustment". Source: `typeToAdd` is shared by every entry kind. |
| C18, C19 | J8-12 s2 | not a defect | Same screen; reason is "Fake note received" | No negative amount is needed. The direction is fixed by the reason and printed on screen. |
| C13 | Today pill, NAV-19 | not a defect | "On the server · 10:05" | Sync status by design; it is not a forced-cloud claim. |
| C14, C41 | NAV-21, J9-08 | not a defect | NAV-21: "Correction posted on Sat 21 Nov: + ₹150.00 to Purchase · Cash, Fri 20 Nov 11:30."; J9-08: "Correction posted on Sun 22 Nov: ..." | A visible confirmation banner is shown. It matches the preview. Posting on the open day is O-10. |
| C15, C45 | J4-04 | not a defect | "Sunita Das is already in your list. Choose that person, or save a new one with the same name."; primary button "Use Sunita Das (owes ₹850.00)"; secondary "Add as a new person" | A one-tap Use button is the primary action. Parlour's claim of no Use button is false. The copy is wordy but safe. |
| C16, C17, C29, C47 | J9-06, J9-04, J9-01 | not a defect | J9-04: "This day is closed and does not change... It is added as a new entry on your next business day."; J9-01 is the Undo sheet with "Keep it" and "Undo this entry" | Next-day posting is O-10. Cancelling on an open day is shown. |
| C20, C35, C36, C52 | J8-20, J8-21, J6-03 | not a defect | J8-20: "On credit from the supplier" selected, footer "Add"; J8-21: "Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer." | The mode is chosen once, explicitly (nothing preselected, fact 8). After a mode is chosen the button is "Add". The judge quotes come from blank or saved states. |
| C23, C48 | J8-16 | not a defect | "Counted · Used for the close ₹5,850.00 / Book ₹5,900.00 / Short by ₹50.00 · Fake note received" | The count and the typed reason are exactly fact 2. |
| C26 | J9-07 | not a defect | "This entry ₹600.00 → ₹750.00 (+₹150.00)" | It shows the corrected total as intended. The correction can only add (O-5). |
| C27 | X02b | not a defect | The screen is in Hindi: "आज / खाता / रिपोर्ट / सेटिंग" | Tabs switch language. The English tab quote is not on this screen. |
| C28 | J8-01 | not a defect | "1 Money you took / 2 Count the cash / 3 Confirm UPI", footer "Count the cash" | Steps are a checklist, not a forced order. A misread. |
| C30, C34, C43 | J11-08, J11-07, J11-09 | not a defect | J11-08 sheet: "The server did not accept this entry: Fri 20 Nov is already closed. It is NOT in your book..." with button "Record it on today"; J11-09: "Recorded again on today (from Fri 20 Nov)." | The next action is one tap. No manual re-entry. "Server" is used throughout the app. |
| C31 | J6-05 | not a defect | J6-05 is the blank entry. "Undo this entry" is on J6-06 and J6-07 | The Undo link exists in the saved state. |
| C33, C42 | J1-10, J1-11 | not a defect | "Business day: midnight to midnight" next to "Change"; sheet says "you choose when it starts and ends" | The default is midnight and the user can change it on the same row (decision 1). |
| C37 | X06 part2 | not a defect | "Post a correction" under each Fri 20 entry | By design (fact 4 and RENDERING-FIXES round 7 item 3). |
| C40 | J9-06 | not a defect | Header "Amount that was missed", "₹150" | Plain wording that fits "can only add". |
| C46, C53 | J6-05, J6-06 | not a defect | Supplier "Paid" screen: "Cash / UPI / Other", footer "Choose Cash, UPI or Other" before any mode is chosen | Paying a supplier cannot be "on credit". The footer is correct before a mode is chosen. |
| C49 | J6-07 | S3 | Under "Saved ₹900.00. ... Undo this entry" the footer reads "Choose Cash, UPI or Other", with no mode pill selected | Source: `S.mode=null` after save. It is a prompt for the next entry, but nothing says "next". It sits directly under a saved confirmation. The same applies on J6-04, J6-06, J8-21. |
| C50 | NAV-19 | not a defect | "Suppliers you owe: Mahesh Traders, You owe ₹600.00" | One supplier, so a total would add nothing. Not a fault. |
| C51 | NAV-16 | S3 | "₹99 a month or ₹799 a year, GST included. A judgement, not yet tested with shops. Buying is not open yet." | "A judgement" has no subject. Reads as a dangling fragment. Recoverable; read-only preview. |

## 2. Confirmed S1 / S2

None. No cluster shows wrong money, lost data, or a core journey blocked. Every figure I checked reconciles: the NAV-17 bridge, NAV-20's cash line, and J9-07's zero cash change for an on-credit correction.

## 3. S3 list (4 findings, 6 clusters)

1. NAV-20 / J9-07 [C1, C9, C10]. Add under the lock line: "The +₹150.00 is posted on Sat 21 Nov." Rename the first row to "Fri 20 Nov entry, with this correction".
2. J8-12 [C12]. Footer for adjustments reads "Type the amount", not "Type an amount to add". Do not reuse `typeToAdd` for the adjustment kind.
3. Footer after save [C49; also J6-04, J6-06, J8-21]. Either show "Add another: choose Cash, UPI or ..." or leave a plain "Done" while nothing is chosen. Keep Back.
4. NAV-16 premium [C51]. Replace with "This price is our judgement, not yet tested with shops."

## 4. Precision of the local pre-screen

6 of 54 clusters were real (11%), all S3. 48 of 54 (89%) were noise: a misread screen, a fix treated as a fault, a state mismatch, or a by-design item. Distinct real findings: 4. Zero S1/S2.

These counts are the lead's rulings on one round, not a measured accuracy of the model. The 84 candidates were already cut to 54 clusters by the script before this check.

Common noise patterns: "no Save button" on saved-state shots; quotes taken from a blank state and applied to a typed state; fixes (N10, N11, N12) read as faults; Hindi screens quoted as English.
