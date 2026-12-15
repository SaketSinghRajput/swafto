# Red team RETEST - Wave 2 (`d1c2ffd`, pre-fix `37c9676`)

**Verdict: Wave 2 is BLOCKED.** Two new S2 findings (RT2-1, RT2-2) and one original S2 that is only partly fixed (RT-3) FAIL. RT-5 (S2) is unchanged but was scoped to Wave 3 (REPORT.md C-12). RT-1, RT-2, RT-4 and RT-6 PASS.

Method: in-process only, the real `buildApp()` over the in-memory repo, the REAL `RateLimiter` over `memorySql`, stub SMS, localhost, no real SMS, no remote host. **No Postgres was available, so every Postgres-specific claim is static and labelled UNVERIFIABLE-NO-PG.** Node v24.22.3.
PoCs: `C:\Users\user\AppData\Local\Temp\claude\5ffa23da51200cce\77fbafc9-5e28-4b05-919b-e234edfe3cfb\scratchpad\audit\red-team-retest\` (`$RR`). Repo files changed: this file only.

## 1. Original PoCs, before and after

| RT | Sev | Before (`37c9676`) | After (`d1c2ffd`) | PoC change (exactly) | Verdict |
|---|---|---|---|---|---|
| RT-1 | S2 | 2 x 9007199254740991 accepted; summary/close/alerts/reports 500 | 1e9 accepted, 1e9+1 and 9007199254740991 -> 400 `amount must be <= 1000000000`; summary/close/alerts/reports 200 | none (p4 4a as-is). N7 added every money field, below | **PASS** (residual: section 3) |
| RT-2 | S2 | `9876500001`, `+91 98765 00001`, `09876500001` -> 202 but SMS 0 | all three -> SMS 1 each; non-mobile shapes -> 400 | p8: advance the injected clock 61 s per attempt (new resend cooldown). Without it the 2nd-4th request is a cooldown no-op and the 4th hits the per-number 3 / 15 min cap (429) - not a defect | **PASS** |
| RT-3 | S2 | attacker 6 wrong guesses -> victim's correct code 429; 4 sends lock victim 1 h; 2nd request kills 1st code | single-source guesses no longer block owner (N1a: owner 200); 2nd request inside 60 s is a no-op; **still**: 3 sources x 5 wrong guesses destroys the code (N1b, owner 401); 3 requests paced 61 s apart burn the 3 / 15 min budget and owner gets 429 (N1c) | p3 3d unchanged and still shows 429 because attacker and victim share loopback `remoteAddress` (the per-(number,source) key); N1 reruns it with distinct sources | **FAIL (partial)** |
| RT-4 | S2 | 3000 numbers, one IP -> 3000 SMS | one non-loopback source: 60 accepted then 429, XFF rotation changes nothing (n7); anything: 500/h global then 429 (p3 3c now 500) | p3 3c unchanged (loopback, so only the global breaker bites); n7 added for the per-IP cap | **PASS** (see RT2-2 for the breaker as a weapon) |
| RT-5 | S2 | summary 109-126 ms at 40k entries | 13 ms at 40k, 35 ms at 100k (same shape), still linear, no per-shop quota | p6 5b: the old dates (from 2025-01-01) are now outside the 366-day window and are silently rejected, which makes the old PoC measure nothing; moved to 2025-11-25. `p6b_fold.mjs` also counts accepted rows (100,000 of 100,000) | **FAIL (open, Wave 3)** |
| RT-6 | S2 | alerts `asOf` 2026-09-19, credit 0; party export 0 rows | `asOf` 2026-09-20, credit 4200; party export 1 row; me/export 1 | p5: the future-dated entry moved from 09-21 to 09-20 (window is +1 day, 09-21 is now refused, correctly) | **PASS** |
| RT-7 | S3 | sync close with unexplained gap -> 200 | unchanged: 200, counted 777777 vs expected 100 | none | FAIL (S3, not in Wave 2) |
| RT-8 | S3 | Postgres replay compared amount+section only (static) | `postgres.ts:265` `sameEntry` compares all fields; memory replay: amount, label, createdAt, section changes -> `entries_append_only`/`section` | p4 4b: moved to its own open day, because 4a closes 2026-09-19 and every 4b/4e row came back `entries_closed_day` (contaminated, not a defect) | UNVERIFIABLE-NO-PG (static fix present) |
| RT-9 | S3 | `prune()` had no caller | `jobs/purge-due.ts:70` calls it; junk phone on deletion now 400 before budget | n/a | UNVERIFIABLE-NO-PG (static) |
| RT-10 | S3 | refresh reuse 200 x3, logout 404 | unchanged | none | FAIL (S3, not in Wave 2) |
| RT-11 | S3 | in-memory OTP store | `server.ts:114` `pgOtpStore(sql)`; see RT2-1 for its get/bump race | n/a | UNVERIFIABLE-NO-PG |
| RT-12 | S3 | debug keystore fallback, no minify | unchanged (`build.gradle:126,194-210`) | n/a | open |
| RT-13 | S4 | 400 before 401 | unchanged (p2 sweep) | none | open |
| RT-14 | S4 | constraint names echoed | `PUBLIC_REFUSALS` allow-list + generic `ledger refused this row` (`sync/routes.ts:225-262`); Postgres text not captured | n/a | UNVERIFIABLE-NO-PG |
| RT-15 | S4 | CSV leading TAB/CR | unchanged (`share.ts:133`) | n/a | open |
| p1, p7, p9 | - | all attacks refused | all attacks refused again (cross-tenant, traversal, 8 concurrent refunds -> 1 accepted in 10/10) | none | held |

## 2. New findings

| ID | Sev | Title | Evidence | Fix and regression test |
|---|---|---|---|---|
| **RT2-1** | **S2** | The OTP "15 wrong guesses kill the code" cap is not enforced before the comparison, so a concurrent multi-source burst gets far more than 15 guesses per code | `otp-flow.ts:136-151`: `otp.get` -> compare -> `bumpAttempts` (after), not reserve-then-compare; `otp-store-pg.ts:46-82` the same shape. `$RR\n1c_compares.mjs`: zero-latency memory store holds at 15 compared (N up to 10,000); with **1 ms simulated store latency** (a stand-in for Postgres, NOT Postgres) N=200 -> 200 compared, N=2000 -> 2000 compared, cap 15. Per-source cap (5) only limits one address; every extra source address brings 5 more | Computed, not measured: P(hit) = N / 10^6 per code; 10,000 distinct source addresses -> 1 %; at most 10 codes / number / day (`sendPerPhoneDaily`) -> about 9.6 % per day per known number. The comment `limits.ts` "15 guesses ... 1.5e-5 per code" is false under concurrency. Cost: an IPv4 proxy pool; the origin has an A record only (HOSTING.md), so IPv6 rotation is not available. Account takeover of any known number. Magnitude on real Postgres UNVERIFIABLE-NO-PG | Take the attempt ticket atomically BEFORE comparing: one statement `UPDATE otp_pending SET attempts = attempts + 1 WHERE phone=$1 AND attempts < 15 AND expires_at > $2 RETURNING code_hash`; compare only when it returns a row; clear on match. Test: N=2000 concurrent distinct-source guesses with 1 ms store latency, assert compared <= 15 |
| **RT2-2** | **S2** | The global 500 / h send breaker is a zero-cost, indefinite denial of sign-in AND of web account deletion | `$RR\n2_breaker_xff.mjs`: 9 attacker IPv4 addresses x 60 requests (per-IP cap respected) -> first 429 at request **501**; innocent new user -> 429 Retry-After 3600; innocent `/v1/deletion/request` -> 429 3600. Via `/v1/deletion/request` with unregistered numbers **no SMS is sent at all** (540 requests, 0 SMS) yet sign-in is blocked. Repeats every hour. Sources also share the per-phone budget: a blocked victim's retries burn their own per-number 3 / 15 min | Existing sessions and the offline ledger are untouched (T1.3 holds for the ledger), but a shopkeeper who reinstalls or changes phone cannot sign in, and the DPDP / Play erasure path is blockable. `limits.ts` states the cost is "500 paid SMS to whoever causes it": false for the deletion path (free) and the payer is the operator, not the attacker. Needs a founder decision, not an engineering default | Do not share one budget between sign-in and deletion; make the breaker degrade (e.g. admit known-device / previously-verified numbers, or shed per-source first) rather than hard-stop; alert on trip; or accept in writing. Test: 540 requests from 9 sources then a request from a 10th source still gets 202 for a number with an existing account |
| RT2-3 | S4 | `revokeDevice` UPDATE is not shop-scoped; `findDevice` runs on the privileged connection | `postgres.ts:547` `UPDATE devices SET revoked_at=$2 WHERE id=$1`; safe today only because `routes.ts:345-349` checks `device.shopId` first | Add `AND shop_id=$3`. Test: call `repo.revokeDevice` with another shop's id, assert untouched |
| S-4 (re-run) | S4 | token (shop A, user A, device of shop B) accepted | `$RR\n8_s4.mjs`: 200 with A's data. Needs the signing key, so defence in depth | in the auth hook require `device.shopId === claims.shop && device.userId === claims.sub` |

Not findings, recorded so they are not re-reported: normaliser accepts a leading space or hyphen (`-9876500001`), harmless; `/health` and `/ready` are unauthenticated.

## 3. The specific questions

- **`GET /v1/devices` and revoke-from-another-device** (`$RR\n3_devices_phone_bounds.mjs` N5): lists only the session shop; fields `id, platform, createdAt, lastSeenAt, revokedAt, current`, no user id, shop id or token; `?shopId=x` ignored. B revoking A's device -> 404, same 404 as a nonexistent uuid (no oracle); B still alive. A2 revoking A -> 200, A's access and refresh both `device_revoked`. A token thief can sign the owner out of every other device (inherent to the feature, no step-up). Non-uuid id -> 400. **PASS.**
- **System connection steering.** The six lookups take their key from a signed claim (`claims.sub`: `recordConsent`, `consentsFor`, `exportUser`; `claims.dev`: `findDevice`) or from a body phone that must first pass OTP verification for that same normalised number (`findUserByPhone`). The only request-controlled id, `:id` on revoke, is shop-checked before `revokeDevice` (RT2-3 for defence in depth). `exportUser` reads the user's own shop via `scoped()`. SQL is parameterised; the one interpolated table name is a typed union. **No request can steer a system lookup into another shop's data**; the gap is the missing claim cross-check (S-4).
- **Phone normaliser** (N6, 38 inputs): `+91` + 11 digits, `+9109876…`, full-width digits and plus, Arabic-Indic and Devanagari digits, TAB, embedded or trailing newline, `+++91`, `+91+98…`, landlines `044…`, `1800…`, 5xxxxxxxxx -> all `null`. `0091`, `0091-…`, `0…`, `91…`, `+91 98765-00001` -> canonical `+919876500001`. **Holds.**
- **Cooldown, per-(number,IP) counters:** cooldown no-op proven; per-IP send cap 60 then 429; XFF rotation from a non-loopback peer ignored (n7). Verify gap is RT2-1.
- **`trustProxy` loopback** (N4): a loopback peer's XFF IS honoured (rightmost untrusted), a non-loopback peer's XFF is ignored, XFF `127.0.0.1` from a remote peer is not trusted. A remote caller reaches the app only through Caddy: `HOST=127.0.0.1` (`cloud-init.yaml:224`) and `header_up X-Forwarded-For {remote_host}` (`:92`) replaces the header. Config read, not network-tested. Loopback skips both per-IP caps by design, so if the app were ever reached with a loopback `req.ip` only the breaker applies (single source trips it at request 501).
- **₹1 crore bound** (N7, `n4_adj.mjs`): entry, opening and counted cash (push), `/close` counted cash, item line, credit limit, adjustment all accept 1e9 and refuse 1e9+1 (400). UPI confirmation carries no amount. No DB `CHECK` was added (`spec.ts` has none), so the bound is API-only. **Computed, not measured:** 9,007,200 max-size entries overflow one fold = 9,008 pushes of 1000 = about 1.41 GB upload (156,013 B per 1000, Wave 1). 1,001 entries of 1e9 on one day sum correctly (1,001,000,000,000). Reads become unusable long before that (RT-5: linear, no per-shop quota).
- **Date window** (`n6_window.mjs`): IST calendar day; +1 day accepted, +2 refused; 366 back accepted, 367 refused; correct at 23:59 and 00:01 IST. Entries are future-checked only (past check is on day creation, FK-bound); `createdAt` is unbounded (2020 accepted), harmless.
- **Sync replay / foreign id** (N8): amount, label, createdAt changes -> `entries_append_only`; mode/section change -> `section`; B pushing A's entry id -> `entries_tenancy`, B count 0, A count 1 untouched. The `entries_tenancy` vs success difference is a 1-bit existence check on an unguessable client UUID (weak, S4). Postgres path `appendWith:351`: UNVERIFIABLE-NO-PG.
- **`/ready`, 503, errors** (`n5_ready.mjs`): `/ready` body is only `{"status":"ready"|"unavailable"}`, a throwing check carrying host, port and role names yields 503 `unavailable` with `Retry-After: 5`, a hung check 503 at the timeout. A pg-style connection error in a route -> 503 + Retry-After 5 generic text; a `TypeError` -> 500 `internal_error` generic. Malformed JSON and bad percent-encoding return Fastify's own 400 text (the URL is reflected inside JSON; harmless). No leak found.

## 4. Verdict table

| ID | Sev | Verdict |
|---|---|---|
| RT-1 | S2 | PASS |
| RT-2 | S2 | PASS |
| RT-3 | S2 | **FAIL (partial)**: multi-source kill and paced budget burn remain; code documents path 3 as residual |
| RT-4 | S2 | PASS |
| RT-5 | S2 | **FAIL (open, Wave 3 per C-12)** |
| RT-6 | S2 | PASS |
| RT2-1 | S2 | **FAIL** (mechanism proven with simulated latency; Postgres magnitude UNVERIFIABLE-NO-PG) |
| RT2-2 | S2 | **FAIL** (founder decision or redesign) |
| RT-7, RT-10, RT-12, RT-13, RT-15 | S3/S4 | open, unchanged |
| RT-8, RT-9, RT-11, RT-14 | S3/S4 | UNVERIFIABLE-NO-PG |
| RT2-3, S-4 | S4 | open |

## 5. Not covered
Anything needing Postgres (real `otp_pending` timing, RLS binding, triggers, pool behaviour); real SMS; the Caddy path over a network; the release APK; billing; the purge job.

---

# Round 2 (`9c39cdd`, diff `3b8ef4a..9c39cdd`)

Same method, no Postgres. PoCs copied to `$RR\r2\` (n1/n1c updated to instrument `takeAttempt` instead of `get`+`bumpAttempts`, cap 5; new `r2_attacks.mjs`). **Round 2 verdict: still BLOCKED by one new S2 (RT3-1).**

| ID | Sev | Before (round 1) | After (`9c39cdd`) | Verdict |
|---|---|---|---|---|
| RT2-1 ticket before compare | S2 | 1 ms store latency: N=200 -> 200 compared, N=2000 -> 2000 (cap 15) | same rig: N=200, N=2000 -> **5 compared**; zero-latency N=10,000 -> 5. p3 3e/3f: 2000 and 20x1500 concurrent guesses, 0 successes. `otp-store-pg.ts` `takeAttempt` is one atomic statement (static) | **PASS** in-process; real Postgres UNVERIFIABLE-NO-PG |
| RT2-2 ceiling counts unregistered only | S2 | 9 IPs x 60 -> breaker at request 501; innocent sign-in 429; deletion 429 | still trips at 501 and **new** numbers get 429 (3600 s), but registered-number sign-in 202, web deletion 202, 540 deletion requests then sign-in 202; `crit` log line emitted. Existing users and erasure are no longer blockable | **PASS for the DoS**; but see RT3-1 |
| RT-3 | S2 | 6 wrong guesses blocked owner; 3 sources killed code | N1a: one source, 5 wrong guesses -> owner's correct code **401** (total is now 5 across all sources). R2-C: attacker requests a send, burns 5 guesses, repeats: 4 cycles at one IP, owner right code 401 each time, owner's own request then 429. Owner **with a known device** bypasses the per-number budget (R2-B) | see below |
| RT S4 revoke scope + hook cross-check | S4 | token (shop A, user A, device of shop B) -> 200 | `n8_s4`: **401 device_revoked**; `revokeDevice(shopId,id,at)` is `WHERE id=$2 AND shop_id=$1` under `scoped()` | PASS (SQL: UNVERIFIABLE-NO-PG) |
| p8 / p3 3a-3c | - | as round 1 | unchanged: p8 three spellings -> SMS 1 each; p3 3a canonical-only, 3c 500 accepted (global), constant deviceId 5, fresh deviceId 500 | PASS |

## New finding

**RT3-1 (S2): the narrowed breaker is a membership oracle.** `otp-flow.ts` counts the global ceiling only for `send && user === null`, so once it trips, an unregistered number is refused and a registered one is not. `r2_attacks.mjs` R2-A: after 540 unregistered requests, REGISTERED `+919800000001` -> **202**, UNREGISTERED -> **429**; a 3-number probe returned `202,429,429`. Tripping costs 501 free requests from 9 IPv4 addresses and holds for an hour; each probe is one request, and each 202 for a registered number texts that shopkeeper an unsolicited code. This breaks auth design rule 1 (`routes.ts`: "it never says whether a number is registered"). The deletion route is not affected (`send:false` for unknown numbers counts nothing). Fix: when the ceiling is tripped for an unregistered number return the same 202 and silently skip the SMS (log `crit`, alert), so the answer never depends on registration; or apply the ceiling to every send but exempt known devices. Test: after tripping, assert identical status and body for a registered and an unregistered number.

## deviceId bypass (attack result: SAFE)

`ownerDevice = findDevice(deviceId)` not revoked and `d.userId === user.id`. R2-B: the attacker's own valid deviceId against the victim number -> `202,202,429` (no bypass); random UUIDs -> same 429; revoked device -> 429 on the 4th; the victim's real id gives 5 sends/h (per-device rule holds, 6th and 7th 429) and the SMS only ever goes to that account's own number; the same real id used for 4 other unregistered numbers still costs the global ceiling, per-IP cap and per-device rule. So it cannot pump SMS to others or lift any per-IP or per-device limit. Exposure of the id (122-bit UUIDv4): the verify response, `GET /v1/devices` (shop session only), the `dev` claim in the holder's own token, and the `otp/request` body over TLS (Fastify logger redacts per `app.ts:170`; not re-proven here). Anyone holding it already holds a session or the handset. A stolen id plus a number buys only extra sends to the owner's own phone, capped 5/h. **PASS.**

## RT-3 residual: accepted as S3, conditionally

I downgrade the remaining RT-3 to **S3, residual, pending a founder product decision** (second factor or challenge on a NEW device), because: it needs a known number and sustained targeting of one person (no mass effect, per-number); the ledger is local and authoritative and existing sessions last 180 days; a shopkeeper who still has any signed-in device is exempt from the per-number budget; and the only complete cure (identity beyond a phone number) is a product decision, as `otp-flow.ts` itself says. I hold the line on the cost: R2-C shows one IPv4 address holds a number out of new-device sign-in at about 6 requests per cycle, indefinitely, and RT2-1's total of 5 made a single source sufficient where round 1 needed three. The acceptance is conditional on (a) the founder recording it in `HUMAN-ACTIONS.md`, (b) a support recovery path for a locked-out new phone, and (c) the RT3-1 fix, since the oracle is what lets an attacker pick targets.

## Round 2 table

| ID | Verdict |
|---|---|
| RT2-1 | PASS (Postgres magnitude UNVERIFIABLE-NO-PG) |
| RT2-2 | PASS |
| RT3-1 | **FAIL (S2, blocks)** |
| RT-3 | residual S3, conditional acceptance as above |
| deviceId bypass | PASS |
| RT S4 (revoke scope, hook cross-check) | PASS (SQL UNVERIFIABLE-NO-PG) |

## Round 2b: RT3-1 retest (`15c563c`, `41afe33` on top)

PoC: `$RR\r2\r3_oracle.mjs` (read-only on the repo; nothing written to the tree). Ceiling tripped by 540 unregistered numbers from 9 sources, then registered vs unregistered probed.

| Probe | Registered | Unregistered | Distinguishes? |
|---|---|---|---|
| single request: status, body, `Retry-After`, content-length | 202, 47 B, none | 202, 47 B, none | no |
| deletion route | 202, 36 B | 202, 36 B | no |
| verify, 7 wrong codes | 401 x7 | 401 x7 | no |
| median latency, stub SMS, in-process (indicative only) | 0.34 ms | 0.37 ms | no measurable gap |
| **6 rapid requests, same number** | **202,202,202,202,202,202** | **202,202,202,429,429,429** | **YES** |

**RT3-1b (S2, FAIL): the oracle survives through the resend cooldown.** A registered number gets a stored code, so requests 2 to 6 hit the cooldown no-op and spend no budget. An unregistered number gets nothing stored (`otp-flow.ts` returns `accepted` before `otp.put`), so every request spends the per-number budget and the 4th is 429. While tripped, 4 requests per number tell registered from unregistered; cost is the free 501-request trip plus 4 requests per probe. Fix: when the ceiling denies an unregistered number, mint and `otp.put` a decoy pending code and skip only `sms.send`, so the cooldown and budget behaviour match. Test: tripped, 6 rapid requests give the same status sequence for a registered and an unregistered number.

Verdict: RT3-1 **FAIL (S2)** until RT3-1b is closed. All other probes (headers, body, deletion, verify, timing) are clean.

## Round 2c: RT3-1b retest (`427a73d`)

PoCs: `$RR\r2\r3_oracle.mjs` (re-run) and `$RR\r2\r4_decoy.mjs` (new). Ceiling tripped by 540 unregistered numbers; repo tree untouched by me (`git status` shows only the two pre-existing entries).

| Probe | Registered | Unregistered (decoy) | Distinguishes? |
|---|---|---|---|
| 6 rapid requests | 202 x6 | 202 x6 (was `202,202,202,429,429,429`) | no |
| cooldown timeline, gaps +0 +10 +30 +20 +1 +100 s | 202 throughout | 202 throughout | no |
| single request, deletion route, headers, body size | identical | identical | no |
| verify, 7 wrong codes | 401 x7 | 401 x7 | no |
| 200 concurrent guesses at the decoy, 200 sources | n/a | 401 x200 (ticket cap 5) | n/a |
| median latency, in-process | 0.34 ms | 0.33 ms | no (indicative only) |

Decoy safety: no SMS was ever sent to the unregistered number during the trip (0); no user was created (`findUserByPhone` null); a decoy is random and unhashable by the caller, and five wrong guesses clear it like a real code. After the ceiling clears, a real new user's first request gets 202 and one SMS (the decoy had died) and a request 61 s later sends again, so a decoy costs a real user at most one 60 s cooldown.

**RT3-1 / RT3-1b: PASS** (in-process; Postgres `otp_pending` behaviour UNVERIFIABLE-NO-PG).

**Final Wave 2 red-team verdict: PASS.** No open S1 or S2 in Wave 2 scope. Standing items, none blocking: RT-3 residual S3 (conditional on H23: founder decision and a support recovery path), RT-5 (S2, Wave 3, C-12), RT-7, RT-10, RT-12, RT-13, RT-15, and every UNVERIFIABLE-NO-PG row, which needs the CTO's Postgres run.
