# SWAFTO real-device test report, pass 2, 2026-11-29

Tester: real-tester, pass 2 (subagent). It reported defects and changed no code. The harness would not let the subagent write files, so the CTO saved this report from its returned text, unchanged in substance. The evidence (a PNG and the UI XML for each step, 244 files) is in `c2/`.

Rig:
- Device: emulator-5554, debug APK com.swafto, with JS served from Metro on 8081.
- Server: dev API on 8787. Postgres `swafto_device` was read as the oracle.
- Data: synthetic only (Test Store, +91 90000 00123).

Severity scale:
- S1: data loss, wrong money or a crash.
- S2: a broken core flow.
- S3: significant usability problem, or misleading.
- S4: cosmetic.

Device state changes, all restored:
- The clock was moved past midnight for A1. auto_time was set back to 1 and the clock re-synced.
- Airplane mode was turned off.
- font_scale was set back to 1.0.
- `adb reverse` for tcp:8787 and tcp:8081 was re-added.
- The language was set back to English.
- App data was **not** reset. The account was **not** deleted.

**Summary: S1 = 0, S2 = 2, S3 = 3, S4 = 2.**

## Defects

| Id | Sev | Screen | Repro | Expected | Actual | Evidence |
|---|---|---|---|---|---|---|
| HT2-01 | S2 | Today after logout and sign-in | 1. Settings > Log out > confirm. 2. Enter wrong number 9000000199 and get the wrong-shop refusal. 3. Clear, enter 9000000123, enter the new SMS code. | Today shows the day's figures, as Ledger, T14 and Reports do. | Empty skeleton cards and an empty ring for more than 2 minutes, across tab switches. Ledger, T14 and Reports were correct. Only a force-stop and relaunch recovered it. Seen 1 time in 3: a second attempt (no wrong-number step) and a third attempt (same steps) both rendered normally. | si3, si4, si6, si8, si11 (blank); si9, si10 (other screens fine); si12 (after relaunch); si13, si14 (normal) |
| HT2-02 | S2 (candidate) | Today, entry list | A single tap on an entry row. | A confirmation, or an undo, before an entry is cancelled. | Cancelled at once, with no confirmation and no undo; the tester's ₹25 correction was cancelled this way. D1 holds (the cancellation is a new entry). Seen 1 time in 1, not re-tried. | s2pre, s2 |
| HT2-03 | S3 | Reports | This week or This month, then the "This month so far" card. | One profit figure for the same days. | The period card shows +₹1,670 (= 3,357 − 1,000 − 503 − 100 − 84). "This month so far" shows +₹1,754, which equals the same sum without the −₹84 short (the tester's inference). T14 shows ₹1,784. | rp3, rp4, or4, or5 |
| HT2-04 | S3 | Closed Nov 29 (Yesterday) | Today > Yesterday. | Expected in box = 5,000 + 650 − 750 = 4,900, as T14's Book ₹4,900. | Shows ₹4,800, which is the counted figure. | l2, t14a, l3 |
| HT2-05 | S3 | Nov 30 entry list | Post a correction for closed Nov 29; it is held to Nov 30. | A marker showing it belongs to Nov 29. | Shown as plain "Cash sales · 10:00", indistinguishable from Nov 30's own sales. | d30a–d30e |
| HT2-06 | S4 | Web `/delete-account/` | GET with a trailing slash. | The same page as `/delete-account`. | 401 JSON. Without the slash it returns 200. | curl in the tester's session |
| HT2-07 | S4 | Today in Hindi | Hindi > Today. | The label is fully visible. | "शुरुआती नकद" is clipped. Odia is fine at the same place. | hi2, hi2b |

Observations, not counted:
- The wrong-shop banner overlaps the header title (ws1).
- "Keep my book" on delete step 2 returns to step 1, not to Settings (da3, da4).
- The App lock row opened on the 3rd tap. Seen once.
- The dev LogBox toast covered the logout dialog's "Log out" button and the keypad's "0" key. This is why offline entries were saved as ₹7 and ₹3 instead of ₹70 and ₹30; that was the tester's input, not an app defect. LogBox exists only in debug builds.

## Scope A: areas not tested in pass 1

| Item | Result | What was seen |
|---|---|---|
| A1 Business day past midnight | PASS | Day starts at 04:00. A 00:31 sale landed on 2026-11-30. Nov 30 opened on the counted ₹4,800 without a restart. |
| A2 Offline, kill, relaunch, sync | PASS | "2 waiting" shown offline. The unsaved ₹450 draft survived the kill and stayed unsaved. "2 waiting" cleared on reconnect. The DB has exactly one 700-paise row and one 300-paise row, and no 45000 row. (off1–off11) |
| A3 App lock | PARTIAL | With CredentialType NONE, the app refuses to enable the lock and says why (al1–al5). Lock and unlock themselves: NOT TESTED. |
| A4 Consent withdrawal | PASS | One tap each way; each change appended a row in `consents`. (cs1–cs3) |
| A5 Web delete | PASS with S4 | 200 at `/delete-account`; see HT2-06. |
| A5 In-app delete | PASS up to the final step | Honest wording, including the 30-day cancel and "You are still owed money that this book is the only record of. ₹800.00", which matches Today's udhar. Back and Keep my book left the DB intact (1 user, 1 shop, 26 entries). "Delete everything" was not pressed. (da1–da4) |
| A6 Wrong-shop guard | PASS | Honest logout confirm. After logout, Back goes to the splash and then exits; no signed-in data was reachable. 9000000199 got "The book on this phone belongs to a different number, so you were not signed in…". DB unchanged. Re-sign-in restored 26 entries. (lo0–lo6, ws1, si*) |
| A7 Hindi and Odia layout | PASS with S4 | Hindi renders except HT2-07. Odia (language, Today, T14, Reports, Settings) has no clipping (or1–or8). Wording not judged (H13). |

## Scope B: regression of pass-1 fixes

| Pass-1 Id | Result | Evidence |
|---|---|---|
| HT-01 | PASS: Back returns to Today | w1back, w2back |
| HT-02 | PASS: close is findable | cl1, cl2 |
| HT-03 | PASS: no recount promise | cc1, cc2, rs1 |
| HT-04 | PASS: only suppliers listed | p-series |
| HT-05 / HT-09 | PASS: T14 shows counted ₹5,100, Book ₹5,184, −₹84, and no "Matched" | t14b |
| HT-06 | PASS: at font 2.0 the "Adds to … ₹1,000.00" card is fully readable | f2a |
| HT-07 | PASS: no −₹0.00 | cl-series |
| HT-10 | PASS: the pill draws cleanly | rp3 |
| HT-08 (in passing) | PASS: withdrawal shown separately | t14b |

## Scope C: one full shop day (Nov 30)

Today:
- Opening ₹4,800.00, cash in +₹1,107.00, cash out −₹723.00.
- Expected in box ₹5,184.00. By hand: 4,800 + 1,107 − 723 = 5,184. Matches.
- Sales ₹1,907.00. Udhar ₹800.00. UPI and udhar did not move the box (D2).
- Withdrawal ₹400.00, outside profit (D3).

Close:
- Counted ₹5,100, difference −₹84, left unexplained.
- T14: profit ₹1,784; Book ₹5,184; Money out −₹323 (123 + 200); withdrawal −₹400 shown separately.
- Confirmed again after re-sign-in (si14).

## NOT TESTED

- App lock, actual lock and unlock: the emulator has no device credential, and adding one risked stranding the rig.
- Completed in-app deletion, and Back after it: it would have destroyed the shared test book.
- Logcat sensitive-data sweep: out of scope for this pass.
- Re-trying HT2-02: not repeated, to avoid more cancellations.

## Verdict (tester)

Yes, with fixes needed first. The core daily flow works end to end and every cash figure checked by hand matched. Before a shopkeeper relies on it: HT2-02 (one tap cancels an entry) and HT2-01 (Today blank after re-sign-in, 1 in 3) should be fixed, and HT2-03 / HT2-04 (two profit figures; yesterday's expected-in-box showing the counted figure) undermine trust in the numbers even though the cash itself is right.
