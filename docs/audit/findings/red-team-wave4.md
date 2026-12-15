# Red team, Wave 4 authentication and observability (`bd3e111..52470df`, branch `productionize`)

Tester: Access Control (red team). Scope: this repo, in-process Fastify (`inject`) plus a localhost socket, real Postgres in
private schemas (`rt_w4_*`, all dropped afterwards), synthetic phones/keys only, no SMS, no remote host. No repo file was edited
except this one. Note: `git diff bd3e111..52470df` could not be run (git "dubious ownership" for this account), so the review
was of the checked-out tree, which is the Wave 4 tip.

PoC directory (all runnable with `node <file>` after sourcing `env.sh`):
`C:\Users\user\AppData\Local\Temp\claude\5ffa23da51200cce\77fbafc9-5e28-4b05-919b-e234edfe3cfb\scratchpad\audit\red-team-wave4\`
Each `pocN_*.mjs` has its captured output next to it as `pocN_*.out` (and `poc2_trace.log`, `poc4_errorpaths.json`).

**Verdict: no S1, no S2. Wave 4 PASSES from the red team's side.** Four S3 and four S4 findings, listed below, none blocking.

| ID | Sev | Title |
|---|---|---|
| RT-W4-1 | S3 | One signed-in client can emit ~400 level-50 events/s (NUL byte in `/v1/me/shop`): alarm flood, log-volume DoS |
| RT-W4-2 | S3 | Refresh grace: a stolen token raced inside 120 s is accepted silently, and no event records a grace use |
| RT-W4-3 | S3 | `TRUST_PROXY=false` (or `true`) silently disables the per-IP OTP send cap, because `req.ip` becomes loopback |
| RT-W4-4 | S4 | `LOG_LEVEL=fatal/silent` silently turns off all error tracking; `NODE_ENV` unset boots with every production check off |
| RT-W4-5 | S4 | Client-supplied text reaches logs: sync warn line echoes Postgres error text (e.g. a bad `partyId`), `err.message` is unredacted |
| RT-W4-6 | S4 | Redaction is key-name based and covers 3 levels; nothing logs a body today, so it is dormant |
| RT-W4-7 | S4 | Stale-refresh-token holder can force the owner's device offline (by design; documented so it is a decision) |
| RT-W4-8 | S4 | `ALLOW_STUB_SMS=1` in production: stub keeps every plaintext OTP in an unbounded in-memory array (staging only) |

---

## 1 · Refresh-token rotation (`devices.refresh_gen`, migration 0004) on real Postgres

PoC: `poc1_rotation.mjs` -> `poc1_rotation.out`. Command: `node poc1_rotation.mjs` (schema `rt_w4_rot`).

| Question | Result |
|---|---|
| Forged or edited `gen` | PASS. `gen:5` with the old signature, `gen:-1`, `gen:"0"`, `gen` removed, `typ:access`, swapped `dev`, swapped `shop`, no signature, no dot: every one 401 `unauthenticated`. HMAC covers the whole payload, so `gen` cannot be edited without the key. Access token at `/refresh` 401, refresh token as bearer 401. |
| Cross-device / cross-shop | PASS. Even with a validly signed token pairing shop A/user A with device B (key-misuse model), `/refresh` answers 401 `device_revoked` and device B's row is untouched (`refresh_gen=0`). `POST /v1/auth/devices/<B>/revoke` with A's token: 404. |
| Reuse after the window revokes | PASS. Replay of a spent token at +121 s: 401 `device_revoked`, `revoked_at` set, the legitimate newer token then also 401. |
| Revoked device's access token | PASS, immediate. `app.ts` does `findDevice` on every request. Same second as the revoke: 401 although the token had 86 400 s left (`poc1` section C). |
| Grace replayed repeatedly | PASS (bounded). One spent token mints at most two successors: replay at +0 s (normal) 200, +5 s (grace) 200, +10..+121 s 401 `lost_race` (no revoke), +125 s 401 `device_revoked`. Same bound under 8 parallel refreshes on real PG row locks: 2 x 200, 6 x 401 (section F). |
| Steal-and-race, indefinite coexistence | Not indefinite without timing alignment, see RT-W4-2. |

### RT-W4-2 (S3) Grace accepts a stolen token inside the window, silently
- **What.** If the thief refreshes first (normal) and the owner then refreshes with the same token within 120 s, the owner is served by the grace branch, nothing is revoked, and both hold live chains. Section A of the PoC: thief at t=0, owner at t=60 s (both 200), then they alternated 12 more rotations each inside 120 s of the other's last rotation (gen 3..14, `revoked_at` null). The chain only dies when someone arrives more than 120 s after the other: at t=910 s the thief's refresh gave 401 `device_revoked`, and the owner is out too.
- **Why S3, not S2.** Sustaining it needs the thief to refresh once per owner refresh, inside 120 s, and the client refreshes only on a 401 (about once per 24 h access TTL), so a blind thief hits the window with probability of order 120 s / 86 400 s (about 0.14 percent per day; my estimate, not measured). A thief who polls instead leaves the owner 2+ generations stale and is detected. Detection works; the gap is that the successful race leaves no trace.
- **Gap to close.** A grace use (`refresh_graced = true` rotation) writes no log event at all. Only `refresh_reuse_revoked` (warn) exists.
- **Fix.** In `auth/routes.ts`, when `rotation.kind === 'rotated'` and the repo reports it was a grace rotation, emit `req.log.warn({ event: 'refresh_grace_used' }, ...)` (return `graced` in `RotateOutcome`), and alert on a rate. Optional hardening: bind the grace to the client that holds the lost response (a short-lived `jti` in the response is not possible if the response was lost, so keep the window short: 30 to 60 s covers a retry on 2G).
- **Regression test.** `refresh-rotation.spec.ts`: assert one `refresh_grace_used` line per grace rotation and none for a normal one.

### RT-W4-7 (S4) Any stale refresh token revokes the device
Any holder of a refresh token older than 120 s (old backup, old log line) can sign the owner's device out at will (`poc1` A, last rows). By design ("both are signed out"); recorded so it stays a decision. Mitigation is already the right one (owner re-signs in by SMS).

---

## 2 · Logging and PII

PoCs: `poc2_logging.mjs` (`node poc2_logging.mjs trace`), `poc3_redact_depth.mjs`, `poc4_errorpaths.mjs`. Outputs: `poc2_logging_trace.out`, `poc2_trace.log`, `poc3_redact_depth.out`, `poc4_errorpaths.out/.json`.

Captured every byte written at `LOG_LEVEL=trace` (worst case) while sending sentinel phone (`9876512345`, `+919876512345`), OTP, tokens, amount `7654321` and a secret string through: body, query string, URL path (404 and param route), `Authorization`, `Cookie`, `X-Phone`, `X-Forwarded-For`, `X-Request-Id`, `User-Agent`; and 400 (schema, bad phone, malformed JSON), 401 (wrong code, forged bearer, junk refresh), 413, 415, and 8 repeated OTP requests. 29 requests produced 29 lines, all `request completed` (method, status, route pattern, latency, reqId). **None of the 10 sentinels appears at `trace` or `info`.** `LOG_LEVEL=debug` does not leak bodies: the app never logs one, and Fastify's own request logging is off.

### RT-W4-6 (S4) Redaction depth and key list
`poc3`: `phone`, `otp`, `token`, `refreshToken`, `authorization`, `amount` are redacted at depth 1 to 3 and **leak from depth 4**; `code` is redacted at depth 1 only (depth 2 and 3 leak, deliberately, for `err.code`). Redaction is by exact key, case-sensitive: `Phone`, `phoneNumber`, `mobile`, `msisdn`, `otpCode`, `access_token`, `refresh_token`, `Authorization`, `x-api-key`, `secret`, `vpa`, `customerPhone` are not on the list. Dormant today because no code path logs a request-derived object. Fix: an allow-list serializer (log only named fields) rather than a deny-list, or add a lint/spec that fails if a `log.*` call receives `req.body`/`req.query`; add `pino` `redact` wildcard depth tests for 4 levels so the limit is at least documented.

### RT-W4-5 (S4) User input reaches the log through error text
`poc4`: on a 200 sync push the end-of-push warn line carries `first` = `m + ': ' + err.message` (<= 200 chars), unredacted. Observed: `"sync row failed: invalid input syntax for type uuid: \"phone-9876577777\""` (entry `partyId` is a free `maxLength:64` string) and `"Not an ISO date (YYYY-MM-DD): SENTINELPI"`. Likewise `errorFields().message` (<= 500 chars) is written raw for every 5xx. A buggy client that puts a phone number in an id field writes it to CloudWatch. Only the sender's own data and warn level, hence S4. Fix: in `rowFailure`/`errorFields`, log `code` (SQLSTATE) and `type`, and drop quoted segments from driver messages (`message.replace(/"[^"]*"/g, '"?"')`), or validate `partyId` as a UUID at the schema. Test: push a row with `partyId:'phone-9876577777'`, assert the sentinel is absent from the captured log.

---

## 3 · Error events

PoCs: `poc5_flood.mjs` -> `poc5_flood.out`, `poc7_verify_nul.mjs`.

- **Stack traces to clients: PASS.** Every 500/503 body in `poc4`/`poc5` was `{"error":"internal_error","message":"something went wrong on our side","requestId":...}`; a regex for stack frames, `node_modules`, `postgres`, `SELECT`/`INSERT` found nothing in any response. Stacks only go to the log (398 bytes, includes absolute server paths, log only).
- **Unauthenticated 5xx hunt: none found** (1 MB nested JSON, `__proto__`, `null`/array bodies, charset garbage, NUL in phone/deviceId, bad percent-encoding on a real socket, 70 KB header): 400/401/415/503-by-design, zero level-50 lines.
- **Authenticated flood: FOUND.**

### RT-W4-1 (S3) NUL byte makes a cheap, unlimited level-50 event
- **PoC / command.** `node poc5_flood.mjs` (section b), also `poc4`.
- **Request.** `POST /v1/me/shop {"name":"\u0000"}` with any valid access token. `name` is `minLength 1, maxLength 120` only; Postgres rejects 0x00 (`22021 invalid byte sequence for encoding "UTF8": 0x00`), the repo does not translate it, so it is a 500.
- **Observed.** 1 000 sequential in-process requests: 1 000 x 500 and exactly 1 000 level-50 lines, 939 792 bytes (about 940 B each). Over a real socket, 8 connections for 3 s: 1 194 requests, 1 194 level-50 lines, about 400 events/s from one account. No 429 (the per-shop limiters cover only push, read and heavy routes). Client sees only the generic body.
- **Same class, unauthenticated path to it:** `POST /v1/auth/otp/verify` with `shopName:"\u0000"` and a valid code for a number the tester controls: 500, level-50, OTP burned, nothing partially created (`poc7`: shops/users/consents all 0).
- **Impact.** The runbook alarm is `ApiErrors >= 5 per 5 min` on `{ $.level >= 50 }`: one signed-in user trips it in under a second and keeps it in ALARM, so a genuine incident during the flood produces no new state change (standard CloudWatch alarm semantics; I did not exercise AWS). `logrotate` has `daily` plus `maxsize 64M`, and `maxsize` is only evaluated when logrotate runs, so at about 375 KB/s (940 B x 400/s, measured here on a laptop, not on the t-class host) the file could reach tens of GB between runs. Disk-fill and CloudWatch ingestion cost are **suspected, not proven** (not tested on the box).
- **Fix.** (1) Reject NUL (and lone surrogates) in every string at the schema layer: a global `preValidation` that walks the body, or `pattern: '^[^\\u0000]*$'` on `name`/`shopName`; (2) map Postgres `22021`/`22P05`/`22P02` to 400 in `translate()` so client-caused data errors are never 5xx; (3) rate-limit or sample level-50 per route and per shop (log the first N per minute, then a counter line), and give the alarm a rate with a `>=` that is not satisfied by one source (alarm on distinct `reqId` is not possible, so alarm on count plus a second alarm on log bytes/min); (4) add `maxsize` enforcement via a systemd timer every 5 min or a `size`-based logrotate invocation.
- **Regression test.** `app.spec`: 50 requests with `name:"\u0000"` -> all 400, zero level-50 lines.

---

## 4 · Configuration

PoCs: `poc6_config.mjs` -> `poc6_config.out`, `poc6b_banana.mjs` -> `poc6b_banana.out`. Real `loadConfig`, `assertSmsPort`, `enforceRoles`; behaviour through `inject`.

Good: `NODE_ENV=Production`/`prod` refuses to boot; production with stub SMS and no flag refuses; production with a superuser API role refuses; `ALLOW_STUB_SMS` only accepts exactly `1` and prints a warning in production; cloud-init appends `NODE_ENV=production` after the SSM values, so SSM cannot override it; Caddy sets `header_up X-Forwarded-For {remote_host}`, replacing any client value; `LOG_LEVEL=debug`/`trace` leaks nothing (section 2). `TRUST_PROXY=banana` and `0.0.0.0/0` are accepted by `loadConfig` but `buildApp` throws (`invalid IP address`, `invalid range`), so they fail loudly at start, not silently.

### RT-W4-3 (S3) `TRUST_PROXY` off or wide silently removes the per-IP SMS cap
- **Mechanism.** `otp-flow.ts` skips `sendPerIpCap` (60/h) when `isLoopback(req.ip)`. Behind Caddy, every request arrives from 127.0.0.1; only `trustProxy` makes `req.ip` the client.
- **Observed (`poc6`, 90 OTP requests to 90 different numbers, Caddy-style source 127.0.0.1).** default `'127.0.0.1'`: 60 accepted, 30 limited (cap works). `TRUST_PROXY=false` (or `0`): 90 accepted, 0 limited. `TRUST_PROXY=true` with attacker `X-Forwarded-For: 127.0.0.1`: 90/0. `true` with rotating XFF: 90/0 (only reachable if the proxy does not overwrite XFF, which Caddy does).
- **Impact.** The per-IP backstop vanishes with no warning at boot; per-number limits and the 500/h global breaker remain, so SMS-pumping is bounded, not open. Hence S3.
- **Fix.** In `loadConfig`, when `production` and the value is `false`, `true`, a bare integer other than 1, or a CIDR wider than /8, throw unless an explicit `TRUST_PROXY_I_KNOW=1`; and in `requestOtp` stop treating loopback as exempt when `trustProxy` is off (use `deps.trustProxy` to decide). Test: loadConfig table above becomes assertions.

### RT-W4-4 (S4) Two silent fail-opens
- `LOG_LEVEL=fatal` or `silent` boots in production and **no level-50 line is written** (`poc6b`: a forced 500 writes 1 line at `info`/`error`, 0 at `fatal`/`silent`). Error tracking is one env var from off. Fix: refuse `fatal`/`silent` when `production`, or clamp to `error`.
- `NODE_ENV` unset (or `staging`) gives `production=false`: stub SMS boots with **no warning**, a superuser API role boots with only a warning. cloud-init sets it, so this needs a deploy mistake; fix: warn loudly (or refuse) when `NODE_ENV` is unset and `HOST` is not loopback.

### RT-W4-8 (S4) `ALLOW_STUB_SMS=1`
`server.ts` always wires `StubSmsPort`, so production cannot send an SMS at all until the real adapter lands; the flag is staging-only as documented. The stub appends every send, including the plaintext OTP, to an array that is never trimmed (`sms/stub.ts`), so process memory grows with sign-in volume and holds live codes. No route exposes it. Fix: cap the array (ring buffer of 100) when not under test.

---

## 5 · OpenAPI (`docs/api/openapi.json`)

PoC: `poc8_openapi.mjs` -> `poc8_openapi.out`. **PASS.** 33 operations; compared with the routes Fastify actually registered via `onRoute`: nothing served and undocumented, nothing documented and unserved. No `servers`, no `example(s)`, no JWT-shaped strings, no key material, no emails, IPs, hostnames or phone numbers, no `/internal`, `/admin`, `/debug`, `/metrics`, `/docs` paths. The file is not served by the API (`/docs`, `/openapi.json`, `/documentation/json`, `/v1/openapi.json` all 401). Documented by design and harmless: the RTDN webhook path and the statement that it is verified by Google OIDC. If the file is ever published, note it names `/v1/billing/play/rtdn` and `/v1/billing/preview`.

Minor, info only: Fastify's own 400s (bad percent-encoding) bypass the app error handler and echo the request path in `message` (`{"error":"Bad Request","code":"FST_ERR_BAD_URL","message":"'/%' is not a valid url component"}`), a different shape from the documented `Error` schema and not logged at level 50.

---

## Suspected, not proven
- Log-file disk fill and CloudWatch cost under RT-W4-1 on the real instance (rate measured on a laptop; `maxsize` semantics read from the config, not run).
- Alarm masking during a flood (AWS not exercised).
- `processErrorLine` (unhandled rejection/uncaught exception) writes `message` raw up to 500 chars; not reachable by a client in anything I tried.
- Heavy read routes producing 503 `statement_timeout` events (each is also level 50); not probed.
- RTDN endpoint cost per unauthenticated request (OIDC key fetch) not measured.

## Evidence index
`poc1_rotation.out`, `poc2_logging_trace.out`, `poc2_trace.log`, `poc3_redact_depth.out`, `poc4_errorpaths.out`, `poc4_errorpaths.json`, `poc5_flood.out`, `poc6_config.out`, `poc6b_banana.out`, `poc7_verify_nul.out`, `poc8_openapi.out`, `poc9_close_nul.out` (NUL in `differenceReason` is accepted: not a finding). Shared harness: `common.mjs`.

## Retest status
No fixes applied (read-only engagement). Each fix above names its regression test; retest = rerun the matching `poc` file and expect: `poc5` 1 000 x 400 and 0 level-50 lines, `poc6` `TRUST_PROXY=false` refused or cap still bites, `poc4` sentinel absent from the sync warn line, `poc1` section A logging a `refresh_grace_used` event.
