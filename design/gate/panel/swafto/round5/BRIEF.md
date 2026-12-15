# Panel brief: SWAFTO Retail Desk, Phase 4 design gate, round 5 (synthetic panel, role-played)

Brief id: swafto-r5-2026-11-21. Template: panel/swafto/INSTRUMENT.md section 3.

**What it is.** An offline-first daily cash-and-credit closing app for small Indian shops, on a Rs 7,000 Android
phone, in Odia, Hindi and English. You record sales (cash / UPI), udhar (credit) sales, collections, expenses,
supplier payments and money you take out for yourself; at night you count the cash in the drawer and close the day.

**What you judge.** Screenshots of the clickable prototype of the redesign (360x800 phone frame). Not the built app.
You get two lists (paths in your task):
- **CORE list**: open EVERY file in it with the Read tool, in order. Journeys, first taps and SUS are judged on CORE only.
- **EXTENSION list**: open every file too, but judge it for friction and severity only. It must NOT change your SUS
  answers or your journey results.
Every claim you make must cite a file you actually opened and quote the words or figure you saw on it.

**Your role.** Stay fully in character (your persona file). React as that person would, at your font scale and in
your language. Use your `persona-verdict` skill.

## Lead-checked facts (the panel lead opened the screens and the prototype source; do not report these as defects)

1. **One sample shop, one story.** All screens come from one synthetic shop, "Sharma Kirana Store", with closed days
   13 to 20 Nov and today, Sat 21 Nov 2026, open. Each journey J2 to J9 and J11 starts again from the SAME morning
   state of Sat 21 Nov (Today shows "Came in +₹1,050.00 · Went out -₹150.00" before your own entries). What you add
   in one journey does not carry into the next, so figures differ between journeys by design of the test.
2. **J8 close.** You count ₹5,850 (the first count). The book says ₹5,900, so you are short by ₹50. The reason chosen
   is "Fake note received", ₹50. There is NO recount after the book figure is shown: before Save you can change the
   number freely; after Save the count stands and a difference is explained with a reason from a fixed list or left
   unexplained.
3. **J9 correction.** After a day is closed, "Post a correction" adds a NEW entry for the missed amount on the next
   business day. In the prototype that is Sun 22 Nov, because today (Sat 21) was just closed in that journey. The
   closed day's own figures do not change. How the real app opens that next day is a build question (O-10), not judged.
4. **J12.** In the Reports and Past days shots, today (Sat 21) has been closed with the J8 close above. "This week"
   is 15 to 21 Nov. "Last Wednesday" is Wed 18 Nov.
5. **Shots.** Repo shots show only the TOP of a screen. Files ending `-partN` are later scrolled parts of the same
   screen. A "typed" or "chosen" shot shows the state AFTER the tap; nothing is preselected.
6. **Profit.** "Estimated profit" = net sales (including udhar) minus purchases and expenses, plus adjustments that
   move profit, minus (or plus) cash short (or over) left unexplained at the count. Money you took is not in it.
   Supplier payments settle purchases already counted when bought, so they are not taken off profit a second time.
   In this prototype there is no tile for recording a purchase; the purchases you see come from the sample book.
7. **Out of scope (do not score):** the Odia digit shapes (decision 12); bringing a book back onto a new phone
   (not built yet, D-4); the sync-stall bug (D-1). The Hindi and Odia text is a draft awaiting native review; you may
   say what confuses you. "Get help" shows "Grievance officer: Not yet published" because no officer has been named
   yet (a human action); judge whether the screen is honest and usable, not the missing name.
8. **Premium** is a read-only preview; buying is not open.

## Journeys (attempt each on the CORE screens; say where you would tap first)

- J1 First run: language, consent, phone and code, a "Book found on the server" screen (and its Get help), shop
  setup with business-day times, reach Today.
- J2 Record a ₹250 cash sale.
- J3 Record a ₹400 UPI sale.
- J4 Record a ₹300 udhar sale to Sunita Das (you type her name as a new customer; she already exists).
- J5 Record ₹100 collected in cash from Ramesh Patra.
- J6 Pay a supplier ₹300 in cash, and record a ₹150 expense.
- J7 Record ₹1,000 you took out of the drawer for home.
- J8 Close the day: count the drawer (₹5,850), confirm UPI, review, give a reason for the ₹50 shortfall, close.
- J9 Fix a mistake: cancel an entry on an open day; correct an entry after the day is closed.
- J10 Switch the app's language (from Settings).
- J11 Work offline, come back online; one entry is refused because its day is already closed; deal with it.
- J12 Find what you sold last Wednesday, and whether the cash matched.

## Round-4 serious issues (give your view on each, citing a file you opened)

- **G7** The profit basis claimed a purchases deduction that never happened, and the Reports card did not add up.
- **N5** A correction to a closed day moved that day's box, and the sheet contradicted itself.
- **N6** The reason list offered a recount that could not change the close.
- **N7** Leaving a shortfall unexplained gave a higher profit than explaining it.
- **N8** The chosen reason disappeared from the face of Review and Day closed.
- **N4b** "Get help" on the Book found screen led nowhere.

## Baseline (the old app, for "beats baseline")

The old app: no withdrawal tile (money taken was entered as an expense), an invisible "Save and choose" label when
adding a customer, supplier payment hidden inside Collect with a "Record as advance?" prompt, a long close that showed
the expected figure before you counted, language reached by scrolling Today, a splash with no hint, entries stuck
"waiting" after the network came back.

## Write your verdict to the file named in your task, then return the same text. Exactly this structure:

0. `Screens opened:` every file you opened, one per line (CORE then EXTENSION).
A. Per journey J1..J12: `Jn | Y / D / N (Y = done without difficulty, D = done with difficulty, N = not done) |
   first tap (name the control) | one-line reason: <file>: '<quoted words or figure>'`.
B. Frictions, up to 12 rows: `CORE or EXT | file | '<quoted words>' | what | Nielsen severity 0-4`.
C. Round-4 issues G7, N5, N6, N7, N8, N4b: each `RESOLVED / PARTLY / OPEN | file | '<quote>' | one line`.
D. SUS: your ten raw answers (1 strongly disagree .. 5 strongly agree) to the standard ten statements, each with a
   one-line reason tied to a CORE screen: 1 I would like to use this system frequently. 2 I found the system
   unnecessarily complex. 3 I thought the system was easy to use. 4 I would need the support of a technical person to
   be able to use this system. 5 I found the various functions in this system were well integrated. 6 I thought there
   was too much inconsistency in this system. 7 I would imagine that most people would learn to use this system very
   quickly. 8 I found the system very cumbersome to use. 9 I felt very confident using the system. 10 I needed to
   learn a lot of things before I could get going with this system. Do NOT compute a score.
E. Beats the old app (baseline)? yes / no / unsure + one line.
F. Your single biggest design dealbreaker, with the file and a quote (or "none").
G. IDEA block from your persona-verdict skill (short).

This is a synthetic, role-played panel, not real user research. Be honest and specific; do not be polite.
