# Red team: the interim sign-in (invite codes, demo login, store guard, CLI)

Engagement: authorised, local code only, synthetic numbers. Nothing was sent over a network and `api.rohinova.com` was not touched.
Tested: uncommitted working tree on branch `productionize`, 2026-11-20.
Tests: `apps/api/test/redteam-invite.spec.ts`, 46 tests. Each asserts the secure behaviour, so a red test is a finding.
Run: `npx vitest run apps/api/test/redteam-invite.spec.ts` (DATABASE_URL not needed; everything is in memory).
Result now: **39 pass, 7 fail**. The 7 failures are the findings RTI-1 to RTI-6 below (RTI-1 has three tests).

**Verdict: FAIL.** No S1 or S2. The design holds against brute force, enumeration and injection; the faults are in the seams around it.

| Sev | Count | IDs |
|---|---|---|
| S1 | 0 | |
| S2 | 0 | |
| S3 | 5 | RTI-1/2, RTI-3, RTI-5, RTI-6, RTI-7 (RTI-1/2 is one root cause) |
| S4 | 1 | RTI-4 (plus the observations at the end) |

Counts are by finding: RTI-1/2 (one), RTI-3, RTI-5, RTI-6, RTI-7 are S3; RTI-4 is S4.

---

## S3

### RTI-1 / RTI-2 - `clear()` is not tied to the row that was compared: a re-issue is half undone by an old guess
- **Where:** `apps/api/src/auth/otp-flow.ts:227` (5th wrong guess) and `:232` (success), `otp-store.ts:108`, `otp-store-pg.ts:85-88`.
- **What:** `verifyOtp` takes a ticket (`takeAttempt`), compares, then calls `clear(key)`, which deletes WHATEVER row is under that key now, not the row it compared. An operator's `invite issue` is an unconditional upsert, so it can land between the ticket and the clear.
- **Impact (two facets, one cause):**
  1. RTI-1: an old, intercepted or revoked code that was in flight when the operator re-issued still signs in (`clear` returns true because it deleted the NEW row), and the freshly issued code is destroyed. The design promise "any older code is dead the moment this commits" is false for a request already past the ticket.
  2. RTI-2: any stranger who knows the number can burn the NEW invite by timing the 5th wrong guess against the old row across the re-issue.
  Needs a millisecond window and a victim number, so likelihood is low; but the operator's re-issue is exactly the moment someone is watching the number (an intercepted code is the usual reason to re-issue).
- **Repro:** tests `RTI-1: the OLD code ...`, `RTI-1: ...and the freshly issued invite ...`, `RTI-2: the 5th wrong guess ...`. A gated store freezes one `verify` after its ticket, the test re-issues, then releases it.
- **Fix:** make the clear conditional on the hash that was compared: `clear(key, hash)` = `DELETE FROM otp_pending WHERE phone = $1 AND code_hash = $2 RETURNING phone` (and the same in the memory store). Both call sites pass `ticket.hash`. A re-issued row has a different hash, so the old request gets `false` (401) and the new row survives.
- **CWE:** 367 (TOCTOU), 613.

### RTI-3 - `--ticket` is free text and goes into an append-only audit that cannot be erased for 12 months
- **Where:** `apps/api/src/admin/invite-args.ts:24` (`TICKET_SHAPE`), `invite-store.ts:56` (`AUDIT_INSERT`), migration 0005 trigger `invite_audit_append_only`.
- **What:** `^[A-Za-z0-9._-]{1,40}$` accepts `9876500001` or `48210937`. An operator who types the shopkeeper's number (or pastes the code) as the ticket writes a full number or a live code into a row the trigger refuses to update or delete for 12 months. It also travels in the SSM command and the CloudTrail event.
- **Impact:** the audit was designed to hold no number and no code; one slip breaks that, and a DPDP erasure request cannot be honoured for that row. A code in the ticket is also a live credential in a long-lived table.
- **Repro:** test `RTI-3: a --ticket that is a phone number or an eight-digit invite code is refused`.
- **Fix:** reject a ticket containing a run of 6 or more digits (`/\d{6,}/`), error naming the flag only: `--ticket must be a reference, not a number`. Cheap; the existing pattern stays otherwise.
- **CWE:** 532, 359.

### RTI-5 - the `invite_burned` alert in the runbook cannot fire
- **Where:** `docs/runbooks/invite.md:53` says "A burst of burns raises the `invite_burned` pattern to watch in the logs"; `docs/auth/INVITE-CODES.md` T6 says the same. `grep invite_burned apps/api/src` finds nothing. `otp-flow.ts:227` clears the 5th-wrong row silently.
- **Impact:** the only detection for T6 (someone burning invites) and for guessing against live invites does not exist, while the docs say it does. An attacker spraying known numbers is invisible.
- **Repro:** test `RTI-5: burning an invite ... raises the invite_burned event`.
- **Fix:** have `verifyOtp` return `burned: true` plus the row's `kind` when it clears at the 5th attempt and the kind is not `sms`; the route logs `req.log.warn({ event: 'invite_burned', kind }, ...)` (no number). Add the alert rule next to `invite_refused_kind`.
- **CWE:** 778.

### RTI-6 - `NODE_ENV="production "` (a pasted space or CR) boots with every production guard off
- **Where:** `apps/api/src/config.ts:304-309` and `:352`. `nodeEnv` is trimmed for the near-miss check, but `production` is `env.NODE_ENV === 'production'` on the untrimmed value, so the near-miss check passes (trimmed equals `production`) and `production` is false.
- **Impact (proved with `loadConfig`):** `NODE_ENV='production '`, `TRUST_PROXY=false`, `LOG_LEVEL=silent`, no `SYSTEM_DATABASE_URL`, no `AUTH_MODE` boots cleanly with `production:false`, `authMode:'sms'`, `systemDatabaseUrl:null`, `trustProxy:false`, `logLevel:'silent'`. That disables the required-AUTH_MODE guard, the role split, the TRUST_PROXY guard and the error-event guard, and (with `trustProxy` off) every caller looks like loopback, so the per-IP verify and send caps are skipped. A trailing CR or space in an SSM parameter or env file is an ordinary deploy slip. The RT-W4-4 comment says exactly this near-miss class is meant to be refused.
- **Repro:** test `RTI-6: a NODE_ENV of "production" plus stray whitespace`.
- **Fix:** compute `production` from the trimmed value and refuse any `NODE_ENV` that differs from its trim: `if (env.NODE_ENV !== undefined && env.NODE_ENV !== nodeEnv) throw new Error('NODE_ENV has leading or trailing whitespace')`; `const production = nodeEnv === 'production'`. Apply the same trimming rule to `AUTH_MODE` (it is already exact-match, which is correct).
- **CWE:** 1188, 16.

### RTI-7 - the "new phone signed in" notice (decision D2 mitigation) is not built
- **Where:** `docs/auth/INVITE-CODES.md` D2 says the previously signed-in device "gets a 'new phone signed in to your shop' notice when a recovery code is used (D6 brought forward to this build)". `grep` of `apps/api/src` and `apps/mobile/src` finds no such notice, event or screen. `routes.ts:213-217` logs only `invite_consumed`.
- **Impact:** the founder accepted WhatsApp delivery of recovery codes on the strength of two mitigations: a 24 h life (built, tested at the boundary) and this notice (absent). A forwarded recovery code signs a stranger into an existing shop, and the owner is told nothing.
- **Repro:** no test; it is an absence (grep above). Verify by reading the verify route.
- **Fix:** minimum: log a distinct `warn` event `recovery_signin` (shop id, no number) so it can be alerted on now, and surface the new device in the owner's Settings list with a "signed in just now" marker (the list route already exists, `/v1/devices`). Then the push or in-app notice. Update D2's text to say it is not built until it is.
- **CWE:** 778, 307.

---

## S4

### RTI-4 - the deletion pause covers the request only, not the confirm
- **Where:** `apps/api/src/dpdp/routes.ts:414` pauses the request; `:468` (`/v1/deletion/confirm`) has no `authMode` check.
- **What:** in `AUTH_MODE=invite`, a deletion code minted in the last 10 minutes of the previous `sms` window still confirms and schedules the erase. Nothing else mints a `delete:` row in invite mode, and invite rows live under a different key, so this is only the flip window.
- **Impact:** low; a paused feature that can still complete. Defence in depth.
- **Repro:** test `RTI-4: invite mode refuses deletion CONFIRM as well as the request`.
- **Fix:** at the top of the confirm handler: `if (deps.authMode === 'invite') return reply.code(401).send({ error: 'code_invalid' });` (the same bare 401 as any wrong code).
- **CWE:** 840.

---

## Held (tests pass, no finding)

- **Brute force under the real limiter.** 100 verifies per address then 429 with a numeric `Retry-After`, a correct code from a stopped address is refused, a forged `X-Forwarded-For` does not rotate the address (trustProxy off, and `127.0.0.1` for a non-loopback peer). 2,000 concurrent wrong guesses take exactly 5 tickets; 25 concurrent correct submissions sign in exactly once.
- **Oracle.** Request replies (none / account / live invite / demo, both modes) and verify replies (none / live / burned / expired / account / demo / demo-locked) are identical in status, body and headers. Not measured: network timing (the design records a small unmatched-vs-matched UPDATE gap; not measurable in-process).
- **Overwrite and wipe.** 40 sms-mode requests across addresses and 40 minutes leave a live invite verifying; a web-deletion request does not touch the sign-in key; invite-mode requests touch nothing.
- **Wrong purpose.** `invite_new` on an existing account and `invite_recovery` on none give a bare 401, create no account, register no device and do not cancel a pending deletion. Lifetimes are exclusive at exactly 24 h and 7 d.
- **Demo login.** Six spellings of the number (`+91 99999 00001`, `9999900001`, `09999900001`, `919999900001`, `+91-99999-00001`, `0091 ...`) reach the same shop and share one lockout bucket; rotating addresses and forging `X-Forwarded-For` does not reset it; Arabic-Indic and full-width digits, newline, NUL, zero-width space, tab, NBSP are refused as shapes and spend no ticket; an invite planted for the demo number opens nothing; the demo code opens no other number; no route exists to change a number or reset a PIN, and the number-change and PIN-reset templates are refused for it.
- **Boot.** Every near-miss `AUTH_MODE` (whitespace-wrapped, case, prototype names) refuses without echoing the value; unset refuses in production, with NODE_ENV unset and blank; half-set, out-of-range and malformed demo settings refuse without echoing the value; invite mode with `STAGING_TEST_PHONES` refuses; the invite SMS port throws and never builds the stub.
- **CLI.** The parser refuses shell metacharacters, newline, NUL, unicode digits, over-length values, flag smuggling, doubled flags, stray positionals, prototype verb names; the wrapper refuses them with exit 2 and empty stdout, and quotes what it forwards; `--dry-run` hidden as a value cannot change the outcome; the code appears once on stdout and in no query parameter, audit row or stderr; the audit row has neither the code nor the full number; a failed audit write rolls back and prints no code; `issue`, `revoke`, `list` refuse outside invite mode and touch nothing.
- **Sessions.** Refresh rotates; reuse is refused; a revoked device's access token dies at once; refresh and access tokens are not interchangeable; a smuggled `shopId` field is a 400; a sign-in cancels only its own shop's deletion.
- **Logs.** A success, wrong code, wrong purpose, schema failure and invite-mode request leave no code, token or full number in the log.

## Observations (not ranked, no test)

1. **Demo lockout is a stranger-triggerable denial of service.** Five wrong guesses from any address lock the demo login for an hour (`otp-flow.ts:211-213`, `limits.ts:239`), and anyone can repeat it hourly, which can fail a Play review. Design as written, not a bypass. Mitigation if it matters: count only wrong guesses, keep a higher ceiling, or issue the reviewer a one-off second code.
2. **Any stranger who knows an invited number can burn the invite** (5 wrong guesses). Documented as T6. RTI-5 is what makes it noticeable.
3. **SSM: the code is plaintext in the command output (T7), and the full number and ticket sit in the `SendCommand` parameters.** The design says "to verify" about CloudTrail. UNVERIFIED here (needs the founder's AWS account, which is out of this engagement's local scope): check a `SendCommand` event for `AWS-RunShellScript` in CloudTrail and the SSM command history, and whether the `commands` parameter is stored. If it is, the wrapper's masking claim ("no number, no ticket") covers only `--comment`.
4. **Per-IP verify cap is skipped for loopback** (`otp-flow.ts:196`), which is correct only while Caddy and `TRUST_PROXY=127.0.0.1` are right; RTI-6 shows one way they silently stop being right.
5. **Doc drift, harmless:** the gate table says invite mode with `ALLOW_STUB_SMS=1` in production is refused; as built it boots (the port throws, so no effect). An existing test asserts the as-built behaviour.

## Retest status

Nothing fixed yet (source untouched by this engagement). After the fixes, rerun the spec: all 46 should pass. Fixes belong with the CTO security division; RTI-1/2 and RTI-6 first.

---

# Retest, 2026-11-20 (committed HEAD `5842c26`, local code and local Postgres only)

Tests: `apps/api/test/redteam-invite-retest.spec.ts` (42 tests, 7 of them against real Postgres in schema `rtiretest`). Source untouched.
Run: `redteam-invite.spec.ts` + `redteam-invite-retest.spec.ts` + `abuse-invite.spec.ts` = **311 pass, 0 fail, 0 skipped**.

**Verdict: PASS for RTI-1..RTI-6. Every fix was read, then attacked, and held. No new S1 to S3.** RTI-7 (not in this round) is still open.

| ID | Status | Evidence |
|---|---|---|
| RTI-1/2 | **CLOSED** | `clear(key, hash)` is one `DELETE ... WHERE phone=$1 AND code_hash=$2` in pg and a hash check in memory. Pg tests: re-issue after the ticket, re-issue between the `get` and the DELETE, 5th wrong guess across a re-issue (new invite survives, no `invite_burned`), revoke after the ticket, 90 concurrent verifies straddling a re-issue (at most one sign-in on the new row), SQL-metacharacter hash is a bound parameter. |
| RTI-3 | **CLOSED** | `^[A-Z]{1,5}-[0-9]{1,5}$`: JS `$` does not match before a trailing `\n`; `[0-9]` is ASCII only. 50-odd near-misses refused on issue and revoke (newline, CR, U+2028/9, NBSP, ZWSP, NUL, lowercase, Cyrillic T, Arabic-Indic, full-width, Devanagari, Odia digits, shell metacharacters, doubled or flag-shaped `--ticket`). Longest digit run accepted is 5, so a phone or an eight-digit invite code cannot fit. Errors are fixed text, never the value. |
| RTI-4 | **CLOSED** | The invite-mode 401 comes before any ticket: a live right code, 4 phone spellings, wrong, malformed and unknown-number requests give a byte-identical reply; the row is not counted or consumed; 100 confirms from one address spend no per-IP budget. Header, query and extra-field tricks do not move it. |
| RTI-5 | **CLOSED** | One `warn` per burn (20 concurrent wrong guesses give exactly 1), fields `event, kind, phoneMasked` only. The code, its hash, every guess and the full number are absent from the whole log. No event for sms-kind, demo, no-code or `delete:` rows, a 429-refused guess, or a stale-hash clear. |
| RTI-6 | **CLOSED** | `NODE_ENV` is now matched exactly against `production|development|test` or blank. 30-plus variants all refuse (trailing and leading space, CR, CRLF, tab, VT, FF, NBSP, ZWSP, U+2028, BOM, case, Cyrillic or dotless i, full-width, prototype names). The refusal text is fixed and does not echo the value. Blank or unset is held to the production rule for `AUTH_MODE`. `AUTH_MODE` variants (including blank-but-set) refuse in production and dev. `LOG_LEVEL=silent`, missing `SYSTEM_DATABASE_URL` and `TRUST_PROXY=false` still refuse in production. |

## Attacks on the new surface (all held)

- **`invalid_input` before the ticket.** 25 malformed spellings (Arabic-Indic, Extended Arabic-Indic, full-width, Devanagari, Odia, superscripts, circled digits, newline, CR, NBSP, ZWSP, NUL, combining mark, `0x`, `1e5`, minus) all return 400 and spend no attempt; the invite still signs in afterwards. 400 requests cost no per-IP budget, so they cannot starve a later sign-in. The 400 is identical for a live invite, an account, the demo number and an unknown number. It does not spend the demo lockout. Well-formed digit strings of any allowed length (4 to 10) are the same 401 for account and no-account. It is not a free guess (no comparison happens) and not an oracle (it depends on the input alone). A unicode-digit rendering of the CORRECT code is refused. Non-string, array, object, null and oversize codes are 400, not 500, and the body names no property or pattern.
- **Digits-only pre-check.** `/^[0-9]+$/` has no `m` flag and `[0-9]` is ASCII, so there is no newline or unicode-digit bypass.
- **`invite_burned`.** See RTI-5. The log carries `+91 XXXXXX0001` (last 4 digits), the same mask as `demo_login`.

## New findings

No S1, S2 or S3. Two S4 observations, no action required before beta:

- **S4-1 `--ticket` can still carry five letters** (`RAJU-1` is accepted). The pattern bounds the shape, not the meaning. Mitigation if wanted: document that the ticket is an opaque tracker id, never a name.
- **S4-2 `clearIfSame`'s `get` is not atomic and the safety rests on the store honouring `onlyHash`.** Both real stores do (proved on pg). A future third store that ignores the second argument would silently regress RTI-1. Suggest making `onlyHash` required in the `OtpStore.clear` type (internal callers only) so the compiler enforces the contract.

## Still open from the first round

- **RTI-7** (the "new phone signed in" notice that D2 promises): not built; no `recovery_signin` event or screen, and `INVITE-CODES.md` D2 still says it is. Either build the minimum `warn` event or reword D2.
- Observations 1 to 5 above are unchanged (demo lockout is stranger-triggerable; a stranger can burn an invite with 5 wrong 4-to-10-digit guesses, which is T6 and is now visible through `invite_burned`; SSM and CloudTrail UNVERIFIED, out of local scope).
