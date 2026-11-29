# Anchor brief swafto-anchor-v1: manager persona, round 5 (synthetic, role-played, not real user research)

Persona: retail store/showroom manager, urban, Rs M income, mid Android phone plus PC, high tech-literacy, English read (Hindi also used at the shop). Judged on the three OLD-app shots only.

## 0. Screens opened

D:/SWAFTO/code base/design/audit/screens/F1.0-01-today-top-en.png (state: Today home screen, top, status 9:52, 'Saved' shown, no 'waiting' state visible)
D:/SWAFTO/code base/design/audit/screens/J2-03-sale-saved-en.png (state: Sales screen just after a cash sale was saved, status 9:11)
D:/SWAFTO/code base/design/audit/screens/J8-01-dayclose-top-en.png (state: Day close, top of list, status 9:20, not yet closed, 'Enter Purchases' button visible)

Seeded-day note: F1.0 shows shop 'Mohanty General Store', 'Opening ₹3,000.00', 'Udhar to collect ₹90.00'. J8-01 shows shop 'Sharma Kirana Store' on the same date ('Saturday 21 November'), 'Opening cash ₹5,000.00', 'Udhar collected ₹300.00'. These are possibly different seeded days or shops. No figure defect is rated from this pair.
Not visible on any shot: the language setting (brief says it is reached by scrolling Today), the expected-cash figure (brief says the close shows it before counting; J8-01 shows no expected figure), and any 'waiting' entry (brief fact). Those points are not judged from the screens.

## A. Frictions

1. F1.0-01-today-top-en.png | 'Collect' (green tile) beside 'Udhar sale' | Brief fact: supplier payments sit inside Collect. As a manager I pay suppliers, and the tile says to collect money. The label contradicts the action, so I would hunt for a payout option somewhere else first. | 3

2. F1.0-01-today-top-en.png | 'Expense' tile; 'Nothing paid out yet' under 'cash in' | Brief fact: money taken out for home has no tile and goes in as an expense. The only payout row on Today reads 'Nothing paid out yet', so there is no place for owner drawings. Booking them as expense inflates my expense totals and misstates the shop's profit. | 3

3. F1.0-01-today-top-en.png | 'Saved' pill (under the date); J2-03-sale-saved-en.png | 'Saved ₹250.00 · Cash' | Brief fact: entries can stay 'waiting' after the network returns. The word 'Saved' is the same whether the entry is only on the phone or confirmed. None of the three shots shows a waiting state, so this is not judged from the shots. Still, a manager cannot tell from the screen whether a sale is safe. | 3

4. J8-01-dayclose-top-en.png | Purchases row: 'not yet' under the title and 'Nothing today' as a link | The same row says the purchases step is both 'not yet' done and 'Nothing today'. I cannot tell whether tapping 'Nothing today' records a zero purchase, or whether 'Enter Purchases' at the bottom is the only way to finish the step. | 2

5. F1.0-01-today-top-en.png | 'Open' pill beside 'Today' | The word 'Open' could be a day state or a button. I could not tell which when I first looked, and a shopkeeper who reads English as a second language may read it as 'open the shop'. The language setting is not labelled on this shot. | 2

Note (not rated): F1.0-01-today-top-en.png shows 'Sales today ₹610.00' against 'cash in +₹520.00' with no breakdown. The ₹90.00 gap matches 'Udhar to collect ₹90.00', but the screen does not say so. Possibly the same seeded day; no defect rated.

Outside synthetic competence, needs a human test: whether 'Collect', 'Expense', 'Saved' and 'Open' read naturally in Hindi and Odia; sunlight legibility of the small grey secondary text on J8-01; TalkBack behaviour and touch accuracy on the day-close rows.

## B. SUS (raw answers, no score computed)

1. I would like to use this system frequently: 4. Today's 'In the box now ₹3,520.00' card (F1.0-01) is the daily check I would use every day.
2. I found the system unnecessarily complex: 3. The day close lists ten steps ('8 of 10 done', J8-01-dayclose-top-en.png), which is more than I expected but mostly needed.
3. I thought the system was easy to use: 4. A sale takes few taps: 'Amount ₹0.00', 'Add' and the keypad on J2-03-sale-saved-en.png.
4. I would need the support of a technical person: 2. I am comfortable with apps, but 'Open' on F1.0-01 needed a second look, so a little help is plausible.
5. The various functions were well integrated: 2. 'Collect' carrying supplier payments and 'Sales today ₹610.00' against 'cash in +₹520.00' with no link (F1.0-01) feel like separate pieces.
6. Too much inconsistency: 4. 'not yet' beside 'Nothing today' (J8-01) and 'Collect' used for a payout (F1.0-01) are inconsistent.
7. Most people would learn to use this very quickly: 4. The tiles and keypad are plain English (F1.0-01, J2-03), though the workarounds would need explaining.
8. I found the system very cumbersome to use: 3. The day-close list runs past one screen with 'Enter Purchases' pinned at the bottom (J8-01), which is slow but not blocking.
9. I felt very confident using the system: 3. The 'Saved ₹250.00 · Cash' banner (J2-03) confirms each sale, but the 'Saved' pill on Today does not say whether it is safe on the server (F1.0-01).
10. I needed to learn a lot of things before I could get going: 4. To pay a supplier I must use 'Collect', and to record owner drawings I must use 'Expense' (F1.0-01), so I would have to learn workarounds before the screens made sense.

Synthetic, role-played; not real user research. Single riskiest assumption to validate with at least five real shopkeepers: that owners will accept entering home drawings as 'Expense' and supplier payments under 'Collect' without mis-recording them.
