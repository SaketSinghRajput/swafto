Brief: swafto-anchor-v1. Persona: retail store / showroom manager, services sector, income M, tech-literacy high, urban, mid Android + PC, English. Synthetic, role-played; not real user research.

0. Screens opened:
- D:/SWAFTO/code base/design/audit/screens/F1.0-01-today-top-en.png (Today, top, with seeded entries)
- D:/SWAFTO/code base/design/audit/screens/J2-03-sale-saved-en.png (Sales screen right after one cash sale was saved)
- D:/SWAFTO/code base/design/audit/screens/J8-01-dayclose-top-en.png (start of Day close, 8 of 10 steps done)

Data note: Today says "Mohanty General Store", opening "₹3,000.00", Sales today "₹610.00". Day close says "Sharma Kirana Store", opening cash "₹5,000.00", sales 750+400+700. Both are "Saturday 21 November" but the shop names differ, so these are possibly different seeded shops/days. I am not rating that a defect.

A. Frictions
1. F1.0-01-today-top-en.png | 'Expense' (with 'Nothing paid out yet'; no tile for owner/home withdrawal) | When I or the owner take money out for home, I must log it as an Expense. That pollutes my expense report and my profit, and my staff would see it. | 3
2. F1.0-01-today-top-en.png | 'Collect' next to 'Udhar to collect ₹90.00' | Collect is overloaded: it means customer udhar receipts, and supplier payments also sit in it. I pay suppliers weekly and need those separate from customer money. | 3
3. J8-01-dayclose-top-en.png | '8 of 10 done' / 'Opening cash ... Counts as step 1' / '5 Purchases not yet' / 'Enter Purchases' | The checklist is a lot of steps. The numbering is odd (opening cash counts as step 1, purchases shows 5). The main button pushes me to Purchases, not to counting the drawer. At night with tired staff this feels long. | 2
4. J2-03-sale-saved-en.png | 'Add items to a sale' and 'Return or exchange a sale' | These look like plain text, not tabs or buttons. A returns mode is useful to me, but it is easy to miss and I can't tell what is tappable. | 2
5. J2-03-sale-saved-en.png | 'Saved ₹250.00 · Cash' (status bar signal icon shows an exclamation mark) | "Saved" does not tell me if it is synced or still waiting. With a weak connection I can't trust that the head office or owner copy matches, so I would double-check. | 2

Good points (not scored as friction): the Today box shows 'In the box now ₹3,520.00' with Opening ₹3,000.00 and '+₹520.00' cash in, which reconciles to me. The keypad on J2-03 is large and clear, and Cash/UPI/Udhar sit on one row.

B. SUS (1 strongly disagree .. 5 strongly agree; not computed)
1. Use frequently: 4. The Today box with opening, cash in and sales is what I check every shift (F1.0-01: 'In the box now ₹3,520.00').
2. Unnecessarily complex: 3. Sale entry is simple, but the close has ten steps (J8-01: '8 of 10 done').
3. Easy to use: 4. Big keypad and four tiles (J2-03: 'Add' button, digits 1-9).
4. Need technical person: 2. I am comfortable, but my counter staff may need a first-day walkthrough for udhar vs collect (F1.0-01: 'Udhar sale', 'Collect').
5. Well integrated: 3. Entry, ledger and close link up, but home withdrawal and supplier payments are squeezed into Expense/Collect (F1.0-01).
6. Too much inconsistency: 3. 'Opening cash ... Counts as step 1' next to a Purchases step numbered 5 (J8-01) is confusing, and 'Saved' appears without a sync state (J2-03).
7. Most people learn quickly: 3. Staff will learn Sale fast; udhar, collect and close take longer (J8-01: 'Credit sales', 'Udhar collected').
8. Very cumbersome: 2. Per sale it is quick (J2-03 'Add'), and the close is a bit long but structured.
9. Confident using it: 3. I am confident about cash, but not about whether entries are synced or where a withdrawal should go (J2-03 'Saved ₹250.00 · Cash').
10. Needed to learn a lot first: 2. Labels are plain English and Indian shop terms (J2-03: 'Cash', 'UPI', 'Udhar').

Needs a human test (not scored): sunlight legibility, touch accuracy and speed on a Rs 7,000 handset, and how Hindi copy reads.
Riskiest assumption to validate with at least 5 real shop managers: that a manager will accept a nightly close checklist with no separate home-withdrawal or supplier-payment entry, instead of keeping their own notebook for those.
Run provenance: model claude-sonnet-5-5, brief swafto-anchor-v1, 2026-11-27.
