# Panel brief: SWAFTO Retail Desk, Phase 4 design gate, round 7 (synthetic panel, role-played)

Brief id: swafto-r7-2026-11-28. Same as round 6 except: facts 3-5, J6 screens, section C (round-6 issues). Template: design/gate/panel/swafto/INSTRUMENT.md section 3.

**What it is.** An offline-first daily cash-and-credit closing app for small Indian shops, on a Rs 7,000 Android
phone, in Odia, Hindi and English. You record sales (cash / UPI), udhar (credit) sales, collections, purchases,
expenses, supplier payments and money you take out for yourself; at night you count the cash in the drawer and close the day.

**What you judge.** Screenshots of the clickable prototype of the redesign (360x800 phone frame). Not the built app.
You get three lists (paths in your task):
- **CORE list**: open EVERY file in it with the Read tool, in order. J1-J12, first taps and SUS are judged on CORE only.
- **EXTENSION list**: open every file too. Use it for J13 and J14 and for friction/severity. It must NOT change your
  SUS answers or your J1-J12 results.
- **BASELINE list**: three screenshots of the OLD app. Open all three; use them only for question E.
Every claim you make must cite a file you actually opened and quote the words or figure you saw on it.

**Your role.** Stay fully in character (your persona file). React as that person would, at your font scale and in
your language. Use your `persona-verdict` skill.

## Lead-checked facts (the panel lead opened the screens and the prototype source; do not report these as defects)

1. **One sample shop, one story.** All screens come from one synthetic shop, "Sharma Kirana Store", with closed days
   13 to 20 Nov and today, Sat 21 Nov 2026, open. Each journey starts again from the SAME morning state of Sat 21 Nov
   (Today shows "Came in +₹1,050.00 · Went out -₹150.00" before your own entries). What you add in one journey does
   not carry into the next, so figures differ between journeys by design of the test.
2. **J8 close.** You count ₹5,850 (the first count). The book says ₹5,900, so you are short by ₹50. The reason chosen
   is "Fake note received", ₹50. There is NO recount after the book figure is shown.
3. **Purchases and suppliers (changed in round 7).** Today still has six tiles; the tile formerly "Pay supplier" is
   now "Supplier". It opens a supplier picker, then shows what you owe that supplier first ("You owe Mahesh Traders
   ₹600.00") and two buttons: **Bought** (record a purchase) and **Paid** (record a payment). A purchase can also still
   be recorded from the "Purchases" step of the Close-the-day list (J8-01). The Ledger tab lists "Customers who owe
   you" and "Suppliers you owe". A saved payment now says how much of what you owe it settles. Modes: Cash, UPI, "On credit from the supplier"; the
   supplier row appears only after On credit is chosen. Only a cash purchase takes money from the drawer. The sample
   book already has today's "Purchase · On credit · Mahesh Traders ₹600.00" (09:52). The J13 screenshots show the
   same flow with the example supplier Biswal Wholesale and ₹450; your J13 task names Mahesh Traders and ₹600: judge
   the flow.
4. **J9 correction (redesigned).** After today is closed, "Post a correction" (J9-03, J9-04) lists TODAY's entries.
   You pick one, type only the amount that was missed (J9-06), tap "See what this changes", see "Check before
   posting" (J9-07, in EXTENSION: before and after for the entry, the day's section total and cash by your book), then
   "Post this correction" or Back. It is posted as a new entry on the next business day (Sun 22 Nov here); the
   closed day does not change (J9-08). In the screenshots the corrected entry is today's Mahesh Traders purchase, +₹150.
   **New in round 7:** every live entry on a closed day's Day detail page (Reports > Past days > a day) is also a
   button with "Post a correction", leading to the same amount, check-before-posting and post steps.
5. **J14 (yesterday).** In the morning state today is Sat 21 (open) and yesterday is Fri 20 (closed), which has
   "Purchase · Cash · Biswal Wholesale ₹3,000.00" at 11:30 (X06, from Reports > Past days > Fri 20). NAV-20 and NAV-21
   show a correction started from that row, previewed and posted on the open day. Judge for yourself whether and how
   you could do J14.
6. **J12.** In the Reports and Past days shots, today (Sat 21) has been closed with the J8 close above. "This week"
   is 15 to 21 Nov. "Last Wednesday" is Wed 18 Nov.
7. **Profit.** Reports and Details now show the profit as lines that add up: Sales, minus Purchases, minus Expenses,
   plus or minus Adjustment and Left unexplained, = Estimated profit; "Money you took" sits beside it, not in profit;
   supplier payments are not in profit (they settle a purchase already counted).
8. **Shots.** Repo shots show only the TOP of a screen. Files ending `-partN` are later scrolled parts of the same
   screen. A "typed" or "chosen" shot shows the state AFTER the tap; nothing is preselected.
9. **Out of scope (do not score):** the Odia digit shapes (decision 12); bringing a book back onto a new phone (D-4);
   the sync-stall bug (D-1); which day a correction posts on and how the next day opens (O-10); that a correction
   can only ADD, never reduce (O-5). The Hindi and Odia text is a draft awaiting native review; you may say what
   confuses you. "Get help" shows "Grievance officer: Not yet published" because no officer has been named yet (a
   human action, H6); judge whether the screen is honest and usable, not the missing name.
10. **Premium** is a read-only preview; buying is not open.

## Journeys (attempt each; say where you would tap first)

On CORE: J1 First run (language, consent, phone and code, "Book found on the server" and its Get help, shop setup
with business-day times, reach Today). J2 ₹250 cash sale. J3 ₹400 UPI sale. J4 ₹300 udhar sale to Sunita Das (you
type her name as new; she already exists). J5 ₹100 collected in cash from Ramesh Patra. J6 Pay a supplier ₹300 cash (you owe Mahesh Traders ₹600),
and record a ₹150 expense. J7 ₹1,000 taken out for home. J8 Close the day (count ₹5,850, confirm UPI, review, reason
for the ₹50 short, close). J9 Fix a mistake: cancel an entry on an open day; correct an entry after the day is closed.
J10 Switch the app's language (from Settings). J11 Offline, back online; one entry refused because its day is closed;
deal with it. J12 Find what you sold last Wednesday, and whether the cash matched.

On CORE + EXTENSION: **J13** You bought ₹600 of goods on credit from Mahesh Traders today; record it.
**J14** You missed ₹150 on yesterday's purchase; fix it.

## Round-6 serious issues (give your view on each, citing a file you opened)
- **N10** An entry on an earlier closed day could not be corrected (J14): past days were read-only.
- **N11** A supplier payment was called an "advance" even when the shop owed that supplier.
- **N12** There was no way to start a purchase from Today; purchases were only a step of Close the day.

## Baseline (the old app)
Open your BASELINE list. Also known from device testing: no withdrawal tile (money taken was entered as an expense),
supplier payment hidden inside Collect, a long close that showed the expected figure before you counted, language
reached by scrolling Today, entries stuck "waiting" after the network came back.

## Output

Write your verdict to the file named in your task (it is an input to the lead's scoring script, not a report; you
must write it yourself with the Write tool), then return the same text. Exactly this structure:

0. `Screens opened:` every file you opened, one per line (CORE, then EXTENSION, then BASELINE).
A. Per journey J1..J14: `Jn | Y / D / N (Y = done without difficulty, D = done with difficulty, N = not done) |
   first tap (name the control) | one-line reason: <file>: '<quoted words or figure>'`. Mark J13 and J14 "(CORE+EXT)".
B. Frictions, up to 12 rows: `CORE or EXT | file | '<quoted words>' | what | Nielsen severity 0-4`.
C. Round-6 issues N10, N11, N12: each `RESOLVED / PARTLY / OPEN | file | '<quote>' | one line`.
D. SUS (CORE only): your ten raw answers (1 strongly disagree .. 5 strongly agree) to the standard ten statements,
   each with a one-line reason tied to a CORE screen: 1 I would like to use this system frequently. 2 I found the
   system unnecessarily complex. 3 I thought the system was easy to use. 4 I would need the support of a technical
   person to be able to use this system. 5 I found the various functions in this system were well integrated. 6 I
   thought there was too much inconsistency in this system. 7 I would imagine that most people would learn to use
   this system very quickly. 8 I found the system very cumbersome to use. 9 I felt very confident using the system.
   10 I needed to learn a lot of things before I could get going with this system. Do NOT compute a score.
E. Beats the old app (baseline)? yes / no / unsure + one line citing a BASELINE file and a redesign file.
F. Your single biggest design dealbreaker, with the file and a quote (or "none").
G. IDEA block from your persona-verdict skill (short).

This is a synthetic, role-played panel, not real user research. Be honest and specific; do not be polite.
