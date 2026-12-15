# SWAFTO real-device test report, 2026-11-29

Tester: real-tester (never fixed code). Rig: emulator-5554 (AVD swafto_test), debug APK com.swafto, dev API on 8787 (DB swafto_device), Metro on 8081. Evidence: `design/test-run/2026-11-29/c1/` (PNG + UI XML per step). Synthetic data only (Test Store, Test Customer 1, Test Supplier 1).
Severity: S1 data loss / wrong money / crash; S2 broken core flow; S3 significant usability or misleading; S4 cosmetic.

Summary: S1 = 0, S2 = 0, S3 = 6, S4 = 6. A clean first launch shows A1 (language splash): YES (a1-clean2).

## Defects

| Id | Sev | Screen | Defect | Evidence |
|---|---|---|---|---|
| HT-01 | S3 | Money you took (from a Today tile) | Back from the form returns to the Day-close list, not to Today. Repro: Today > "Money you took" tile > Back. Expected: Today (where he came from). | w-series, cn3 |
| HT-02 | S3 | Today (open day) | "Continue day close" is at the very bottom of Today and the "Ready" chip is not tappable. A shopkeeper looking for how to close does not find it. | today*, cl1 |
| HT-03 | S3 | T12 (cash difference) | Copy says to count again, but no recount path exists (deliberate per WP-S3 tests, so the wording is wrong rather than the code). | cc2, rs1 |
| HT-04 | S3 | Pay supplier | Supplier-payment picker lists customer entries as well as supplier ones. Repro: Pay supplier after a customer entry exists. Expected: suppliers only. | q2.png |
| HT-05 | S3 | Past days / Day detail | Day is labelled "Matched" although closing needed a typed Rs 100 adjustment (counted 4,800 vs expected 4,900). Misleading against the Cash Confidence intent. | dd1, rp-series |
| HT-06 | S3 | Post a correction at font scale 2.0 | The explanation text plus the pinned keypad leave only a one-line sliver of the "Adds to" card; the preview cannot be read without scrolling past the keypad. Fine at 1.0. | f6.png |
| HT-07 | S4 | Day close | "Purchases paid in cash" shows "-Rs 0.00" (negative zero). | cl-series |
| HT-08 | S4 | The difference / Reports | "Money out =" breakdown omits the Rs 200 withdrawal; the total is right (750), so parts do not sum visibly. | rs6, rp-series |
| HT-09 | S4 | T14 summary | Summary shows no counted figure, difference or adjustment. | cl1 |
| HT-10 | S4 | Reports | Period-selector pill overlaps its own border. | rp1.png |
| HT-11 | S4 | Today / forms | Inconsistent padding on some cards; teal backdrop behind some sheets. | p3.png, u2.png, u3.png |
| HT-12 | S4 | Sign-in after Log out | Phone number stays pre-filled after logout (convenient, but a shared phone shows the previous number). Observation, low. | lo2 |

Observations (not counted): the correction flow only adds ("Amount missed"); no way to reduce an overstated entry. One Rs 5,050 Shop stock entry seen once could not be reproduced (probably my input); cancelling it worked.

## Passed (observed)

- Clean first launch shows A1; language, consent, business-day row, Book found, Get help reached.
- Hand predictions matched the screen at every step: box Rs 5,100 then Rs 4,900 after the Rs 200 withdrawal; cash out Rs 750; profit -Rs 30 (1450 - 1000 - 380 - 100); Ledger Rs 500 owed to us and Rs 600 owed to suppliers. D2 (UPI does not move the drawer) and D3 (withdrawal outside profit) hold.
- Day close: single close under double/triple tap; closed day frozen (D7); counted 4,800 shown on closed Today.
- Correction: Add shows a preview only; Back does not post; "Post this correction" posts once under hammering; posts offline ("Saved. It is waiting...") with the server unreachable (adb reverse removed), still listed after restore.
- Settings found on Today (scroll down): Your shop, Language and screen, Your items, Entries for your accountant, App lock (sheet explains it, not turned on), Your data (download, delete account), Signed-in phones, Log out.
- Log out: confirm sheet says nothing is lost. After it, Back x4 shows only the phone screen, language splash, then leaves the app; no signed-in figure or name visible; relaunch shows phone entry. Signing back in with the same number (OTP from dev.log) restored the full book (10 of 10, counted 4,800, Udhar 500/600).
- Process death: typed Rs 77 in the correction form, Home, `am kill` (pid changed 18600 to 18801), relaunch: same form with Rs 77 restored; nothing saved twice.
- Font scale 2.0 on Today: nothing clipped, tabs reachable (f4.png).
- Rotation: screen stays portrait (size unchanged 1080x2400); no breakage.

## Not tested, and why

- Past-day navigation (Earlier day disabled, only one day exists) and the day boundary: no date change possible on this rig.
- App lock turn-on, delete account, consent withdrawal, Signed-in phones, different-number wrong-shop guard, About/Privacy/Terms links: not reached in time; NOT RUN.
- Airplane mode and dark mode: not run. Offline checked only for correction post (above) via adb reverse removal.
- Odia/Hindi layout: only the A1 splash seen; other screens NOT RUN. Copy is DRAFT (H13), not judged.
- Font scale 2.0 on entry forms other than the correction form: NOT RUN.
- Logcat sensitive-data check: NOT RUN.
- Note: font-scale change reloads the JS bundle in this debug build (blank "Loading from 10.0.2.2:8081"); likely a dev-build behaviour, not judged.

## Device state

Restored: font_scale 1.0, accelerometer_rotation 1 / user_rotation 0, adb reverse tcp:8787 back. Changed and left: Gboard stylus_handwriting_enabled = 0. No source files, git state or secrets touched.
