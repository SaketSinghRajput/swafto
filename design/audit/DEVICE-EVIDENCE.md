# Phase 1 device evidence (emulator-5554, debug build, local API)

Hand-written test record, not a generated file. Date 2026-11-21 (device clock), 09:04 to 10:05.
Tester: Mobile Realworld Tester. Nothing was fixed, committed or pointed at any AWS host.

## Rig and honesty notes

| | |
|---|---|
| Target | AVD `swafto_test`, 1080x2400, 420 dpi (2.625 px per dp), Android 15, x86_64 debug build `com.swafto`. It is an emulator, not the vivo I2219 or a Rs 7,000 phone: speeds below say nothing about a cheap handset. |
| API | `tools/dev-server.mjs` on 127.0.0.1:8787 (database `swafto_device`, throwaway Postgres 17 in Docker, port 55432), reached by `adb reverse tcp:8787 tcp:8787`. |
| Sign-in | Dev server prints the 6-digit code (`DEV-OTP`). Synthetic numbers 9000010001 (book "Sharma Kirana Store") and 9000010002 (book "Mohanty General Store"). Entered by adb taps. |
| Seed | No seed tool exists in `tools/`. The book was seeded by driving the app (journeys J2 to J8). |
| Timing | Every "seconds" figure is an adb-scripted run (0.2 to 0.3 s between taps, fixed sleeps for screens). It includes my sleeps. It is a floor for a person, not a user time. No human think time was measured. |
| Taps | Counted by me from the script. "from Today" means starting on the Today tab. Swipes are listed separately and are not taps. |
| Logcat gap | I ran `logcat -c` at the start of J11 (device time 09:25), which discarded the logs of J1 to J10 pass one. The saved log (`design/audit/logcat-phase1-app.txt`, app lines only) covers J11 onward: offline/online, a repeat Odia first run (J1b), Hindi and Odia, font scale 2.0, and the offline sign-in. It has 0 app FATAL, 0 ANR, 0 `ReactNativeJS` error lines. One `FATAL EXCEPTION` in the raw log is the `uiautomator` tool crashing when two of my dumps overlapped (09:29:01); it is not the app. The earlier passes had no visible crash on screen. |
| Clock | I moved the emulator clock forward one day for J11 (`cmd alarm set-time`) and restored it to the laptop time (`auto_time` is 1). See D-14. |
| Left behind | Emulator running, dev server and Postgres running, tunnel set, signed in as 9000010002, day open with opening cash Rs 3,000. Book "Sharma Kirana Store" was wiped from the phone (still in the database). |

## Journeys

Result key: PASS, PASS+ (passes with defects), FAIL. Defect ids are in the next section.

| Journey | Result | Taps | Seconds (scripted, see note) | Defects | Evidence (design/audit/screens/) |
|---|---|---|---|---|---|
| J1 First run and sign-in (en) | PASS+ | 29 to reach Today: splash 1, language 1, "I agree" 1, number 10 digits + Next 1, code 6, shop-name field 1 + keyboard dismiss 1, cash field 1 + 4 digits, Start 1, "Not now" (app lock) 1. Shop name typed by adb. | Measured segments only: number + Next 13.2 s (includes a 2 s wait), code 9.3 s (3 s wait), Start 3.1 s (2.5 s wait). Whole flow not timed as one run. | D-5, D-9, D-13 | J1-01 .. J1-12; Odia repeat J1b-01 .. J1b-09 |
| J2 Cash sale | PASS | 5 from Today (Sale tile, 2, 5, 0, Add) | 5.0 (3 digits + Add + 0.8 s wait; tile tap excluded) | none | J2-01 .. J2-03 (en), J2-03 od, hi |
| J3 UPI sale | PASS | 5 from the sale form (UPI, 4, 0, 0, Add); 6 from Today | 5.6 | none | J3-01, J3-02 |
| J4 Udhar to a new customer | PASS+ | 10 from Today via Sale tile + Udhar segment (tile 1, Udhar 1, customer field 1, Add new 1, name field 1, Save and choose 1, 3 digits, Add 1) plus typing the name | not timed as one run | D-2, D-10 | J4-01 .. J4-06 (en), J4-03 .. J4-06 od, J4-03 hi |
| J5 Receive a credit payment | PASS | 7 from Today (Collect tile, customer field, person row, 3 digits, Add) | 4.7 (for the last 6 taps incl. two waits) | D-10 | J5-01 .. J5-05 |
| J6 Supplier payment and expense | PASS+ | Pay supplier to a new supplier: 10 (segment, supplier field, Add new, name field, Save, 3 digits, Add, "Record as advance"). Expense: 5 from Today (tile, 3 digits, Add). | Expense 2.9 | D-10, D-11 | J6-01 .. J6-08 |
| J7 Owner withdrawal | PASS+ | 7 taps + 3 swipes from Today (swipe x2, Continue day close, swipe, "Taken by owner" row, 4 digits, Add). There is no withdrawal tile on Today. | 3.2 (4 digits + Add) | D-12 | J7-01 .. J7-07 |
| J8 Close the day | PASS+ | Book 1: 10 taps minimum (Continue day close, Nothing today for Purchases, Open cash check, 4 digits, Save, Close the day, Done); my run had a deliberate short count and recount, 18 taps. Book 2: 7 sections to mark first. | Continue day close to day-close screen 5.1 (incl. 1.5 s wait). Whole close not timed. | D-6, D-17, D-20 | J8-01 .. J8-10; od, hi: J8-01, J8-01b |
| J9 Fix a mistake ("Cancel this entry") | PASS | 2 to cancel (entry row, "Cancel this entry"), 4 to re-enter | 7.3 for cancel + re-enter 500 (incl. 2 waits) | D-14b | J9-01 .. J9-04; closed day J9-05 .. J9-07 |
| J10 Switch language | PASS+ | 3 from Today (Settings, Language and screen, the language) plus 2 swipes to reach Settings | 1.5 for tap + 1.2 s wait; the new language was drawn by then | D-3, D-16 | J10-01 .. J10-09 |
| J11 Offline sale, reconnect | FAIL on reconnect | Offline sale 5 taps | Sale saved in 4.3 (incl. waits). Waited on the reconnect: still "2 waiting" after 12.4 min (09:27:5x to 09:40:13, wall clock); synced 5.2 s after Home then relaunch. | D-1 | J11-01 .. J11-09 |
| J12 Cold start, no API | see answer below | 0 | first-ever start 7.9 s `TotalTime`; later starts 1.3 to 1.7 s displayed | D-13 | J12-* |

### J12 answer (splash with no API)

It is by design, and it does not depend on the API. `A1.tsx` says "NOT TIMED AND NOT ANIMATED (U-8) ... it waits for a tap". The whole screen is one button (content-desc "Continue"), and with a fresh install the app stays on it until someone taps. Measured: screenshots at 10.4, 15.9, 18.1, 20.2, 22.3 and 24.0 s after launch are identical (files `J12-nonet-t5` to `t90` are named for the intended times, not the real ones), and the screen was unchanged at about two minutes by the status-bar clock (09:06 to 09:07). One tap on it gives the language screen at once, with no API. So the Phase 0 "stuck splash" was a splash waiting for a tap. There is no hint on it to tap.

Other no-API results:
- Signed-in phone, API down, cold start: Today appears with its figures. `am start -W` TotalTime 1,399 ms, content visible at the first 3.9 s poll. No splash gate (`J12-signedin-nonet-coldstart-en`).
- New install, API down, at the phone-number screen: Next shows "You're offline - a code can't be sent or checked without signal. Nothing you typed is lost. Try again when..." The typed number is kept. Retry after reconnect worked (12.6 s for resend, code and the next screen) (`J12-offline-signin-after-next-en`).
- Offline entries: the chip changes to "1 waiting - safe on phone", then "2 waiting"; the box total includes them at once (4,600 + 120 + 80 = 4,800 checked).

## Defects

Severity: S1 blocks a core task or loses data silently. S2 wrong, unreadable or unsafe result a user would hit. S3 confusing or costly. S4 polish. No S1 found.

| Id | Sev | Defect | Repro and evidence | Suspected cause (not verified) |
|---|---|---|---|---|
| D-1 | S2 | Queued entries do not send after the network returns. Chip stayed "2 waiting to send" for 12.4 min with the API reachable (`curl /health` ok, tunnel back). Foregrounding the app sent both in 5.2 s. `backoff.ts` says a 5-minute ceiling, so 12.4 min is more than the design. Nothing is lost, but "safe on phone" is the only copy until the app is opened again. A first sale made while the tunnel was still half-open did send. | Airplane on, remove tunnel, `am force-stop`, relaunch, sell 80 and 60, restore tunnel, poll every 8 s. `J11-05`, `J11-06-reconnected-still-waiting`, `J11-07-still-waiting-12min`, `J11-08-after-foreground` | The 30 s tick calls `syncLatest(true)` (`Root.tsx:129`) but the backoff is only cleared on launch/foreground (`host.tsx:1028`). Check that the tick fires again and the wait ends after a failed drain. Same family as HT-4. |
| D-2 | S2 | The enabled "Save and choose" button on the New customer sheet shows a white label on the beige fill: contrast 1.19 (measured), effectively unreadable. It works when pressed (it saved). Disabled state is dark on beige. Same in Odia. | Type a name, wait 2.5 s. Measured from the PNG: white (255,255,255) on (246,234,218). `J4-04-new-customer-typing-en`, `J4-05-new-customer-typed-wait-od` | `PartyPicker.tsx:205` PrimaryButton with `disabled={draft.name.trim()===''}`: enabled state gets the label colour but not the brand fill (inside a Modal). |
| D-3 | S2 | Large system text (font scale 2.0) clips Odia and Hindi header titles so the word changes. Odia "ବିକ୍ରି" (Sales) draws as "ବକ୍ର" (vowel signs above the line cut off); Hindi "बिक्री" loses its top matras. Also Hindi "अभी बॉक्स में" has its top clipped, and the second line of the Hindi link "बिक्री में चीज़ें जोड़ें" is cut to specks. English is fine. At 1.0 all titles are intact. | Set `font_scale 2.0`, open Sale in od and hi. `F2.0-03-sale-form-od`, `F2.0-03-sale-form-hi`, `F2.0-01-today-top-hi`; 1.0 comparison `J2-03-sale-saved-od`, `-hi` | Header line-height too tight for Indic ascenders at bold, scaled sizes. `tokens.maxFontScale` is capped, so labels grow about 1.7x, not 2.0x (see Accessibility). |
| D-4 | S2 (known) | After clearing app data and signing in again with the same number, Today is empty ("Not started", "Nothing carried over yet", shop setup repeated) although the book had been shown as "Everything on this phone has been sent" and the server holds the entries. There is no restore. Already recorded in `docs/handover/DEFECTS.md` line 135 ("no restore or pull path"); reconfirmed on device. | pm clear, sign in as 9000010002. `J12-reinstall-after-setup-en`, `J12-reinstall-today-en` | Known: client has no pull path. The "sent" copy promises more than it delivers. |
| D-5 | S3 | The app-lock offer exists now (the Galaxy A36 pass never saw it). It is a full screen with "Turn on" / "Not now" before the first Today. Not defective; kept as a note: it adds 1 tap to first run. | `J1-11-applock-en`, `J1b-08-applock-od` | |
| D-6 | S3 | Today and Day close layouts are pinned: header, sync chip and tiles take about 53% of the height (header to y 560, tiles to y 980, tab bar from y 2140 of 2400), leaving about 1,140 px for content. "Continue day close" sits below the tab bar until scrolled (its bounds start at y 2325) and needs 2 swipes. At font 2.0 it is a 32 px sliver at one scroll position. Day close header is pinned at 432 px; the "difference" screen at 610 px. Same as the Galaxy pass S3-7, not fixed. | `J1-12-today-en`, `J7-02-today-scrolled-en`, `F2.0-02-today-bottom-en`, `J8-06-short-result-en` | Pinned chrome. |
| D-7 | S3 | Sale, Collect, Expense: the fixed segment + keypad block takes the lower 45%, so the entries list gets about 400 px (3 rows; at 2.0 the third row is cut by the switch). | `J2-03-sale-saved-en`, `F2.0-03-sale-form-en` | |
| D-8 | S3 | Reports "Sales so far Rs 260.00", "Expenses so far Rs 0.00" with "Days closed 1", after a closed day with sales of Rs 1,850 and expenses of Rs 150. The period is not named and the closed day is not in the figures. May be intended ("today only"); the label does not say. | `S-reports-en` (book 1, day 2 had 120 + 80 + 60 = 260) | Label or period. Needs a product decision. |
| D-9 | S3 | Bottom sheets (customer picker, new customer, cancel entry) are not in the `uiautomator dump` tree, even with `--windows`: the dump keeps showing the screen underneath and none of the sheet's text or buttons. This is the same accessibility tree TalkBack reads, so a TalkBack user may be reading the hidden screen. Not verified with TalkBack itself. Needs a manual TalkBack pass. | `J4-02-choose-customer-en` (picture shows the sheet; dump shows the Sales screen) | React Native Modal window not exposed, or underlying view not hidden from accessibility. |
| D-10 | S3 | The green "Saved Rs X - Cash" banner from the previous entry stays when you change purpose or segment. During the supplier-advance confirm it still says "Saved Rs 300.00 - Cash" (that was the earlier customer collection), above "This is Rs 300.00 more than they owe. Record as advance?". | `J6-04-supplier-chosen-en`, `J4-01-udhar-form-en` | Stale banner state. |
| D-11 | S3 | Paying a supplier who is owed nothing always stops at "Record as advance?". A kirana paying cash on delivery hits this each time. The supplier carry-over bug of the earlier pass (customer shown as supplier) is fixed: the field now resets to "Choose the supplier". | `J6-04-supplier-chosen-en`, `J6-01-paysupplier-mode-en` | Design choice to confirm. |
| D-12 | S3 | There is no way to record an owner withdrawal from Today. It is only inside Day close (section 9, "Taken by owner"), reached after scrolling Today. A withdrawal made before the day is closed cannot be entered at the moment it happens. | `J7-02`, `J7-05-dayclose-list2-en`, `J7-06-withdrawal-form-en` | Flow decision (rule D3 itself holds). |
| D-13 | S3 | First launch shows only the word SWAFTO on teal and waits for a tap, with no hint. Observed for over 24 s with no change. By design (see J12), but a first-time user cannot tell it is waiting. | `J1-01-splash-en`, `J12-nonet-t90-en` | `A1.tsx` U-8. |
| D-14 | S3 | Count-the-cash at font scale 2.0: header title breaks inside the word ("Coun / t the / cash"); the keypad is not shown until you tap "You counted" (at 1.0 it is shown at once); only 4 of the 7 cash lines are visible above the box. | `F2.0-09-cashcheck-en`, `F2.0-09b-cashcheck-tap-counted-en` | Layout does not reflow at 2.0. |
| D-14b | S4 | The cancel flow works: struck-through row, "cancelled" word, total drops from 6,350 to 1,350, and "Enter it again correctly" is offered. On a closed day the tiles show a lock and tapping does nothing (no message on tap; the line above says "Today is closed. Post a correction instead."). Post a correction is now above the tiles. It adds only ("what was missed"). | `J9-03-cancelled-en`, `J9-06-closed-day-sale-tap-en`, `J9-07-post-correction-en` | |
| D-15 | S4 | Clock skew: with the phone one day ahead, the first three sales saved normally, then after the next server contact Today showed "This phone's date looks wrong. Your book is on Sunday 22 November, which is ahead of today" and the tiles were gone, with a toast "Could not do that" on a new udhar sale. The safeguard is good and calm. Entries made before the check keep the future day; I did not test whether the book recovers when the clock is set back (I wiped the app instead). | `J11-12-clock-skew-toast-en`, `J11-13-clock-skew-banner-en` | |
| D-16 | S4 | Hindi and Odia fit without cutting at 1.0, but: the "Saved" chip wraps "सहेजा गया" onto two lines in a narrow cell (`J2-03-sale-saved-hi`); "दिन का सारांश देखें" and "समायोजन जोड़ें" wrap to two lines inside a 168 px pill with the first line touching the border; "शुरुआती" and its amount are not aligned like Odia and English; "ଖାଲି କରନ୍ତୁ" fills its key edge to edge at 2.0. | `J10-08-today-closed-hi`, `J8-01b-dayclose-list-hi`, `F2.0-03-sale-form-od` | Copy is draft (H13); layout still has to hold. |
| D-17 | S4 | Day close header: the back arrow sits beside the subtitle, not the title (title row above it). Consent and similar screens show every switch label twice (heading and the switch's own label). | `J7-05-dayclose-list2-en`, `J1-03-consent-en` | |
| D-18 | S4 | Rows and keys put their text at the top of tall boxes (168 px rows, digits 1 to 9 hugging the key's top edge) and leave the lower half empty. "Return or exchange a sale" ends 27 px from the right edge and neither sale link looks tappable. Teal-header screens (language, shop setup) show an empty teal band at the top. | `J2-03-sale-saved-en`, `J1-02-language-en` | |
| D-20 | S4 | "Should be" is shown before the shopkeeper has counted, so the number can be copied (also in the Galaxy pass S4-4). | `J8-03-cash-check-en` | Product rule question. |

Figures checked against my own hand arithmetic (all matched): book 1 cash check 5,000 + 750 + 300 - 150 - 300 - 1,000 = 4,600 (UPI 400, udhar 700 and the cancelled 5,000 excluded, rule D2); short count 4,550 gave -50 with the "check UPI app, recount" text; exact count gave "It matches"; Day closed: net sales 1,850 (250 + 400 + 700 + 500), estimated profit 1,700 (1,850 - 150), withdrawal 1,000 shown apart "not counted against profit" (D3); next day opening was carried as 4,600; udhar 700 - 300 = 400 owed. Book 2 cash check 3,000 + 250 + 120 + 150 = 3,520 (udhar 90 excluded). Database: the cancel is a new row with `cancels_entry_id` (append-only, D1).

## Screen inventory (158 PNGs in `design/audit/screens/`)

Naming: `J<n>-<step>-<lang>.png` for journeys; `F1.0-` and `F2.0-` for system font scale 1.0 and 2.0; `S-` for screens not on a journey. Languages: en, od (Odia), hi (Hindi).

| Screen | Where | Languages captured | Font scale |
|---|---|---|---|
| Splash (A1) | J1-01, J1b-01 | en | 1.0 |
| Language choice (A2) | J1-02 | en (shows all three) | 1.0 |
| Consent notice | J1-03, J1b-03 | en, od | 1.0 |
| Phone number | J1-04, J1-05, J1b-04, J12-offline-signin-after-next | en, od | 1.0 |
| Code entry | J1-06, J1b-06 | en, od | 1.0 |
| Shop setup | J1-07 .. J1-10, J1b-07 | en, od | 1.0 |
| App lock offer | J1-11, J1b-08 | en, od | 1.0 |
| Today: empty, with entries, closed, offline chip, clock banner | J1-12, J7-01..03, J8-10, J10-05, J10-08, J11-*, F1.0-01/02, F2.0-01/02 | en, od, hi | 1.0 and 2.0 (en, od, hi) |
| Sale / UPI / Udhar form (shared screen) | J2-*, J3-*, J4-01, F1.0-03, F2.0-03 | en, od, hi | 1.0 and 2.0 (en, od, hi) |
| Customer picker, new customer, new supplier sheets | J4-02..05, J6-02, J6-03, J5-02 | en, od, hi (picker) | 1.0 |
| Collect / Pay supplier / advance confirm | J5-*, J6-01, J6-04..06 | en | 1.0 |
| Expense form | J6-07, J6-08 | en | 1.0 |
| Withdrawal form ("Money you took") | J7-06, J7-07 | en | 1.0 |
| Cancel this entry sheet and result | J9-02, J9-03, J9-04 | en | 1.0 |
| Day close list | J7-04, J7-05, J8-01, J8-02, F1.0-07, F1.0-08, F2.0-07, F2.0-08 | en, od, hi | 1.0 and 2.0 (en) |
| Cash count, difference, match | J8-03 .. J8-08, F1.0-09, F2.0-09 .. F2.0-11 | en | 1.0 and 2.0 |
| Day closed summary | J8-09 | en | 1.0 |
| Closed-day Today, Post a correction | J9-05 .. J9-07, J10-00 | en | 1.0 |
| Ledger, customer detail | S-ledger-en, S-customer-detail-en, S-customer-detail-scrolled-en, F1.0-04, F2.0-04 | en | 1.0 and 2.0 |
| Reports | S-reports-en, F1.0-05, F2.0-05 | en | 1.0 and 2.0 |
| Settings, Language and screen | J10-01 .. J10-07, F1.0-06, F2.0-06, F2.0-12, F2.0-13 | en, od, hi | 1.0 and 2.0 |
| Offline / sync states | J11-01 .. J11-09, J12-* | en | 1.0 |

Not captured: Odia and Hindi at font scale 2.0 for Day close, Cash count, Ledger, Reports and Settings (only Today and the sale form); Settings sub-pages other than Language; Privacy screen; premium dashboard; items/stock screens; Return/Exchange; rotation; kill-and-relaunch mid-entry; TalkBack itself.

## Accessibility

Target sizes (from `uiautomator` bounds, dp = px / 2.625). Every clickable I measured is at least 147 px tall = 56 dp: keypad keys 332x147, Back 147x147, tabs 353x168, segment buttons 343x147, "Nothing today" 405x147, "Undo" 320x147, rows 168 and up. Smaller bounds in some dumps (for example 864x32, 990x6) are controls cut by the pinned header or tab bar while scrolling, not their real size; they are still reachable after scrolling. The registry floor was not compared (LIBRARY.md section 5 not read for this pass).

Contrast, measured by sampling text and background colours in the screenshots (ratio, WCAG formula; ink taken as the pixel furthest from the background, so it is approximate):

| Pair | Ratio |
|---|---|
| Enabled "Save and choose" label, white on beige (D-2) | 1.19 : 1, fails |
| White on teal (header, Sale tile) | 6.35 : 1 |
| Dark brown (43,33,24) on white or cream | 14.7 to 15.8 : 1 |
| Secondary text (94,78,65) on white, cream | 7.4 to 8.0 : 1 |
| Same secondary colour on beige (disabled Save, locked tiles) | 6.7 : 1 |
| Tile text on lilac, green, peach | 12.8, 13.5, 13.1 : 1 |
| Teal link text on white ("Nothing today") | 6.35 : 1 |
| Orange money (163,65,12) on cream | 5.9 : 1 |

Everything else I sampled is above 4.5 : 1. Status is not colour alone: money has a printed sign and words, cancelled rows have a strike and the word "cancelled", the sync chip has an icon and words.

TalkBack labels (content-desc from `uiautomator`): every button, tab, segment, keypad key and text field I met has a label in the chosen language, including Odia and Hindi (for example "ପଛକୁ ଯାଆନ୍ତୁ", "पीछे", "Delete last digit", "Sale, Cash sales", "Cash sales - 09:11, Cancel this entry"). The sync chip is a labelled non-button ("Saved. Everything on this phone has been sent."). The "Open" / "Ready" / "Closed" chip beside the title is text only. Gaps: D-9 (sheet content not in the tree), D-17 (duplicate switch labels), icons are unlabeled (decorative, not clickable).

Text scaling: at system scale 2.0 labels measured 1.71x to 1.72x wider ("Opening" 154 to 263 px, "Sales today" 215 to 369 px), so the app caps text below 200 percent. English holds together except D-14 and D-7; Odia and Hindi lose glyph parts (D-3).

Clipped Odia and Hindi text: none at 1.0 on the screens captured. At 2.0: D-3 (titles, "अभी बॉक्स में", the second line of the Hindi sale link).

## Suspected fixes to hand over

D-1 sync tick and backoff reset; D-2 PrimaryButton enabled style in the Modal sheet; D-3 header line-height for Devanagari and Odia at scaled sizes (check `check:layout` covers 2.0 in od and hi); D-4 restore path (human decision, DEFECTS.md); D-6 and D-7 let the pinned chrome collapse; D-9 manual TalkBack pass on the three sheets; D-14 reflow the count screen at 2.0.

## Approvals needed

None for what was done: a local dev API was approved for this run. Not done and would need Saket: any test against the real phone or a hosted API. Open question for product: D-8 (Reports period), D-11 (advance prompt), D-12 (withdrawal entry point), D-15 (recovery after a clock reset).

## How to stop what is running

- Emulator: `adb -s emulator-5554 emu kill`
- Dev API: stop the `node tools/dev-server.mjs` process (Task Manager or `taskkill /F /IM node.exe` stops every node process, so prefer the PID from `netstat -ano | findstr 8787`).
- Postgres: `docker rm -f swafto-pg-test`
- Tunnel: `adb -s emulator-5554 reverse --remove tcp:8787`
- The log `design/audit/.devserver.log` is the dev server's console output (it contains the dev sign-in codes for the two synthetic numbers); delete it after stopping the server.
