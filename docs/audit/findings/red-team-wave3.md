# Red team, Wave 3 (`85eb766..1ec132a`)

**Verdict: Wave 3 is BLOCKED by two new S2 findings (RT-W3-1, RT-W3-2).** Items 1, 2, 5 PASS (with S3/S4 notes), item 3 PASS for what it covers but leaves a gap (RT-W3-1), item 4 FAILS (RT-W3-2), item 6 shows RT-5 reduced, not closed.

Method: in-process and localhost only, no Postgres, nothing written to the repo tree except this file. Where Postgres is the thing being tested I ran the REAL `pgRepo` against a fake connection that records every statement and the shop bound on the connection it ran on; that proves the code's behaviour, not Postgres's. PoCs: `C:\Users\user\AppData\Local\Temp\claude\5ffa23da51200cce\77fbafc9-5e28-4b05-919b-e234edfe3cfb\scratchpad\audit\red-team-wave3\` (`$W3`, files `w1`..`w9`). Node v24.22.3. Figures are in-process, memory repo, indicative of CPU only.

## Findings

| ID | Sev | Title | Evidence | Fix and test |
|---|---|---|---|---|
| **RT-W3-1** | **S2** | `GET /v1/me/export` has no per-shop limit and loads the whole ledger; one user can stall the API for every tenant | `dpdp/routes.ts:233` has no limiter (the read limiter is only on `read/routes.ts` routes). `$W3\w3_limit.mjs` L3: 60 rapid calls, 60 x 200. `w4_export.mjs`: 114 ms and 22.3 MB per call at 100,000 entries; `w5_export_conc.mjs`: 40 concurrent exports blocked the event loop for **5.3 s**. Reaching 100k entries costs about 100 pushes, inside the push limiter (20 burst, 2 / s). On Postgres add the all-tables read and the transient response copies | Put `/v1/me/export` (and `/v1/parties/:id/redact`, which also evicts the shop's memo) under a per-shop bucket of its own, say 1 per 10 s; stream or paginate the export. Test: 12 back-to-back exports, assert 429 from the 2nd |
| **RT-W3-2** | **S2** | One poisoned row turns an 8-round-trip push into 3010 round trips: the set-INSERT fallback is a cross-tenant pool-starvation lever | `postgres.ts` `appendEntries`: any failure of the set INSERT sends every row of it down `SAVEPOINT / appendWith / RELEASE`. `$W3\w6_push.mjs`, real `pgRepo` over a recording fake: 1000 clean rows -> **8** round trips; 1000 rows with ONE bad row -> **3010** (bulk statement failed 1, 999 inserted, 1 error). The API accepts the poison today: label containing NUL, `createdAt` `XXXXXXXXXXXXXXXXXXXX`, `2026-02-31T08:00:00.000Z` and `99999-01-01T00:00:00.000Z` all return `entriesInserted: 1` (memory twin). Postgres rejects a NUL in `text` (22021) and a malformed `timestamptz`; I could not run Postgres to confirm | One transaction holds one of `max: 10` pool connections for about 3000 sequential statements per push; 20 burst pushes from a single shop occupy the whole pool. Wave 3 made the good path cheap and the bad path about 3x the old per-row cost (the old path was about 1000 statements) | (a) reject NUL and non-ISO timestamps and dates at the schema (`format`/`pattern`), so the poison never reaches the database; (b) on bulk failure bisect the batch (O(log n) statements for one bad row) instead of per row; (c) cap fallback work per push. Test: the same fake with one bad row, assert statements < 100 |
| RT-W3-3 | S3 | A held slow request forces every deploy to the deadline and a non-zero exit | `$W3\w7_shutdown.mjs`: a POST declaring 1000 bytes and sending 10 held the drain; `begin()` resolved `1` at the 1500 ms deadline, server not closed, `closeResources` never ran. The held request is unauthenticated (`/v1/auth/otp/request`) | Deadline holds (item 5 PASS), but an attacker can make each rolling deploy cut in-flight pushes at 25 s. On `begin` close sockets that have not finished a request (`closeAllConnections` after the grace) and keep only requests already handed to a handler |
| RT-W3-4 | S4 | Latent: a promise started inside `inScope` that outlives it runs on a released connection | `$W3\w1_scope.mjs` T3: an unawaited `findDay` created inside the scope, run after COMMIT, executed on the connection by then bound to shop B (`bound` B, `about` A). No route does this today (`read/routes.ts` awaits everything sequentially); RLS would make it read nothing, but it would abort B's transaction | Mark the scope dead when `fn` settles and have `scoped()` ignore a dead store. Test: the T3 rig, assert 0 wrong-scope statements |
| RT-W3-5 | S4 | Erasure does not outlive an in-flight read in memory | `$W3\w2_memo.mjs` M2: steps for the erased shop 0 right after `purgeShop`, **5** after a read that was in flight finishes. Derived balances only, no identifiers, bounded by the LRU | `set()` should refuse a shop whose epoch changed since the read began |
| RT-W3-6 | S4 | Memo memory is about 205 B per step, so the 1,000,000-step cap is about 205 MB, not the documented about 150 MB | `$W3\w2_memo.mjs` M3, measured with `--expose-gc` over 200,000 steps; M4: 1.2M inserts hold 999,856 steps over 2,717 shops | state the real figure or lower `maxTotalSteps` for the instance size |
| RT-W3-7 | S4 | A 429 still costs the body parse and schema validation | `$W3\w9_429cost.mjs`: 179 of 200 pushes were 429, average 3.28 ms each at 365,013 B, because validation runs before any `preHandler`. Same cause as RT-13. Bandwidth-bound, so low | move auth and the limiter to `onRequest` |

## 1. `inScope` and AsyncLocalStorage: PASS

`$W3\w1_scope.mjs`, real `pgRepo`, fake pool where every statement is checked against the shop bound on its connection.
- T1: 600 concurrent scoped tasks over two shops with random latency, plus a foreign-shop read from inside a scope and a nested other-shop scope that calls back into the first shop: 10,430 statements, **0** run under the wrong shop. The "same shop only" test (`cur.shopId === shopId`) holds: a different shop opens its own transaction and never reuses the connection.
- T2: `fn` throws mid-scope, 50 rounds: 0 wrong-scope statements, connection left in no transaction.
- T4: `setTimeout`, `setImmediate`, `nextTick` awaits inside the scope, 200 tasks: 0.
- T3 is the latent hazard (RT-W3-4). Also note, unreachable from any route today: a scope that calls another shop's repo method holds two pool connections, so a few such nesting requests can deadlock a small pool (my first T1 run did, at pool 3).
- The shop id compared is `claims.shop` from the signed token; no request field reaches it.

## 2. Closed-day memo: PASS (S4 notes)

- Cross-shop (M1): two shops, same dates, 1000 vs 7 paise per day, one memo: A 5000 / 5000, B 35 / 35, 10 hits, 0 shadow mismatches. The key carries the shop id, and the date is fixed width, so `date|credit|supplier` cannot collide.
- Stale after redaction or purge: eviction before and after holds except the in-flight race, RT-W3-5.
- Poisoning: a figure can only be wrong if an entry lands in a closed day after a read memoised it, which is the ARCH-09 trigger race. It needs a concurrent push and close by the same shop, so it can only mis-state that shop's own books, and the 1% shadow check catches it. UNVERIFIABLE-NO-PG (the trigger is Postgres only). A day left open is never memoised, so an attacker cannot poison it either, only defeat the memo (see item 6).
- Bounds: shops 5000, steps per shop 4000, total 1,000,000, enforced (M4). RT-W3-6.

## 3. Per-shop limiter: PASS for bypass and starvation, with the RT-W3-1 gap

- One shop, three devices and tokens round-robin, 40 pushes: 20 x 200 then 429 (`w3_limit.mjs` L1); shop B's push meanwhile 200. The bucket key is `shopOf(req)` from the claim, so rotating devices or tokens shares it, and one shop cannot spend another's.
- The read routes share one bucket: 14 mixed reads (summary, alerts, reports, outstanding) -> 10 x 200, 4 x 429 (L2). A new shop's `/close` and `/reports` also 429 at the burst.
- Memory: `ShopLimiter` is an LRU capped at 50,000 shops (a few hundred bytes each); the memo is capped as above. Eviction only loosens a limit, it never blocks. Creating tens of thousands of shops needs OTP-verified accounts, which the Wave 2 ceiling (500 / h for unregistered numbers) throttles.
- Gaps: `/v1/me/export` (RT-W3-1) and RT-W3-7. `/v1/devices` and `/v1/me/consents` are cheap and unlimited.

## 4. Set-based push: FAIL (RT-W3-2)

- Amplification: proved above, 8 vs 3010 round trips.
- Ordering: `out[]` is indexed by input position; the poison at index 500 came back as the error at index 500, length 1000.
- Duplicate ids in one batch: statically handled (`ON CONFLICT DO NOTHING` plus `stored.delete(id)` hands the insert to the first occurrence and the rest re-decide through `appendWith`, which acks an identical row and refuses a different one as `entries_append_only`). My fake cannot reproduce Postgres's dedupe, so this is UNVERIFIABLE-NO-PG.

## 5. Graceful shutdown: PASS (RT-W3-3)

`$W3\w7_shutdown.mjs`, a real listener on localhost: `/ready` 503 during the grace while the listener is still open; a second `begin()` returns the same promise; a stalled body plus a flood of fresh connections during the drain could not extend it, `begin()` resolved 1 at the 1500 ms deadline (1628 ms measured from before `begin`). `server.ts:160` exits with that code, so the deadline holds against a client. If a handler blocks the event loop synchronously (RT-W3-1) the timer cannot fire and only the orchestrator's SIGKILL ends it.

## 6. RT-5 before and after (`w8_rt5.mjs`, memory repo, `GET /v1/days/:date/summary`, 299 earlier days)

| Entries | Wave 1 (`37c9676`) | Wave 2 (`d1c2ffd`) | Wave 3, all days OPEN | Wave 3, days CLOSED, memo warm |
|---|---|---|---|---|
| 40,000 | 109-126 ms | 9-14 ms | 11-24 ms | not measured separately |
| 100,000 | not measured | 35 ms | 30-42 ms | **0 ms** (0-1 ms over five reads), alerts 1 ms |

The Wave 2 figure used the same PoC shape with the window-corrected dates. The memo does what it says for closed days. It does nothing for open days, and a shop can leave up to 367 days open for ever, so the per-shop O(open entries) cost remains; the limiter (10 burst, 1 / s sustained) now bounds how often it can be asked. **RT-5: reduced and bounded per shop, not closed.** The whole-system lever is RT-W3-1.

## Not covered
Real Postgres behaviour (set INSERT failure modes, savepoints, RLS under `inScope`, the trigger race); the load tooling in `tools/load/`; multi-instance limiter behaviour (each instance keeps its own buckets by design).

---

# Round 2 (`26516cd`, diff `e0c93ac..26516cd`)

Same method, no Postgres, tree untouched. New PoCs in `$W3\r2\`: `x1_bisect.mjs` (real `pgRepo` over a recording fake that refuses a set INSERT containing any "bad" id and a one-row INSERT for that id), `x2_export.mjs`, `x3_shutdown.mjs`, `x5_rt5.mjs`, `x6_parse.mjs`; `w1_scope.mjs` and `w2_memo.mjs` re-run unchanged. **Round 2 verdict: Wave 3 PASSES from the red team's side: no open S1 or S2 in scope.** Two S3 residuals and three S4 notes below; every Postgres-specific claim is UNVERIFIABLE-NO-PG.

| ID | Before (`1ec132a`) | After (`26516cd`) | Verdict |
|---|---|---|---|
| RT-W3-2 parse-time validation | NUL label, `XXXXXXXXXXXXXXXXXXXX`, `2026-02-31`, year 99999 all `entriesInserted: 1` | each refused as one row's rejection (`label` / `createdAt`), as are TAB/CR/LF/DEL, year 1999, hour 24, no timezone, a junk `dueDate`; a valid `+05:30` timestamp still accepted | **PASS** |
| RT-W3-2 bisection | 1 bad row in 1000: 3010 statements | 1 bad: **72**; 2 bad: **129**; 20 adjacent bad: 217; 5 or more spread bad rows: **PushTooHard after 234-261 statements** (never more); clean 1000: 8 | **PASS**: worst case about 261 statements, down from 3010 |
| RT-W3-2 duplicate ids | n/a | 999 copies of one good id: 8 statements, 1 inserted; good id + 50 copies with different content: 50 `entries_append_only`; first copy refused at INSERT + 999 copies: 9 statements then PushTooHard; an earlier-in-batch copy of a later row wins, the later one is refused (deterministic first-in-batch); upper-case copy of an id is refused as `entries_append_only` (harmless) | **PASS** (Postgres ON CONFLICT behaviour UNVERIFIABLE-NO-PG) |
| RT-W3-1 heavy bucket and chunked export | 40 concurrent exports: event loop blocked 5.3 s | one shop, 40 concurrent: **2 x 200, 38 x 429**, max loop gap 4 ms; one 100k export 90 ms with a 1 ms gap; 5 big shops x2 concurrent: 2 x 200, 1 x 429, 7 x 503 with `Retry-After: 5`, max gap 47 ms; redact x5 rapid: `404,404,429,429,429` | **PASS** |
| RT-W3-3 shutdown | exit 1 at the deadline, pools not closed | a stalled body plus a connection trickling bytes: forced at the deadline, sockets cut, pools closed once, **exit 0** at +1604 ms; the sequence is `force close, server closed, resources closed`; a second `begin()` is a no-op | **PASS** |
| RT-W3-4 dead scope | stray statement ran on shop B's connection | T3 re-run: **0** wrong-scope statements (the stray opens its own scope); T1 (600 concurrent, 10,430 statements), T2, T4 still 0 | **PASS** |
| RT-W3-5 erasure counter | 5 steps re-filled after purge | M2 re-run: **0** after the in-flight read finished; M1 cross-shop still 5000/5000 and 35/35; cap now 500,000 steps, M3 still about 206 B per step so about 103 MB at the cap | **PASS** |
| RT-5 event loop | summary 30-42 ms at 100k with open days; 0 ms closed | open days unchanged (16 ms at 40k, 20-39 ms at 100k; 10 concurrent reads at 100k took 372 ms wall, bounded by the read burst of 10); closed days memo warm: 10 concurrent reads, 0 ms gap, alerts 0-1 ms | reduced, still linear for open days |

## Residuals

- **RT-W3-8 (S3): PushTooHard has no progress guarantee, so a push with a few unresolvable rows is stuck for ever.** `x1_bisect.mjs`: 5 or more INSERT-time-refused rows spread over 1000, or 26 or more rows naming a day the shop does not have (for example a day refused by the 366-day window), turn the whole push into a 503 and none of the other rows are written. The mobile client treats 503 as retry-with-backoff of the same batch (`net/client.ts:244`, `backoff.ts:42`; it does not split). A crafted batch also reaches the database: `refersToEntryId` random plus `correctsDayId` passes parsing (`x6`: refused only as `entries_refers_fk` by the repo) and fails the set INSERT. The lever hurts only the sender's own sync, not other tenants, and the cost it can impose is now bounded (about 261 statements). Fix: when a cap is hit, write the rows that did resolve and reject the unresolved remainder per row (a non-retryable code), or have the client halve its chunk on that 503.
- **RT-W3-9 (S4): `/v1/me/export` has a process-wide limit of 2 in flight.** `x2`: with four other shops exporting at the same instant, a legitimate export was refused 3 of 3 (503 with `Retry-After: 5`, so a retry succeeds). Per-shop bucket keeps one shop from holding slots (about 1 per 10 s each), so keeping both slots busy needs many accounts. The DPDP access path is delayed, not blocked.
- **RT-W3-10 (S4): a client-triggered error stack is logged per row.** `correctsDayId: "2026-13-45"` is rejected generically as `entry` and writes an error-level log with a stack for each row (`x6`); 1000 such rows per push at 2 pushes per second is a log flood. Validate the date at the schema, or log once per push.
- Poisoning of the closed-day memo: the sampled shadow check was removed in this round; the ARCH-09 hole is now meant to be closed by `FOR SHARE` in the day-state triggers (migration 0003). UNVERIFIABLE-NO-PG, and only ever affects the shop's own books.
