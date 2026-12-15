# Lead check queue, round 7 (from the LOCAL pre-screen; candidates, not findings)

84 candidates -> 54 clusters. Dropped before the queue: artefact (en screens only) 4, out of scope 29, quote not on screen 41.
PNG folder: design/proposals/shots/ (X* captures: design/gate/panel/swafto/round7/x/).

## C1 · NAV-20-day-detail-correction-fri20-en-s1.png · max sev 4 · raised by 6: india-seed, manager, moat-skeptic, msme-fintech-vc, startup-odisha, tier2-fund
Quote: 'Fri 20 Nov stays closed and does not change.'
- manager: Correction posted to next day without altering past record
- india-seed: The correction is being posted on the open day (Sat 21), but the UI explicitly states that Fri 20 remains closed and will not be altered. The entry itself shows
- moat-skeptic: The preview explicitly tells the user that a correction is impossible on a closed day, but then offers a 'Post this correction' button anyway.
- msme-fintech-vc: The correction logic is technically sound (posting on the next open day), but this specific warning text is now visually buried under the 'This entry' preview b

## C2 · NAV-17-reports-bridge-week-en-s1.png · max sev 4 · raised by 5: india-seed, msme-fintech-vc, saas-micro, startup-odisha, tier2-fund
Quote: 'Supplier payments settle what you owed. They are not in profit.'
- india-seed: The bridge explicitly excludes supplier settlements from the Profit calculation, treating them as a non-profit line item.
- msme-fintech-vc: The bridge explicitly states that supplier payments are excluded from the profit calculation, which is a critical distinction for retail accounting.
- saas-micro: The 'Money out' line is now explicitly decomposed into cash purchases, cash expenses, and cash supplier payments, but the summary logic still treats 'Purchases'
- startup-odisha: The logic that supplier payments are excluded from profit is correct, but the visual placement of this text is poor.

## C3 · J8-11-reason-screen-en-s1.png · max sev 4 · raised by 5: moat-skeptic, msme-fintech-vc, saas-micro, startup-odisha, unit-econ-hawk
Quote: 'Leave it unexplained The cash is not adjusted. The difference stays in the record as unexplained and is counted in Estimated profit.'
- moat-skeptic: The 'unexplained' adjustment logic is dangerous for a retail desk app. It treats an accounting error (short by ₹50) as revenue, which corrupts the P&L without u
- msme-fintech-vc: The 'Leave it unexplained' option is dangerous for a retail desk prototype; it forces a manual adjustment into profit/loss, which introduces significant account
- saas-micro: The logic here is dangerous for a small business owner. Counting an 'unexplained' discrepancy as 'Estimated profit' is financially reckless. It encourages hidin
- startup-odisha: The option to "leave it unexplained" implies that unaccounted cash differences are automatically added to estimated profit.

## C4 · J6-02-supplier-owed-choices-en-s1.png · max sev 4 · raised by 4: capital-eff-hawk, gig, saas-micro, unit-econ-hawk
Quote: 'You owe Mahesh Traders ₹600.00'
- gig: It's clear I owe money, but it doesn't say how much I've already paid.
- capital-eff-hawk: The copy is identical to the engine's `supOwes` key, but the screen lacks any indication of how much this debt will settle against when a payment is made.
- saas-micro: The copy is generic and lacks the specific transaction amount required by the engine.
- unit-econ-hawk: The copy is a direct engine dump (`supOwes`) without any context on the transaction being performed.

## C5 · J6-04-supplier-bought-saved-en-s1.png · max sev 4 · raised by 3: india-seed, parlour, unit-econ-hawk
Quote: 'Saved ₹200.00.'
- parlour: Confirmation says 'saved' but it's a credit purchase, not saved money.
- india-seed: This copy is too thin. It fails to explain the 'why' of the transaction (e.g., 'Settles ₹200.00 of your ₹200.00 debt'), which is critical for user understanding
- unit-econ-hawk: The copy is correct for a new purchase, but it hides the fact that this is a cash transaction against an existing credit balance. The user pays ₹200 cash to cle

## C6 · J6-07-supplier-paid-excess-en-s1.png · max sev 4 · raised by 3: moat-skeptic, msme-fintech-vc, unit-econ-hawk
Quote: 'Saved ₹900.00. Settles ₹600.00 of the ₹600.00 you owe Mahesh Traders, and an advance of ₹300.00.'
- moat-skeptic: The copy logic is working as intended (Item 2), but it creates a cognitive friction for the user who just entered 900. They are being told they saved 900, then 
- msme-fintech-vc: This is good, but it's visually dense. The 'Advance' part is a new concept for many shopkeepers. It needs to be highlighted more than just appended text. The vi
- unit-econ-hawk: The copy is correct for a partial payment with excess, but it hides the fact that this is a cash transaction against an existing credit balance. The user pays ₹

## C7 · J4-02-customer-picker-en-s1.png · max sev 3 · raised by 3: ca, gig, parlour
Quote: 'Customer: Choose'
- ca: Generic placeholder text for customer selection.
- gig: Picker doesn't show existing customers by default, forces a detour to add customer.
- parlour: The customer picker is a dropdown that forces you to type first, even if the person already exists.

## C8 · J1-02-consent-en-s1.png · max sev 4 · raised by 2: ca, gig
Quote: 'Your shop's entries are kept on this phone and copied to our server.'
- ca: NOT DONE: The flow is too long for an offline-first tool; I’d rather have a direct ‘Open Book’ screen. Also, the consent toggles are optional but block progress
- gig: Privacy concern: data is on the phone, not just cloud. I want my book offline.

## C9 · NAV-20-day-detail-correction-fri20-en-s1.png · max sev 4 · raised by 2: capital-eff-hawk, unit-econ-hawk
Quote: 'Cash by your book on Sat 21 Nov ₹5,900.00 → ₹5,750.00'
- capital-eff-hawk: The correction reduces the 'Cash by your book' figure for Sat 21 Nov from ₹5,900 to ₹5,750. This is incorrect because the original entry was already paid in cas
- unit-econ-hawk: The cash balance is decreasing, implying the correction is being posted as a cash outflow or expense, not a purchase adjustment.

## C10 · J9-07-correction-preview-en-s1.png · max sev 4 · raised by 2: india-seed, moat-skeptic
Quote: 'Fri 20 Nov stays closed and does not change.'
- india-seed: The preview for the correction on Fri 20 explicitly states that the day remains closed. However, the entry being corrected is a purchase of ₹3,000 made on Fri 2
- moat-skeptic: The preview line was moved to be 'above the fold' per J9-07(c), but this creates a cognitive dissonance: the user sees they are posting a correction on a day th

## C11 · J1-02-consent-en-s1.png · max sev 3 · raised by 2: ca, lowvision
Quote: 'Optional: improve the app from how I use it'
- ca: Consent toggles are optional but block progress; feels like a compliance trap.
- lowvision: Opt-in for feedback feels like a data trap, not help.

## C12 · J8-12-adjustment-amount-en-s1.png · max sev 3 · raised by 2: ca, gig
Quote: 'Type an amount to add'
- ca: Fake note received reduces cash, but button says 'add' — confusing for a chartered accountant.
- gig: Label says 'add' but I'm reducing cash — confusing for me.

## C13 · J2-01-today-en-s1.png · max sev 3 · raised by 2: india-seed, saas-micro
Quote: 'On the server · 10:05'
- india-seed: The 'On the server' status is visible on the main screen, which contradicts the thesis that this app must be capital-efficient and offline-first for small shops
- saas-micro: While technically accurate, this UI element creates a false sense of security for a pre-seed product where data integrity on a local device is paramount.

## C14 · NAV-21-day-detail-correction-fri20-posted-en-s1.png · max sev 3 · raised by 2: india-seed, moat-skeptic
Quote: 'Correction posted on Sat 21 Nov: + ₹150.00 to Purchase · Cash, Fri 20 Nov 11:30.'
- india-seed: The notification confirms the correction was posted on the current open day (Sat 21) to an entry from the closed day (Fri 20). This aligns with the thesis that 
- moat-skeptic: The notification confirms the action was taken on the open day (Sat), but the entry it modified is from a closed day (Fri). This contradicts the preview warning

## C15 · J4-04-new-customer-typed-en-s1.png · max sev 4 · raised by 1: ca
Quote: 'Sunita Das is already in your list. Choose that person, or save a new one with the same name.'
- ca: Confusing instruction implying duplicate entry is possible despite system warning.

## C16 · J9-06-correction-typed-en-s1.png · max sev 4 · raised by 1: ca
Quote: 'It is added as a new entry on your next business day.'
- ca: Correction posts to next day, not current

## C17 · J9-01-cancel-sheet-en-s1.png · max sev 4 · raised by 1: ca
Quote: 'Tap an entry to cancel or correct it.'
- ca: NOT DONE: J9-01: 'Tap an entry to cancel or correct it.'

## C18 · J8-12-adjustment-amount-en-s2.png · max sev 4 · raised by 1: lowvision
Quote: 'Type an amount to add'
- lowvision: When I type 50, it treats it as if I am adding money. But I need to subtract ₹50 because my count is lower than the book. The app does not let me enter a negati
- lowvision: NOT DONE: The book says ₹5,900 but I counted ₹5,850. The app shows 'Short by ₹50.00' and asks for a reason like 'Fake note received'. But when I type 50 in the 

## C19 · J8-12-adjustment-amount-en-s2.png · max sev 4 · raised by 1: lowvision
Quote: 'Fake note received'
- lowvision: The reason 'Fake note received' is correct for being short. But the app does not let me record a negative adjustment to fix it.

## C20 · J8-20-purchase-typed-en-s1.png · max sev 4 · raised by 1: parlour
Quote: 'Choose Cash, UPI or On credit'
- parlour: Even after typing amount, user must re-select mode to post.

## C21 · J6-02-supplier-owed-choices-en-s1.png · max sev 4 · raised by 1: saas-micro
Quote: 'Bought Goods you got from them'
- saas-micro: This label is ambiguous; it does not explicitly state 'Purchase', which is the core action required for the day's close.

## C22 · J6-02-supplier-owed-choices-en-s1.png · max sev 4 · raised by 1: saas-micro
Quote: 'Paid Money you gave them'
- saas-micro: This label is too passive; it fails to clarify if this is a 'Settlement' (paying off the debt) or an 'Advance', which is critical for the engine's logic.

## C23 · J8-16-day-closed-en-s1.png · max sev 4 · raised by 1: tier2-fund
Quote: 'Short by ₹50.00 · Fake note received'
- tier2-fund: The day close screen clearly identifies the variance as a 'Fake note received' adjustment, which is a specific type of cash discrepancy.

## C24 · NAV-17-reports-bridge-week-en-s1.png · max sev 4 · raised by 1: tier2-fund
Quote: 'Left unexplained +₹20.00'
- tier2-fund: The reports screen shows an item labeled 'Left unexplained', indicating a positive variance that does not have a clear explanation or transaction.

## C25 · J6-06-supplier-paid-owed-en-s1.png · max sev 4 · raised by 1: unit-econ-hawk
Quote: 'Saved ₹300.00. Settles ₹300.00 of the ₹600.00 you owe Mahesh Traders.'
- unit-econ-hawk: The copy is correct for a partial payment, but it hides the fact that this is a cash transaction against an existing credit balance. The user pays ₹300 cash to 

## C26 · J9-07-correction-preview-en-s1.png · max sev 4 · raised by 1: unit-econ-hawk
Quote: 'This entry ₹3,000.00 → ₹3,150.00 (+₹150.00)'
- unit-econ-hawk: The preview shows a positive adjustment to the purchase amount, but the user is posting a correction to an existing entry that was already overstated.

## C27 · X02b-today-after-switch-en-s1.png · max sev 3 · raised by 1: ca
Quote: 'Today · Ledger · Reports'
- ca: Tab names remain in English despite language switch; inconsistency

## C28 · J8-01-dayclose-start-en-s1.png · max sev 3 · raised by 1: ca
Quote: 'Count the cash'
- ca: Step 2 of 9, but I must count first before confirming UPI or reviewing.

## C29 · J9-04-locked-sheet-en-s1.png · max sev 3 · raised by 1: ca
Quote: 'This day is closed and does not change.'
- ca: Confusing message for correction on open day

## C30 · J11-03-server-refusing-en-s1.png · max sev 3 · raised by 1: gig
Quote: 'Fri 20 Nov is already closed. It is NOT in your book, so the figure in the drawer does not include it.'
- gig: The explanation for why the entry was refused is very technical and doesn't explain what the user should do next.

## C31 · J6-05-supplier-paid-en-s1.png · max sev 3 · raised by 1: gig
Quote: 'Undo this entry'
- gig: No quick way to cancel the payment if I made a mistake.

## C32 · J8-11-reason-screen-en-s1.png · max sev 3 · raised by 1: gig
Quote: 'Which of these happened? Your answer is recorded as a typed adjustment from a fixed list.'
- gig: Fixed list only — can't type 'shortage' or explain, just pick fake note/chhutta/unexplained.

## C33 · J1-11-bizday-sheet-en-s2.png · max sev 3 · raised by 1: lowvision
Quote: 'Business day: midnight to midnight'
- lowvision: Midnight-to-midnight is not how Indian shops work.

## C34 · J11-05-server-refusing-en-s2.png · max sev 3 · raised by 1: lowvision
Quote: 'The server did not accept this entry: Fri 20 Nov is already closed.'
- lowvision: Error message is too technical and confusing for a small shop owner; 'server' isn't relevant to me.

## C35 · J8-20-purchase-typed-en-s1.png · max sev 3 · raised by 1: manager
Quote: 'Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer.'
- manager: The feedback message is clear but lacks a confirmation action button (like 'Add' or 'Save'), forcing the user to re-select payment mode unnecessarily.

## C36 · J8-21-purchase-saved-en-s1.png · max sev 3 · raised by 1: manager
Quote: 'Saved ₹450.00 owed to Biswal Wholesale, nothing from the drawer.'
- manager: The 'Undo this entry' option is visible but there's no clear 'Save' or 'Add' button to confirm the transaction after entering the amount.

## C37 · X06-fri20-detail-en-s1-part2.png · max sev 3 · raised by 1: manager
Quote: 'Post a correction'
- manager: Correction button visible on closed day entry

## C38 · J6-02-supplier-owed-choices-en-s1.png · max sev 3 · raised by 1: manager
Quote: 'Goods you got from them'
- manager: The 'Bought' button is misleading because it looks like a purchase but requires me to type the amount manually, which is different from how I record sales.

## C39 · J6-02-supplier-owed-choices-en-s1.png · max sev 3 · raised by 1: manager
Quote: 'Money you gave them'
- manager: The 'Paid' button is confusing because it implies I am paying off a debt, but I have to type the amount manually. It should be clear that this settles the debt.

## C40 · J9-04-locked-sheet-en-s1.png · max sev 3 · raised by 1: manager
Quote: 'Amount that was missed'
- manager: Terminology is confusing for a user who wants to correct an error, not just add money

## C41 · J9-08-correction-confirm-en-s1.png · max sev 3 · raised by 1: manager
Quote: 'Correction posted on Sun 22 Nov: + ₹150.00 to Purchase · On credit, Sat 21 Nov'
- manager: It is not clear that the correction was successful until you see the confirmation screen

## C42 · J1-10-setup-filled-en-s1.png · max sev 3 · raised by 1: parlour
Quote: 'Business day: midnight to midnight'
- parlour: Midnight hours are not realistic for a kirana shop; I need morning–evening hours.

## C43 · J11-09-recorded-on-today-en-s1.png · max sev 3 · raised by 1: parlour
Quote: 'Recorded again on today (from Fri 20 Nov)'
- parlour: User must manually re-enter data instead of auto-syncing

## C44 · J6-04-supplier-bought-saved-en-s1.png · max sev 3 · raised by 1: parlour
Quote: 'Undo this entry'
- parlour: No clear 'Post' or 'Save' button; user must tap back and try again.

## C45 · J4-04-new-customer-typed-en-s1.png · max sev 3 · raised by 1: parlour
Quote: 'Sunita Das is already in your list.'
- parlour: The warning message doesn't offer an immediate 'Use' button; you have to tap 'Add as a new person' first.

## C46 · J6-05-supplier-paid-en-s1.png · max sev 3 · raised by 1: parlour
Quote: 'Choose Cash, UPI or Other'
- parlour: Button is hidden and not obvious after saving entry.

## C47 · J9-04-locked-sheet-en-s1.png · max sev 3 · raised by 1: parlour
Quote: 'It is added as a new entry on your next business day.'
- parlour: Correction posts tomorrow, not today.

## C48 · NAV-04-day-detail-en-s1.png · max sev 3 · raised by 1: india-seed
Quote: 'Short by ₹50.00 · Fake note received'
- india-seed: The 'Adjustment' section in the Day Detail shows a -₹50.00 entry for 'Fake note received'. However, the top summary line indicates 'Counted · Used for the close

## C49 · J6-07-supplier-paid-excess-en-s1.png · max sev 3 · raised by 1: moat-skeptic
Quote: 'Choose Cash, UPI or Other'
- moat-skeptic: This button is now redundant. The user has already selected 'Cash' from the three options at the top of the screen (which corresponds to 'Other' in the payment 

## C50 · NAV-19-ledger-suppliers-en-s1.png · max sev 3 · raised by 1: msme-fintech-vc
Quote: 'Suppliers you owe
Mahesh Traders
You owe
₹600.00'
- msme-fintech-vc: The 'Ledger' tab is functional but lacks a visual summary of total dues. It just lists one supplier without showing the aggregate amount owed across all supplie

## C51 · NAV-16-premium-preview-en-s1.png · max sev 3 · raised by 1: saas-micro
Quote: 'A judgement, not yet tested with shops. Buying is not open yet.'
- saas-micro: The copy contradicts its own purpose. It calls the section a 'judgement' (a claim) but immediately follows it with 'not yet tested'. This undermines trust in th

## C52 · J6-03-supplier-bought-en-s1.png · max sev 3 · raised by 1: startup-odisha
Quote: 'Choose Cash, UPI or On credit'
- startup-odisha: This button is redundant because the payment mode was already selected on the previous screen (Purchase), making this a confusing duplicate step.

## C53 · J6-06-supplier-paid-owed-en-s1.png · max sev 3 · raised by 1: tier2-fund
Quote: 'Choose Cash, UPI or Other'
- tier2-fund: The payment mode selector has changed from 'Cash / UPI / On credit' to 'Cash / UPI / Other'. The 'On credit' option is no longer visible here.

## C54 · J6-02-supplier-owed-choices-en-s1.png · max sev 3 · raised by 1: unit-econ-hawk
Quote: 'Paid'
- unit-econ-hawk: The label 'Paid' is dangerous. It implies a completed transaction of an unknown amount. The user needs to know if this payment settles the ₹600 debt or creates 
