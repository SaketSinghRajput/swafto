# BE - Backend / API correctness audit (Wave 1)

Tree `b7eeff7`, branch `productionize`, 2026-11-17. Read-only. Scope: `apps/api/src/**`, and `packages/formula-engine` and `packages/schema` as the API uses them.

**Counts: S1 0 · S2 7 · S3 13 · S4 2.** (Counted from the table below. Items marked NEW were found by reading code; none was reproduced against a live Postgres because Docker was not running, see "Test run".)
**Biggest risk:** a replayed sync push after the server has already closed the day (the normal lost-response case on 3G) rejects every already-stored entry, so the phone's outbox never drains (BE-01).
**Second:** the API cannot run as more than one instance and has no real SMS, no erasure scheduler and no pool error handler, so the 99.9 % and DPDP-erasure targets are not met by the code as wired (BE-02 to BE-05).

## Test run (measured)

Node 24.22.3 from the brief's PATH. Docker: `docker ps` returned "Docker Desktop is unable to start", so no Postgres was reachable.

- `npx vitest run apps/api`: 10 files passed, **258 passed, 40 skipped** (298 total).
- `npx vitest run packages`: 26 files passed, **544 passed, 38 skipped** (582 total).
- `npm run check:money`: passes, 298 files linted.

Skips are all Postgres-gated (`maybe = reachable ? it : it.skip`): `apps/api/test/billing.spec.ts:679`, `rate-limit.spec.ts:88`, `repo-equivalence.spec.ts:131`, and in `packages/schema/test/`: `billing`, `day-facts`, `day-start`, `items`, `postgres`, `tenancy` specs. That means **none of the DB triggers (D1 append-only, D7 closed day, tenancy, purge) and none of the Postgres repo behaviour was exercised in this run**. A green local run without Postgres says nothing about them. The skip is silent in the summary line, which is the same shape the build log says it paid for once.

## Findings

| ID | Sev | Status | Title | Evidence | Impact | Fix |
|---|---|---|---|---|---|---|
| BE-01 | S2 | NEW | Replay of an already-applied push after the day closed rejects every entry | `sync/routes.ts:346-352` (closed day: `continue`, comment says its entries "are refused below"); `sync/routes.ts:507` then `db/postgres.ts:222-227` `INSERT ... ON CONFLICT DO NOTHING`; trigger is BEFORE INSERT with no replay exemption, `schema/migrations/0001_init.postgres.up.sql:301-315` (and `:326-350` for UPI/adjustments). A BEFORE trigger fires before conflict detection. Client keeps rejected rows queued: `apps/mobile/src/net/client.ts:20-22`, `:463`. | Push containing entries plus the close lands fully, response is lost, phone retries: server day is closed, every entry (and UPI confirmation, adjustment) comes back `rejected` with the raw trigger text. Outbox stays stuck for ever though the server holds everything. This is the headline offline scenario. Inferred from code; the Postgres path is untested here. | In `appendWith` (and the fact/line appenders) look the id up first (`SELECT ... WHERE id=$1 AND shop_id=$2`) and return `{inserted:false}` if it exists with the same content, before the INSERT. Add a replay-after-close test to `repo-equivalence.spec.ts`. |
| BE-02 | S2 | KNOWN-STILL-OPEN (F-31) | OTP store is per-process memory | `server.ts:98` `otp: memoryOtpStore()`; `auth/routes.ts:58-78` | Two instances (needed for 99.9 %, rolling deploys) or one restart: a code minted on A fails on B, sign-in and web deletion break. Also unbounded Map growth for numbers that never verify. | Postgres-backed `OtpStore` (table keyed by phone with expiry, atomic `attempts = attempts + 1 RETURNING`). Same interface, no route change. |
| BE-03 | S2 | NEW | `pg.Pool` has no `'error'` listener, no `statement_timeout`, no `unhandledRejection` handler | `server.ts:52-58` (only max/idle/connectionTimeout); `grep pool.on\|unhandledRejection\|statement_timeout apps/api/src` finds nothing | An idle-connection error (RDS failover, restart, network blip) emits `error` on the pool with no listener: Node throws and the process exits. A slow query holds one of only 10 connections with no bound. Directly against the 99.9 % target. | `pool.on('error', log)`; `statement_timeout`/`idle_in_transaction_session_timeout` in the pool options; `process.on('unhandledRejection')` that logs and exits cleanly for the supervisor. |
| BE-04 | S2 | KNOWN-PARTIAL (F-24) | SMS is the in-memory stub; OTP sign-in cannot work in production | `server.ts:91` `sms: new StubSmsPort()`. F-24 itself is FIXED: the per-device and per-phone rules are now consumed at `auth/routes.ts:137-142`. Residual: pumper omitting `deviceId` escapes (acknowledged `auth/routes.ts:132-136`), and no trustProxy is set (`grep trustProxy` empty) so `req.ip` is the load balancer's address behind an ALB. | No real user can receive a code; it is the human-blocked H1. The residual pumping gap and wrong `req.ip` matter the moment a real adapter ships. | Real adapter behind `SmsPort` (H1); `trustProxy` set to the ALB hop; a global send breaker with a number the founder picks. |
| BE-05 | S2 | NEW | Nothing schedules the erasure job, so DPDP erasure never happens | `jobs/purge-due.ts:12,62` is a manual command; `grep purge package.json apps/api/package.json infra aws .github` returns nothing. `/v1/me/erase` only sets `deletion_requested_at` (`dpdp/routes.ts:284`). | The notice promises erasure after 30 days (`dpdp/routes.ts:80,299-303`); live data stays for ever unless somebody runs it by hand. | EventBridge/cron entry running `purge-due.ts` daily, with an alarm on non-zero exit. |
| BE-06 | S2 | NEW | Erasure and export miss the billing tables | `db/postgres.ts:853-879` purge deletes no `plan_purchases`, `plan_purchase_states`, `plan_previews`; export list `:767-794` omits them. Tables: `0001_init.postgres.up.sql:212-241` (`plan_purchases.shop_id` references the shop, holds `purchase_token` and `account_id`; states hold a full Google `snapshot`). | Purchase tokens and the Google subscription snapshot (may carry the obfuscated account id) survive "erasure", and are absent from the access export. Incomplete on both the erasure and access rights. `rate_events` also keeps phone-keyed buckets (HMAC, see `RATE_LIMIT_KEY`), lower concern. | Add the three tables to `purgeShop` (states before purchases) and to `exportUser`. Add a test that lists every table with a `shop_id` and checks purge and export cover it, so the hand-written list stops drifting (the comment at `dpdp/routes.ts:212-231` already admits it drifts). |
| BE-07 | S2 | NEW | `/v1/reports` returns a single day's figures labelled as a range | `read/routes.ts:405-426`: `from` is validated and echoed (`:418`) but `dayInputFor(... end)` reads only that one day's entries (`:415`, `:60`). | A client that asks for `from=2026-11-01&to=2026-11-30` gets one day's net sales under a month label: a wrong money figure. | Either implement the range by folding `computePrimary` over the days with `add`/`sum`, or drop `from` from the schema and the response until it is built. |
| BE-08 | S3 | NEW | "Today" on the server is the UTC date, not the shop's business day | `read/routes.ts:172,233,269,407` use `deps.now().slice(0,10)`. Decision 1 makes the day retailer-defined; `dayInputFor` also ignores `days.starts_at` (`read/routes.ts:79-93`). | Between 00:00 and 05:30 IST the alerts, outstanding and party-export routes describe yesterday; shops trading past midnight get the wrong day. Party export misses entries dated after "today" (`:233-237`). | Take the day from the shop's open day (latest non-closed `days` row) or a client-passed `date` param, validated. Needs the decision-1 migration first. |
| BE-09 | S3 | NEW | Sync accepts a close with a count and no difference reason | `sync/routes.ts:344,354-369,659-672` validate `countedCash` as paise only; the `/v1/days/:date/close` route enforces expected-vs-counted and `reason_required` (`read/routes.ts:352-366`). | Two close paths with different rules: a push can freeze a day with any difference and no reason, and the server never recomputes the expected figure on that path. | Share one `closeDay` function between both routes; sync calls it for a closing day. |
| BE-10 | S3 | NEW | Replay with different content is silently "already present" | `db/postgres.ts:254-265` compares only `amount` and `section`; the comment above it (`:211-213`) says different content must be refused. `dayId`, `mode`, `partyId`, `label`, `dueDate` are not compared. | A client bug re-sending an id with another mode or day is acked as a replay while the server holds the old values: a silent divergence between phone and server figures. | Compare the full parsed entry (as the item, adjustment and limit appenders do). |
| BE-11 | S3 | NEW | Infrastructure errors in sync are reported as per-row rejections inside a 200 | `sync/routes.ts:519-521`, `:561`, `:575-581`: any non-`EntryInputError`/`WriteRefused` error (pool timeout, connection reset) becomes `rejected[{field:'entry'|'day_fact'}]`; the response is `200` (`:679`). | An outage looks like a successful push with N rejections: no 5xx for the alarm, the phone retries the whole batch on its normal timer with no backoff signal, and the user-visible "refused" reason is a driver message. | Re-throw anything that is not a validation/WriteRefused so the handler returns 500/503 and nothing is partially reported. |
| BE-12 | S3 | NEW | Driver and constraint text goes to the client in `rejected[]`, and in 4xx messages | `db/postgres.ts:137-139,141-143` `WriteRefused(constraint, e.message)`; `sync/routes.ts:414,433,518,520,561,675`; `app.ts:225-227` sends `error.message` for every status below 500. Example text: `foreignEntry`, `lineDoesNotFit`, raw `RAISE EXCEPTION` strings. | The app.ts header says errors carry "no constraint name to the client", but the sync body carries constraint names as `field` and trigger text as `message`. Low exploitability, but contradicts the stated posture. | Map `WriteRefused` to a closed set of codes with fixed messages; log the raw text server-side. |
| BE-13 | S3 | NEW | Non-UUID path ids give a 500 | `read/routes.ts:209-216` `redact` has no params schema; `assertUuid` throws `WriteRefused` (`db/port.ts:200-209`) which has no `statusCode`, so `app.ts:217` maps it to 500. `auth/routes.ts:375-377` revoke passes the raw id to `findDevice` (`db/postgres.ts:409`): invalid-uuid driver error, 500. | `POST /v1/parties/abc/redact` and `/v1/auth/devices/abc/revoke` return `internal_error` and log an error each. Also a free noise source in the error log. | `params: {id: {type:'string', pattern: UUID}}` on both; 400 on mismatch. |
| BE-14 | S3 | NEW | Auth runs in `preHandler`, after body parse and schema validation | `app.ts:187-213` (hook), Fastify lifecycle runs validation before it. | Unauthenticated callers can make the server parse up to 1 MiB of JSON per request and learn schema details from 400s on authed routes before the 401. Not a bypass. | Move the token check to `onRequest` (or `preParsing`), keep the allow-list. |
| BE-15 | S3 | NEW | No rate limit, and a 1 MiB cap, on authenticated routes; per-request device lookup | Rate limiter is only called from `auth/routes.ts` and `dpdp/routes.ts`; `app.ts:121` bodyLimit 1,048,576; auth hook `app.ts:204` does `findDevice` on every request; pool max 10 (`server.ts:55`). | A valid session can hammer `/v1/sync/push` (up to 1000 entries x sequential inserts per request, `sync/routes.ts:448-523`) and starve the 10-connection pool for every other shop. For the 1000-user, p95 < 300 ms target this is a scale blocker candidate; measure before treating it as one. | Per-shop token bucket on sync and read; batch the per-row inserts into one multi-row statement; cache device status for a few seconds. |
| BE-16 | S3 | NEW | Read routes load a shop's entire history on every call | `read/routes.ts:58-77` `entriesBefore` returns all earlier entries, then folds in JS; called by summary, outstanding, alerts, close, reports (`:116,179,270,352,415`). The code itself says O(days) (`:53-56`). | Latency grows with shop age; a two-year shop reads every row for each call. Scale risk against p95 < 300 ms, unmeasured here. | Closing-balance fact per closed day (derived, re-derivable) or a SQL window limited to open credit; needs a re-derivation check per the file's own note. |
| BE-17 | S3 | KNOWN-STILL-OPEN (F-36) | Refresh token is never rotated and lives 180 days; no way to list devices | `auth/routes.ts:36-38,331-366`; the only device route is revoke by id (`:375`), and a new handset does not know the lost handset's `deviceId` (no list route anywhere: `grep devices apps/api/src` shows only revoke). | The "revoke the lost phone from the new one" flow described at `auth/routes.ts:368-374` cannot be completed by a user; a stolen refresh token is good for six months. | `GET /v1/auth/devices` (shop's own devices) and rotate-on-use refresh with reuse detection. |
| BE-18 | S3 | NEW | Account creation is three unwrapped steps | `auth/routes.ts:265-284`: `createShopAndUser` (two separate INSERTs, `db/postgres.ts:317-325`) then `recordConsent`, each its own statement, no transaction. | A failure between them leaves a shop with no user, or a user with no consent row; a retry finds the user and never records the consent, a DPDP evidence gap. | One transaction (`reserved`/`transaction` already exist) for shop, user and consent. |
| BE-19 | S3 | NEW | `rate_events` is never pruned | `rate-limit/store.ts:239` `prune()` defined; `grep prune apps/api/src` shows no caller. | Unbounded table growth; every OTP request does an indexed count over it. | Call from the purge job or a daily cron. |
| BE-20 | S3 | KNOWN-STILL-OPEN (F-29, F-32, F-33) | Consent copy, SIM-swap hold, access log | `dpdp/routes.ts:86` still lists the sign-in code under the optional `sms_reminders`; `grep -ri cooling apps/api/src` empty; `app.ts:139` logger level `warn` default, no access record. | As recorded in DEFECTS. Also `consent` route defaults locale to `'en'` (`dpdp/routes.ts:167`) rather than the user's. | As in DEFECTS. |
| BE-21 | S4 | NEW | `HEAD /health` is not public | `app.ts:102` allow-list has only `GET /health`; Fastify exposes a HEAD for GET routes. | A load balancer using HEAD gets 401. | Add `HEAD /health`. |
| BE-22 | S4 | NEW | Money inputs have no upper bound in the schema | `sync/routes.ts:87,126,158,219-220` `amount: {type:'integer', minimum:0}`, no `maximum`; only `assertPaise` (safe-integer) stops it. | An entry of ~9e15 passes, then `sum`/`add` in the read routes throws `MoneyError` for that shop's every read (500s). Self-inflicted only, but unbounded. | Add a sane `maximum` in the schema (a number the founder picks) and in the parsers. |

## Known findings re-verified (API area)

| Known item | Status | Evidence |
|---|---|---|
| F-24 SMS pumping | KNOWN-NOW-FIXED (consumers wired) with residual in BE-04 | `auth/routes.ts:137-142` |
| F-31 OTP store | KNOWN-STILL-OPEN | BE-02 |
| F-32 SIM-swap hold | KNOWN-STILL-OPEN | BE-20 |
| F-33 access log | KNOWN-STILL-OPEN | BE-20 |
| F-36 refresh rotation | KNOWN-STILL-OPEN | BE-17 |
| F-29 consent scope | KNOWN-STILL-OPEN | BE-20 |
| DV-13 shop name on server | KNOWN-NOW-FIXED | `auth/routes.ts:392-412` `POST /v1/me/shop` |
| S-11 / SEC-10 / parties tenancy | KNOWN-NOW-FIXED in code | `db/postgres.ts:216-220,253,750-760`; untested here (Postgres down) |
| SEC-01 RLS inert (API never sets `swafto.shop_id`) | KNOWN-STILL-OPEN | `db/postgres.ts:735-737` comment; `grep swafto.shop_id apps/api/src` finds no setter |

## Checks that came back clean

- **Tenancy (S-11):** `grep` for `shop`/`shopId` across `req.query`, `req.body`, `req.params`, headers in `apps/api/src`: none. Every route takes the shop from `shopOf(req)` or `req.claims.shop`; the body schemas are `additionalProperties:false` and Ajv is set to `removeAdditional:false, coerceTypes:false` (`app.ts:132`). `/v1/auth/devices/:id/revoke` checks `device.shopId === claims.shop` and 404s otherwise.
- **Auth coverage:** allow-list, fail-closed (`app.ts:90-111`); every non-public route falls through to the Bearer check. Access vs refresh `typ` is checked, HMAC compare is constant-time, device revocation is checked per request (`app.ts:204`).
- **OTP lifecycle:** HMAC-stored, 5 attempts then cleared (`auth/routes.ts:239-243`), single use (`:246`), expiry checked (`:231`), identical response for known/unknown numbers, consent required before first account (`:259`). Verify is rate-limited by phone.
- **Decisions 2 and 3, server side:** consistent. Adjustment type is an enum in the route schema (`sync/routes.ts:125`), re-parsed by the engine's `parseAdjustment` (`:599`) and CHECK-constrained in the DB (`0001_init.postgres.up.sql:165`); no free text. UPI figure = sum of confirmed receipts (`engine upi.ts:95-121`), confirmations are only accepted for a UPI-mode receipt of the same day (`db/postgres.ts:524-529`), and the cash equation adds only cash-mode lines plus cash-effect adjustments (`primary.ts:150-205`). The review-document "UPI Sale in Cash Received" defect is NOT reproduced (no UPI line in expected cash). Day facts are frozen by trigger on a closed day.
- **Money:** `check:money` passes; read routes use `subtract`, `computePrimary` etc; no bare arithmetic on money in `apps/api/src`. Amounts are bound parameters; BIGINT is read back as text and re-asserted (`db/postgres.ts:87-91`).
- **SQL:** every value is a bound parameter; the only concatenation is a closed union of table names (`db/postgres.ts:779`).
- **DPDP routes:** consent (grant and withdraw on one endpoint, append-only, `account_and_ledger` withdrawal returns 409 pointing at erase), consents with derived `current`, export, erase (confirm word, 30-day grace, sign-in cancels), web deletion by SMS under a separate OTP namespace: all present and coherent. Gaps are BE-05, BE-06, BE-18, BE-20.
- **Closed-day surfacing:** sync reports a closed-day refusal as a per-row `rejected` entry inside a 200 (by design, see `sync/routes.ts:643-650`); the single-day close route uses 409/422/404. No 5xx on that path. The one defect is BE-01.

## Route inventory (schema and limits)

Global: JSON-only 415 guard on non-GET (`app.ts:178`), `bodyLimit` 1 MiB (`app.ts:121`), no CORS by design.

| Route | Auth | Schema |
|---|---|---|
| GET /health | public | none needed |
| POST /v1/auth/otp/request | public | body strict; phone 8-16 chars plus India-mobile regex in handler |
| POST /v1/auth/otp/verify | public | body strict; code 4-10 |
| POST /v1/auth/refresh | public | body strict |
| POST /v1/auth/devices/:id/revoke | token | **no params schema** (BE-13) |
| POST /v1/me/shop | token | body strict |
| POST /v1/sync/push | token | body strict, per-array caps (`PUSH_MAX_ITEMS`), query empty; no `maximum` on amounts (BE-22) |
| GET /v1/days/:date/summary | token | query empty; date checked in handler |
| GET /v1/parties/outstanding | token | query strict |
| POST /v1/parties/:id/redact | token | **no schema** (BE-13) |
| GET /v1/parties/:id/export | token | **no schema**; lookup is by list-find, so non-UUID is a clean 404 |
| GET /v1/alerts | token | query empty |
| POST /v1/days/:date/close | token | body strict; **no params or query schema** |
| GET /v1/reports | token | query strict (but see BE-07) |
| GET /v1/legal/notice, GET /v1/me/grievance | notice public, grievance token | none |
| POST /v1/me/consent | token | body strict |
| GET /v1/me/consents, GET /v1/me/export | token | none |
| POST /v1/me/erase | token | body strict, `confirm` enum |
| POST /v1/me/erase/cancel | token | none |
| POST /v1/deletion/request, /confirm | public | body strict; no per-IP limit, per-phone only |
| GET /v1/billing/entitlement, POST /v1/billing/preview, POST /v1/billing/play/verify | token | strict |
| POST /v1/billing/play/rtdn | Google OIDC checked in handler | body loose by design |
| web pages (`web.ts`) | public | static |

## What I did not cover

- Any behaviour that needs a live Postgres: triggers, tenancy, purge, repo equivalence, the BE-01 replay. Docker was down, so BE-01 is read from the SQL and the trigger text and should be reproduced before the fix.
- Load and latency: no p95 or concurrency measurement; BE-15 and BE-16 are structural, not measured.
- `billing/google.ts` OIDC verification internals and key caching; `billing/entitlement.ts` maths.
- `rate-limit/store.ts` internals beyond the call sites (the file matches as binary under grep, so it was not read line by line).
- `packages/formula-engine` vector-level correctness (the 77-vector corpus passed inside the 544 package tests, not reviewed independently) and `packages/schema` beyond the migration constraints cited.
- Infra: TLS, security groups, secrets handling in `infra/` and `aws/` (other auditors).
- The mobile client's handling of `rejected` beyond the lines cited.
