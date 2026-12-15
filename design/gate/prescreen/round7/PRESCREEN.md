# Round 7 LOCAL pre-screen (stage 1, decision 23) -- NOT the gate

Model: qwen3.5:4b. Synthetic and role-played by a 4B local model. No figure here is a gate result, a SUS score or a measurement of the design.
Scope: English personas only. The Odia and Hindi personas are deferred to the Sonnet gate, because the 4B model verified 0/15 Odia quotes in the bake-off.
Candidates at severity >= 3 must be checked on the PNG by the lead before they count.
Round 7: English personas only (manager, lowvision, parlour, ca, gig). Odia/Hindi personas are deferred to the Sonnet gate: the 4B model verified 0 of 15 Odia quotes in the bake-off.

## Personas

| Persona | J1-J14 (Y/D/N) | N10 N11 N12 | Beats old | Dealbreaker |
|---|---|---|---|---|
| manager | J1:Y J2:Y J3:Y J4:D J5:Y J6:D J7:Y J8:Y J9:Y J10:Y J11:Y J12:Y J13:Y J14:Y | RESOLVED PARTLY OPEN | yes | J9-06-correction-typed-en-s1.png: 'Amount that was missed' |
| lowvision | J1:D J2:Y J3:Y J4:Y J5:Y J6:Y J7:Y J8:N J9:Y J10:N J11:Y J12:Y J13:Y J14:D | RESOLVED RESOLVED RESOLVED | yes | J8-12-adjustment-amount-en-s2.png: 'Type an amount to add' (The app forces me to ADD money when I am SHORT by ₹50; this  |
| parlour | J1:N J2:Y J3:Y J4:Y J5:Y J6:Y J7:Y J8:Y J9:Y J10:Y J11:Y J12:Y J13:Y J14:Y | RESOLVED PARTLY RESOLVED | yes | J6-02-supplier-owed-choices-en-s1.png: 'Saved ₹300.00' (confusing credit vs cash) |
| ca | J1:N J2:Y J3:Y J4:D J5:D J6:Y J7:Y J8:N J9:N J10:Y J11:Y J12:Y J13:Y J14:D | RESOLVED PARTLY RESOLVED | yes | file: J8-06-count-result-after-save-en-s1.png | quote: 'By your book ₹5,900.00' |
| gig | J1:Y J2:Y J3:Y J4:Y J5:Y J6:D J7:Y J8:Y J9:Y J10:Y J11:Y J12:Y J13:Y J14:Y | RESOLVED RESOLVED RESOLVED | yes | file: J8-11-reason-screen-en-s1.png | 'Which of these happened? Your answer is recorded as a typed adjustment from a fix |

## Severity >= 3 candidates (personas), by journey

68 candidates; 52 with a quote found in the prototype text; 13 match an out-of-scope item (listed at the end); **40 go to the lead**.
| Sev | Persona | J | File | Quote | What | Quote on screen? |
|---|---|---|---|---|---|---|
| 4 | ca | J1 | J1-02-consent-en-s1.png | Your shop's entries are kept on this phone and copied to our server. | not done: The flow is too long for an offline-first tool; I’d rather have a direct ‘Open Book’ screen. Also, the consent toggles are optiona | True |
| 3 | lowvision | J1 | J1-02-consent-en-s1.png | Optional: improve the app from how I use it | Opt-in for feedback feels like a data trap, not help. | True |
| 3 | lowvision | J1 | J1-11-bizday-sheet-en-s2.png | Business day: midnight to midnight | Midnight-to-midnight is not how Indian shops work. | True |
| 3 | parlour | J1 | J1-10-setup-filled-en-s1.png | Business day: midnight to midnight | Midnight hours are not realistic for a kirana shop; I need morning–evening hours. | True |
| 3 | ca | J1 | J1-02-consent-en-s1.png | Optional: improve the app from how I use it | Consent toggles are optional but block progress; feels like a compliance trap. | True |
| 3 | gig | J1 | J1-02-consent-en-s1.png | Your shop's entries are kept on this phone and copied to our server. | Privacy concern: data is on the phone, not just cloud. I want my book offline. | True |
| 3 | ca | J10 | X02b-today-after-switch-en-s1.png | Today · Ledger · Reports | Tab names remain in English despite language switch; inconsistency | True |
| 3 | lowvision | J11 | J11-05-server-refusing-en-s2.png | The server did not accept this entry: Fri 20 Nov is already closed. | Error message is too technical and confusing for a small shop owner; 'server' isn't relevant to me. | True |
| 3 | parlour | J11 | J11-09-recorded-on-today-en-s1.png | Recorded again on today (from Fri 20 Nov) | User must manually re-enter data instead of auto-syncing | True |
| 3 | gig | J11 | J11-03-server-refusing-en-s1.png | Fri 20 Nov is already closed. It is NOT in your book, so the figure in the drawer does not include it. | The explanation for why the entry was refused is very technical and doesn't explain what the user should do next. | True |
| 4 | parlour | J13 | J8-20-purchase-typed-en-s1.png | Choose Cash, UPI or On credit | Even after typing amount, user must re-select mode to post. | True |
| 3 | manager | J13 | J8-20-purchase-typed-en-s1.png | Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer. | The feedback message is clear but lacks a confirmation action button (like 'Add' or 'Save'), forcing the user to re-select payment mode unne | True |
| 3 | manager | J13 | J8-21-purchase-saved-en-s1.png | Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer. | The 'Undo this entry' option is visible but there's no clear 'Save' or 'Add' button to confirm the transaction after entering the amount. | True |
| 3 | parlour | J13 | J6-04-supplier-bought-saved-en-s1.png | Saved ₹200.00. | Confirmation says 'saved' but it's a credit purchase, not saved money. | True |
| 3 | parlour | J13 | J6-04-supplier-bought-saved-en-s1.png | Undo this entry | No clear 'Post' or 'Save' button; user must tap back and try again. | True |
| 3 | manager | J14 | X06-fri20-detail-en-s1-part2.png | Post a correction | Correction button visible on closed day entry | True |
| 3 | manager | J14 | NAV-20-day-detail-correction-fri20-en-s1.png | Fri 20 Nov stays closed and does not change. | Correction posted to next day without altering past record | True |
| 4 | ca | J4 | J4-04-new-customer-typed-en-s1.png | Sunita Das is already in your list. Choose that person, or save a new one with the same name. | Confusing instruction implying duplicate entry is possible despite system warning. | True |
| 3 | parlour | J4 | J4-02-customer-picker-en-s1.png | 'Customer: Choose' | The customer picker is a dropdown that forces you to type first, even if the person already exists. | True |
| 3 | parlour | J4 | J4-04-new-customer-typed-en-s1.png | 'Sunita Das is already in your list.' | The warning message doesn't offer an immediate 'Use' button; you have to tap 'Add as a new person' first. | True |
| 3 | ca | J4 | J4-02-customer-picker-en-s1.png | Customer: Choose | Generic placeholder text for customer selection. | True |
| 3 | gig | J4 | J4-02-customer-picker-en-s1.png | Customer: Choose | Picker doesn't show existing customers by default, forces a detour to add customer. | True |
| 3 | manager | J6 | image 2: J6-02-supplier-owed-choices-en-s1.png | 'Goods you got from them' | The 'Bought' button is misleading because it looks like a purchase but requires me to type the amount manually, which is different from how  | True |
| 3 | manager | J6 | image 2: J6-02-supplier-owed-choices-en-s1.png | 'Money you gave them' | The 'Paid' button is confusing because it implies I am paying off a debt, but I have to type the amount manually. It should be clear that th | True |
| 3 | parlour | J6 | J6-05-supplier-paid-en-s1.png | Choose Cash, UPI or Other | Button is hidden and not obvious after saving entry. | True |
| 3 | gig | J6 | J6-05-supplier-paid-en-s1.png | 'Undo this entry' | No quick way to cancel the payment if I made a mistake. | True |
| 3 | gig | J6 | J6-02-supplier-owed-choices-en-s1.png | 'You owe Mahesh Traders ₹600.00' | It's clear I owe money, but it doesn't say how much I've already paid. | True |
| 4 | lowvision | J8 | J8-12-adjustment-amount-en-s2.png | Type an amount to add | not done: The book says ₹5,900 but I counted ₹5,850. The app shows 'Short by ₹50.00' and asks for a reason like 'Fake note received'. But wh | True |
| 4 | lowvision | J8 | J8-12-adjustment-amount-en-s2.png | Type an amount to add | When I type 50, it treats it as if I am adding money. But I need to subtract ₹50 because my count is lower than the book. The app does not l | True |
| 4 | lowvision | J8 | J8-12-adjustment-amount-en-s2.png | Fake note received | The reason 'Fake note received' is correct for being short. But the app does not let me record a negative adjustment to fix it. | True |
| 3 | ca | J8 | J8-01-dayclose-start-en-s1.png | Count the cash | Step 2 of 9, but I must count first before confirming UPI or reviewing. | True |
| 3 | ca | J8 | J8-12-adjustment-amount-en-s1.png | Type an amount to add | Fake note received reduces cash, but button says 'add' — confusing for a chartered accountant. | True |
| 3 | gig | J8 | J8-11-reason-screen-en-s1.png | Which of these happened? Your answer is recorded as a typed adjustment from a fixed list. | Fixed list only — can't type 'shortage' or explain, just pick fake note/chhutta/unexplained. | True |
| 3 | gig | J8 | J8-12-adjustment-amount-en-s1.png | Type an amount to add | Label says 'add' but I'm reducing cash — confusing for me. | True |
| 4 | ca | J9 | J9-01-cancel-sheet-en-s1.png | Tap an entry to cancel or correct it. | not done: J9-01: 'Tap an entry to cancel or correct it.' | True |
| 4 | ca | J9 | J9-06-correction-typed-en-s1.png | It is added as a new entry on your next business day. | Correction posts to next day, not current | True |
| 3 | manager | J9 | J9-04-locked-sheet-en-s1.png | 'Amount that was missed' | Terminology is confusing for a user who wants to correct an error, not just add money | True |
| 3 | manager | J9 | J9-08-correction-confirm-en-s1.png | 'Correction posted on Sun 22 Nov: + ₹150.00 to Purchase · On credit, Sat 21 Nov' | It is not clear that the correction was successful until you see the confirmation screen | True |
| 3 | parlour | J9 | J9-04-locked-sheet-en-s1.png | 'It is added as a new entry on your next business day.' | Correction posts tomorrow, not today. | True |
| 3 | ca | J9 | J9-04-locked-sheet-en-s1.png | This day is closed and does not change. | Confusing message for correction on open day | True |

### Not sent to the lead (unverified quote, or out of scope per brief facts 9-10)

| Why | Sev | Persona | J | Quote | What |
|---|---|---|---|---|---|
| quote not on screen | 3 | manager | J7 | Close the day · 7 of 9 steps | Entry appears before close, so it won't be counted in final drawer count unless added back |
| H13 draft copy | 3 | manager | J10 | 'मसौदा अनुवाद, समीक्षा नहीं हुई' | Hindi preview shows 'Draft translation, not reviewed' again — same as English side. Confusing for us |
| quote not on screen | 3 | manager | J10 | 'शनि 21 नवंबर · आज' | Date is still in Hindi even after switching to English — inconsistent behavior. |
| quote not on screen | 4 | manager | J12 | 'This week, 15–21 Nov' | Reports show the wrong week range (includes today instead of last Wednesday) |
| quote not on screen | 4 | lowvision | J1 | Hindi DRAFT | Draft Odia and Hindi labels are not usable yet. |
| quote not on screen | 4 | lowvision | J8 | Short by ₹50.00. | The app says I am short, but the adjustment screen only lets me add money. This is a major error bec |
| quote not on screen | 4 | lowvision | J8 | -₹50.00 | The difference is shown as -₹50.00, which means I am short. But the adjustment screen does not have  |
| H13 draft copy | 4 | lowvision | J10 | 'DRAFT translation, not reviewed' | not done: NAV-12-settings-en-s1: 'Language and text size' is the only option that lets me change my  |
| H13 draft copy | 3 | lowvision | J10 | 'DRAFT translation, not reviewed' | The Hindi and Odia text are unreviewed drafts; I can't trust them. |
| quote not on screen | 3 | lowvision | J10 | 'सातवारी · नकद गिनें' | The preview text is in Hindi, but I switched to English; the preview didn't update. |
| quote not on screen | 3 | lowvision | J10 | 'शनि २१ नवंबर · आज' | The date is still in Hindi on the Today screen after I switched to English. |
| quote not on screen | 4 | parlour | J1 | Hindi DRAFT | not done: The Odia/Hindi buttons are marked 'DRAFT' and I can't trust them yet; I'll stick to Englis |
| D-4 restore | 3 | parlour | J1 | This version cannot bring it back to this phone yet. | Server sync warning — I need my book on-device, not just cloud. |
| H6 grievance officer | 3 | parlour | J1 | Grievance officer Not yet published. | No help contact — I’d need someone to call if things go wrong. |
| quote not on screen | 3 | parlour | J9 | 'Sun 22 Nov · Today' | Next day opens with zero drawer balance. |
| H13 draft copy | 3 | parlour | J10 | DRAFT translation, not reviewed | Hindi and Odia are unreviewed drafts; I can't trust them for daily use. |
| H13 draft copy | 3 | parlour | J10 | DRAFT translation, not reviewed | Even after switching to Hindi, the preview still shows the DRAFT warning. |
| H13 draft copy | 3 | parlour | J10 | मसौदा अनुवाद, समीक्षा नहीं हुई | The Hindi text is not reviewed; I might misread it. |
| D-1 sync stall | 3 | parlour | J11 | 1 on this phone only | Entry stuck waiting offline with no progress indicator |
| quote not on screen | 3 | parlour | J11 | Fri 20 Nov is already closed | Server blocks entry for past day, forcing re-entry on today |
| D-4 restore | 4 | ca | J1 | This version cannot bring it back to this phone yet. | Offline-first users will be frustrated; they expect their book to load locally. |
| H6 grievance officer | 3 | ca | J1 | Grievance officer Not yet published. This app will not show a contact it has not been given. | Help channel is broken; I can’t reach support if something goes wrong. |
| quote not on screen | 4 | ca | J8 | J8-06-count-result-after-save-en-s1.png: -₹50.00 | not done: file: J8-01-dayclose-start-en-s1.png: 'Count the cash' is step 2 of 9, but I must count fi |
| quote not on screen | 4 | ca | J8 | -₹50.00 | Book says ₹5,900 but I counted ₹5,850; no recount option before reason selection. |
| quote not on screen | 4 | ca | J9 | Correction posted on Sun 22 Nov: +₹150.00 | Correction posts to next day, not current |
| D-4 restore | 4 | gig | J1 | This version cannot bring it back to this phone yet. | Offline-first promise broken. Server sync is a blocker for my use case. |
| O-5 add-only correction | 3 | gig | J14 | 'A correction can only add what was missed' | No negative corrections allowed |
| quote not on screen | 3 | gig | J14 | 'Purchases on Sun 22 Nov ₹0.00 → ₹150.00' | Correction posts to next day's purchases |

## Sharks

| Shark | FI | Flow | Fundable | Sev>=3 objections (quote verified, in scope) |
|---|---|---|---|---|
| shark-msme-fintech-vc | 4 | 5 | no | J6-07-supplier-paid-excess-en-s1.png: 'Saved ₹900.00. Settles ₹600.00 of the ₹600.00 you owe Mahesh' This is good, but it's visually dense. The 'Advance' part is a new concept for m (3)<br>NAV-19-ledger-suppliers-en-s1.png: 'Suppliers you owe
Mahesh Traders
You owe
₹600.00' The 'Ledger' tab is functional but lacks a visual summary of total dues. It just (3)<br>image_2: 'Fri 20 Nov stays closed and does not change.' The correction logic is technically sound (posting on the next open day), but th (3)<br>image_2: 'Supplier payments settle what you owed. They are not in prof' The bridge explicitly |
| shark-india-seed | 4 | 3 | no | image_1.png: 'On the server · 10:05' The 'On the server' status is visible on the main screen, which contradicts the  (3)<br>J6-04-supplier-bought-saved-en-s1.png: 'Saved ₹200.00.' This copy is too thin. It fails to explain the 'why' of the transaction (e.g., ' (3)<br>NAV-20-day-detail-correction-fri20-en-s1.png: 'Fri 20 Nov stays closed and does not change.' The correction is being posted on the open day (Sat 21), but the UI explicitly s (4)<br>J9-07-correction-preview-en-s1.png: 'Fri 20 Nov stays closed and does not change.' The preview for the correction on Fri 20 explicitly states that the |
| shark-tier2-fund | 6 | 5 | no | image_3: 'You owe Mahesh Traders ₹600.00' The copy is English only. (4)<br>image_2: 'Add a supplier' This is English-only copy; the Supplier tile and its flow must support Hindi and (3)<br>image_4: 'Choose Cash, UPI or On credit' This is English-only copy; the Purchase flow must support Hindi and Odia as per  (3)<br>J6-06-supplier-paid-owed-en-s1.png: 'Choose Cash, UPI or Other' The payment mode selector has changed from 'Cash / UPI / On credit' to 'Cash / U (3)<br>NAV-20-day-detail-correction-fri20-en-s1.png: 'Fri 20 Nov stays closed and does not change.' The correction flow explicitly tells  |
| shark-saas-micro |  |  |  | image_3.png: 'You owe Mahesh Traders ₹600.00' The copy is generic and lacks the specific transaction amount required by the en (4)<br>image_3.png: 'Bought Goods you got from them' This label is ambiguous; it does not explicitly state 'Purchase', which is the c (4)<br>image_3.png: 'Paid Money you gave them' This label is too passive; it fails to clarify if this is a 'Settlement' (paying (4)<br>image_1.png: 'On the server · 10:05' While technically accurate, this UI element creates a false sense of security fo (3)<br>NAV-17-reports-bridge-week-en-s1.png: 'Supplier payments settle what you owed.  |
| shark-unit-econ-hawk | 4 | 3 | no | image_3: '"You owe Mahesh Traders ₹600.00"' The copy is a direct engine dump (`supOwes`) without any context on the transact (3)<br>image_3: '"Paid"' The label 'Paid' is dangerous. It implies a completed transaction of an unknown  (3)<br>J6-06-supplier-paid-owed-en-s1.png: 'Saved ₹300.00. Settles ₹300.00 of the ₹600.00 you owe Mahesh' The copy is correct for a partial payment, but it hides the fact that this is a  (4)<br>J6-07-supplier-paid-excess-en-s1.png: 'Saved ₹900.00. Settles ₹600.00 of the ₹600.00 you owe Mahesh' The copy is correct for a partial payment with excess, but it hides the fa |
| shark-moat-skeptic | 3 | 4 | no | J6-07-supplier-paid-excess-en-s1.png: 'Saved ₹900.00. Settles ₹600.00 of the ₹600.00 you owe Mahesh' The copy logic is working as intended (Item 2), but it creates a cognitive frict (3)<br>J6-07-supplier-paid-excess-en-s1.png: 'Choose Cash, UPI or Other' This button is now redundant. The user has already selected 'Cash' from the thre (3)<br>NAV-20-day-detail-correction-fri20-en-s1.png: 'Fri 20 Nov stays closed and does not change.' The preview explicitly tells the user that a correction is impossible on a close (3)<br>J9-07-correction-preview-en-s1.png: 'Fri 20 Nov stays closed and does not ch |
| shark-startup-odisha | 6 | 7 | no | image_3.png: 'You owe Mahesh Traders ₹600.00' The copy is in English, not Hindi or Odia. (3)<br>image_4.png: 'Choose Cash, UPI or On credit' This button is redundant because the payment mode was already selected on the pr (3)<br>image_2: 'Fri 20 Nov stays closed and does not change.' This line appears directly under the entry heading in the preview. (3)<br>NAV-17-reports-bridge-week-en-s1.png: 'Supplier payments settle what you owed. They are not in prof' The logic that supplier payments are excluded from profit is correct, but the vi (3)<br>J8-11-reason-screen-en-s1.png: '"Leave it unexplaine |
| shark-capital-eff-hawk | 4 | 5 | no | J6-02-supplier-owed-choices-en-s1.png: 'You owe Mahesh Traders ₹600.00' The copy is identical to the engine's `supOwes` key, but the screen lacks any in (3)<br>NAV-20-day-detail-correction-fri20-en-s1.png: 'Cash by your book on Sat 21 Nov ₹5,900.00 → ₹5,750.00' The correction reduces the 'Cash by your book' figure for Sat 21 Nov from ₹5,900 (3) |

## Local compute (measured from Ollama's own counters)

Prompt tokens 940,305; output tokens 43,122; wall time 55.1 min. These ran on the local GPU and cost no Claude tokens.
