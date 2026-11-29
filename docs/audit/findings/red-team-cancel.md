# Red team: "Cancel this entry" (business logic and money)

Scope: LOCAL code only, in-process Fastify app over the memory repo and over `pgRepo` on a real Postgres
(`swafto_test`, 55432), concurrent requests on a pool. Nothing touched api.rohinova.com. No source modified.
Tests: `apps/api/test/redteam-cancel.spec.ts` (137 tests: 120 pass, 17 fail; every failure is a finding below and
fails identically on memory and Postgres). The failing tests assert the secure behaviour, so the suite is red until
the fixes land. Mobile (`apps/mobile`) was not reviewed.

## Verdict

The cancel itself is sound. The sync route plus the engine refuse every attack aimed at the cancel row:
cross-shop target (indistinguishable from an unknown id, no oracle), closed day (D7), other day, double cancel
(sequential, same batch, 6-way concurrent: exactly one row), cancel of a cancel (alone and chained), every
mismatch of amount/mode/section/party/due date/link, UPI sale cancelled in cash mode (drawer unmoved, D2),
withdrawal cancel (profit unmoved, D3), event legs, an entry with a return or correction, float / negative /
over-cap / hostile paise, a 1000-row push, 1001-row 400, and replay idempotency (including replay after the day
closed). A differential test over 13 section/mode combinations shows summary, reports, outstanding credit and
supplier, alerts and day-close expected cash equal a shop that never entered the mistake.

The holes are on the OTHER side of the pair: nothing stops a return, a correction or a refund from being attached
to an entry that is cancelled, and the two checks are not serialised.

No S1 found. D1 held (nothing edited or deleted).

| ID | Sev | Title |
|---|---|---|
| RT-C1 | S2 | A return / refund can be recorded against a cancelled sale or against its cancel row |
| RT-C2 | S3 | Cancel vs return of the same sale is a TOCTOU: both land (verified on Postgres) |
| RT-C4 | S3 | A cancel listed before its target in a push is permanently rejected, the sale stays live |
| RT-C3 | S4 | A correction can point at a cancelled entry or at the cancel row |
| RT-C5 | S4 | A push of cancels costs 3 repository round trips per row (ARCH-08 regression) |
| RT-C6 | S4 | The store enforces none of the cancel rules; the route is the only guard |

## RT-C1 (S2) Return or refund against a cancelled sale

- Where: `apps/api/src/sync/routes.ts:737-762` (event-leg loop calls `assertLegFits`), `packages/formula-engine/src/returns.ts:185-234`
  (`assertLegFits` has no notion of a cancel). The cancel-side check (`routes.ts:680-687`, `cancel.ts:75`) only runs in
  the direction cancel-after-return.
- Repro (tests `RT-C1 ...`, 3 tests x 2 engines): push `[sale 100000, cancel of sale]`, then push a `sales_return`
  of 40000 with `refersToEntryId = sale.id` (or `= cancel.id`): `entriesInserted: 1, rejected: []`. Measured on the
  day summary afterwards: `p4NetSales = -40000`, `estimatedProfit = -40000` for a day whose only sale is cancelled.
  Add a `refund_paid` cash leg of 100000 and `p3ExpectedCashBalance = -100000`.
- Impact: `liveEntries` drops the sale and the cancel row but not the return that points at them, so the day shows
  net sales below zero and a refund paid out of a drawer for a sale that never counted. Reachable by a replayed or
  crafted push and by any client that does not mirror the check. Shop-local (no cross-tenant effect), silently wrong
  money in the shopkeeper's own close.
- Fix: in the leg loop, after `findEntry`, refuse (`target_cancelled`) when `target.cancelsEntryId !== undefined` or
  `await repo.entryCancelling(shopId, targetId)` is non-null; thread that into `assertLegFits(leg, target, siblings, cancelledBy)` so
  the phone runs the same rule. Back it in the database (see RT-C2/RT-C6) so no other writer can bypass it.
- Regression test: the three `RT-C1` tests.

## RT-C2 (S3) TOCTOU between cancel and return

- Where: `routes.ts:665-688` reads referrers then `appendEntries` (`:711`); the event path reads the target then
  `appendEvent` (`:755`, and the existing `ponytail:` comment at `:753` admits it is not serialised). Nothing in
  Postgres ties the two: the composite FKs take only a KEY SHARE lock.
- Repro (test `RT-C2`, 12 sale/cancel/return triples pushed with `Promise.all`, both orders): both rows
  landed in 6 of 12 on the memory twin and 12 of 12 on Postgres (pool, separate connections).
- Impact: same corrupt figures as RT-C1, produced by a double-tap or a retry racing a screen, not only by a crafted push.
- Fix: serialise per target in the database. A BEFORE INSERT trigger on `entries` for rows with `cancels_entry_id`
  or `refers_to_entry_id`: `PERFORM 1 FROM entries WHERE shop_id = NEW.shop_id AND id = <target> FOR UPDATE;` (conflicts
  with the FK's KEY SHARE, so the two inserts queue), then raise if the other relationship exists (cancel: any row
  refers to the target; refers-to: the target is a cancel row or has a cancel row). Emit it from `spec.ts` for both
  engines (SQLite is single-writer, so the check alone suffices). Map the new error name in `PUBLIC_REFUSALS`.
- Regression test: `RT-C2`.

## RT-C4 (S3) Cancel before its target in one push

- Where: `routes.ts:676-679` looks for the target in `queue` (rows ABOVE it only) or the store, else
  `cancel_target_missing`.
- Repro (test `RT-C4`): `entries: [cancel, sale]` gives `rejected: [cancel_target_missing]`, the sale lands live, and
  the day shows the sale. Replaying the identical push then accepts the cancel: the same bytes give a different
  outcome, and a client that treats `rejected` as final loses the cancel for good.
- Impact: a shopkeeper's cancelled sale is counted. Needs an outbox that is not strictly target-first (clock skew,
  sort by time, a partly applied batch); the mobile half decides how likely, and was not reviewed.
- Fix: two passes in the route: queue every non-cancel row first, then validate cancel rows against `queue` plus the store.
  Keep `cancel_target_missing` for a target that is in neither, and document it as retryable (the phone must not
  drop it as it does a permanent refusal) without letting it become an oracle (the message for a foreign id and an unknown id must stay identical, as tested).
- Regression test: `RT-C4`.

## RT-C3 (S4) Correction of a cancelled entry

- Where: the plain-row path accepts any `refersToEntryId` with `correctsDayId` (FK only).
- Repro (test `RT-C3`): cancel a sale on day D, then push a row on D+1 with `correctsDayId = D`,
  `refersToEntryId = sale.id` (or the cancel row): inserted.
- Impact: low, a correction adds an arbitrary positive amount anyway, so it is no new capability; but it records a
  "correction of" something that no longer exists and re-adds a cancelled figure under a different label.
- Fix: same check as RT-C1 on any row that carries `refersToEntryId`, in the route and in the trigger.

## RT-C5 (S4) Round trips per cancel row

- Where: `routes.ts:676`, `:681`, `:686` run up to three awaited queries per cancel row, inside the loop, before
  the single `appendEntries`. Plain rows were made O(1) by ARCH-08 (`push-roundtrips.spec.ts`).
- Repro (test `RT-C5`): a push of 500 cancels makes 1500 repository calls (counted on the memory twin; on Postgres
  each is a statement) against a budget of 10. A push cap is 1000 rows, so about 3000 sequential statements from one request, and `entriesReferringTo`/`entryCancelling` are not in the push round-trip fake.
- Impact: availability and latency under a large offline backlog; per-shop rate limits bound it but each request is expensive.
- Fix: batch lookups once per push: `findEntries(ids)`, `entriesReferringToAny(ids)`, `entriesCancellingAny(ids)` (3 statements total), then decide per row in memory.
- Regression test: `RT-C5`; add the three methods to the round-trip fake.

## RT-C6 (S4) Rules live only in the route

- Where: migration `0006_cancel_entry.postgres.up.sql` and `memory.ts:144-153`. Constraints present: FK, self, plain, once.
- Repro (tests `RT-C6`, 2 x 2): at repository level a cancel row on a different day from its target, a cancel of a cancel, and a cancel of a return leg are all accepted.
- Impact: none through the API today. `liveEntries` is applied per day (`read/routes.ts:57-65,201,583`), so a cancel row on another day than its target silently cancels nothing and the target stays live; any future writer (import, restore, admin SQL) would hit it.
- Fix: one trigger (both engines) beside the RT-C2 trigger: `NEW.day_id = target.day_id`, target has no `cancels_entry_id`, target is not an event section.
- Regression test: `RT-C6`.

## Noted, not findings

- Cancelling a credit sale after part of it was collected leaves `creditOutstanding` negative (arithmetic is honest; EX-13 already records the same tension for credit notes). Decide whether the app should refuse it or label it.
- `entries_cancel_plain_ck` is not in `PUBLIC_REFUSALS` (`routes.ts:226-252`), so that violation reports as generic `refused`. Unreachable through the route today.
- The party export keeps both rows by design (`read/routes.ts` export); item lines and UPI confirmations can still be attached to a cancelled sale, harmless because every figure filters through `liveEntries`.
- Not covered: the mobile half and `apps/mobile` (a designer is editing it); `prove:verifiers` not run as instructed.

## Retest status (round 1)

Superseded by the retest below.

## RETEST (round 2): the fixes attacked

Scope: LOCAL only. Memory twin plus real Postgres 17.12 (55432) and 18.3 (55433, started and stopped). No source
modified. `apps/mobile` not touched; its sync code was only read. New tests: `apps/api/test/redteam-cancel-retest.spec.ts`
(57 tests). Results: `redteam-cancel.spec.ts` 137/137 green on 17.12 and 18.3. The retest file is 56/57 green on
both; the one red test is RT2-1 below (memory twin only; Postgres is correct). `check:money` passes with the new file.

| ID | Retest verdict |
|---|---|
| RT-C1 | CLOSED. Return, refund leg and correction against a cancelled sale or its cancel row are refused (route and trigger). Same-push [sale, cancel, correction] and [sale, cancel, return] in all three orders: never both. Store-only single statement and `appendEvent` also hold. |
| RT-C2 | CLOSED. 16 rounds cancel vs correction, 10 rounds cancel vs return vs correction (3-way), 10 rounds of 3 simultaneous cancels under different ids, on the pool: zero violations, exactly one cancel each. No advisory lock left in `pg_locks` afterwards. |
| RT-C3 | CLOSED. A correction at the cancel row, in the same push, is not stored. |
| RT-C4 | CLOSED. [cancel, sale] lands. No cycle can be stored: [cancel-of-cancel, cancel, sale] stores the first cancel only; the replay of the second then gets the permanent `cancel_of_cancel`, not a retry. Same id twice, two cancels of one target, self-cancel, id colliding with another shop's entry: all one row or none, replay idempotent. |
| RT-C5 | CLOSED. 1000 cancels of nonexistent targets cost at most 14 repository calls per push (measured by a counting proxy), replaying 5 times stays flat; 300 corrections at cancelled targets also O(1). |
| RT-C6 | CLOSED. The trigger and its SQLite twins hold at repository level, in one statement, and in either insert order. |

Bypass attempts that did NOT work (so the fix is real): advisory-lock scope (transaction-scoped, key hashes
`shop_id:target`, so one shop can neither take nor block another shop's key; two shops pushing 50 cancels each at once
never wait, shop B naming shop A's targets cancels nothing); release on error (no residue after refusals); a cancel row
used to smuggle a party; `cancel_target_missing` as a loop (the phone parks any rejected row and asks once per launch, so
no tight loop; the foreign-id and unknown-id answers stay identical); totals differential over UPI sale, withdrawal and
cash sale cancels equals the shop that never entered them (D2/D3); a cancel into a closed day (D7); replay adds no row.

Party-kind enforcement: every non-event section x {customer, supplier, nobody} behaves as `partyRule`/`partyKindFor`
say (a wrong kind is `party_kind_mismatch`, a missing required party is refused, sections that name nobody refuse any
party); return and refund legs naming a supplier are refused and take the whole event down; a party pushed in the same
request is judged by its stored kind; a cross-shop customer or supplier id is answered exactly like an unknown id
(field `entries_party_fk`, the message echoes only the id the caller sent); a redacted (erased) customer keeps its kind.

### New findings

| ID | Sev | Title |
|---|---|---|
| RT2-1 | S4 | Memory repo lets a re-pushed party id change its `kind`; Postgres ignores the change (twin divergence) |
| RT2-2 | S4 | Reversed-order pushes of one shop can deadlock on the per-target advisory locks (503, retryable) |

- RT2-1. `apps/api/src/db/memory.ts:551` `parties.set(party.id, { ...party, shopId })` overwrites `kind`; the Postgres upsert (`postgres.ts:1255`) updates only name, phone and due days. Repro: test `a kind flip` (memory red, pg green). Impact: none in production (Postgres), but every route test runs on the memory twin, so a kind-based rule is tested against a store that can be talked out of it, and a customer re-pushed as a supplier would move its credit into the other book there. Fix: in the memory `upsertParty`, keep `existing.kind` (and refuse a different one with a `parties_tenancy`-style error), matching Postgres.
- RT2-2. The bulk INSERT takes `pg_advisory_xact_lock` per row in row order inside one transaction; two pushes over the same targets in opposite orders (120 targets each) deadlocked (`40P01`, first attempt 503, retry 200, converged, nothing lost, no per-row refusal). `isInfraError` already maps 40P01 to a retryable 503, so this is safe-failing and needs two devices of one shop. Fix: acquire the locks sorted (sort the batch by target id before INSERT, or take `pg_advisory_xact_lock` for the sorted distinct targets once at the top of `appendEntries`).

### Noted, not findings

- The advisory locks of one push are held to the end of that push's transaction (up to 1000 per push) in the shared lock table. Ten concurrent 900-target pushes did not exhaust it on a default `max_locks_per_transaction=64`, `max_connections=100` container; production settings were not measured, so confirm they leave headroom if pushes can be concurrent across many shops.
- A redacted party (name cleared, kind kept) still accepts new entries; unchanged from before, flagged for the DPDP owner.
- A raw return row listed beside a cancel of its sale makes the cancel `has_linked_entries` even if that return is itself refused (own-shop self-inconvenience only).

## Retest status

Round 2 complete. RT-C1..C6 CLOSED. Open: RT2-1 (S4), RT2-2 (S4). No S1-S3 outstanding.
