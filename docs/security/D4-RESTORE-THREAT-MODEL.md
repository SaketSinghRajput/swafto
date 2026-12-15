# D4 restore: threat model (STRIDE)

Scope: `GET /v1/sync/pull`, the read-only endpoint a fresh install uses to pull the
session shop's book, and the client `restoreBook()` that applies it. Written before
the code; each row names its test.

**Asset:** one shop's complete financial record and its customers' names and phones.
**Trust boundary:** the access token. The shop is `shopOf(req)` from the token claims
and nothing else (S-11). The endpoint takes `kind`, `after`, `limit` only.

| # | STRIDE | Threat | Mitigation | Test |
|---|---|---|---|---|
| 1 | Information disclosure (IDOR) | A caller reads another shop's book by sending a shop id in query, body, path or headers | No route parameter names a shop. The query schema has `additionalProperties: false`, so a `shopId` is a 400, not ignored. Every repo read has `shop_id = $shop` in its predicate. A cursor is a key within the session shop's rows, so a foreign row id as `after` reveals nothing | `pull.spec`: "a second shop's session reads only its own rows, with ids in query, body and headers"; "shopId in the query is refused" |
| 2 | Spoofing | Stolen or guessed access token (or a SIM-swapped OTP) restores the whole book to an attacker's phone | Same trust as every other read route: short-lived token, OTP rate limited per phone and per device (F-24), a revoked device's token refused, and the pull is per-shop rate limited (`hooks.read`). Residual: a fully compromised session can read the book, as it can through `/v1/reports` and the export; the sign-in is the control, not this endpoint | `pull.spec`: "no session is 401" |
| 3 | Information disclosure (enumeration) | Probing ids or cursors to learn whether a row exists in another shop | Rows come only from a shop-scoped listing; there is no get-by-id. A malformed cursor is 400 for everyone, and a well-formed foreign cursor behaves exactly like an unknown one | `pull.spec`: "a foreign row id as cursor gives the same answer as an unknown one" |
| 4 | Tampering / replay | A captured pull request replayed, or a restore re-run | The endpoint is read-only, so replay changes nothing on the server. The client applies rows insert-if-absent by id, so a re-run page makes no duplicate and never overwrites a local row (D1) | `restore.spec`: "running restore twice makes no duplicates"; "an interrupted restore resumes" |
| 5 | Denial of service | One request returns an unbounded book, or the client loads it all at once on a Rs 7,000 phone | `limit` capped at 200 by the schema (a larger value is a 400, not silently clamped); one kind per request; keyset pagination (no OFFSET); per-shop read bucket | `pull.spec`: "limit above the cap is refused", "pages are bounded and chain to the end" |
| 6 | Tampering (local data) | Restore overwrites an unsynced local entry, or replaces a day the phone already has | Insert-if-absent for every kind; a local day is never replaced; local outbox rows untouched; restored rows are not queued for push (the server has them) | `restore.spec`: "existing local unsynced entries survive" |
| 7 | Information disclosure (logs) | Names, phones or amounts end up in logs | The handler adds no log line and no error carries row data | `pull.spec`: "logs contain no row content" |
| 8 | Repudiation | Who restored a book, and when | The existing request log carries route, status and the shop/device from the auth hook. The pull writes nothing to the ledger | existing request-log tests |
| 9 | Elevation of privilege | Pulling a shop under deletion or erased | Erased shops have no rows (purge). A shop in the deletion grace period is still the owner's book and may be restored | existing auth tests |

**Not covered, said plainly:** if the OTP channel itself is compromised, restore hands
over the book. That is the existing sign-in risk, made more valuable to an attacker by
this endpoint.
