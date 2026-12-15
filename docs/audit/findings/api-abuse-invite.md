# API abuse test: invite-mode auth and the demo login

Tester: Api Abuse Tester (QA & Reliability) · 2026-11-20 · LOCAL only, in-process Fastify (`app.inject`), in-memory repo/OTP store/limiter, synthetic numbers. No network, no production, no source modified, no `prove:verifiers`.

Scope: `POST /v1/auth/otp/request`, `POST /v1/auth/otp/verify`, `POST /v1/deletion/request` (and `/confirm` for namespace separation) with `AUTH_MODE=invite`, plus the demo login. Read: `docs/auth/INVITE-CODES.md`, `apps/api/src/auth/{routes,otp-flow,phone}.ts`, `apps/api/src/dpdp/routes.ts`, `apps/api/src/app.ts` (error handler, Ajv options).

Tests: `apps/api/test/abuse-invite.spec.ts`, 223 tests, all asserting the safe behaviour. 223 pass. Run: `npx vitest run apps/api/test/abuse-invite.spec.ts`.

## Verdict

No Critical, High or Medium finding. The surface holds. Three Low/Informational items below. One test-suite stability note (section "Open").

## What was proven (each is a passing test)

| Area | Result |
|---|---|
| Mass assignment | `kind`, `purpose`, `shopId`, `mode`, `authMode`, `role`, `userId`, `demo`, `paused`, `hash`, `attempts`, `expiresAt`, `sub`, `shop`, `deviceId` as extra top-level fields on request, verify and deletion: **400**, never stripped into a 2xx (Ajv `removeAdditional:false`, `additionalProperties:false`). Nested extras in `device` and `consent`: 400. On verify the 400 happens before the attempt ticket, so the stored row keeps `kind` and `attempts=0`. `__proto__`/`constructor` keys: 400, `Object.prototype` untouched. Query string and headers (`x-forwarded-for`, `x-auth-mode`, `x-shop-id`, `x-request-id`) change nothing. |
| `kind`/`purpose` source | Only the stored `otp_pending` row decides purpose. `invite_new` on an existing account and `invite_recovery` on none: plain 401 `{"error":"code_invalid"}`, no tokens, no shop id or kind in the body, no account created. |
| Wrong types | null/array/string/number/boolean bodies; phone, code, language, device, consent, shopName, deviceId as number/null/array/object/boolean: all clean 4xx. Arrays of valid bodies and `{ "$ne": "" }` objects: 400. |
| Oversize | 1 MB `phone`, `code`, `shopName`, `noticeVersion`: 400 (schema maxLength). 2 MB body: 413. 50k-deep nested JSON: clean 4xx, no hang or 5xx. |
| Malformed JSON | truncated, empty, single quotes, trailing garbage, NUL: clean 400, input not echoed. Duplicate keys: last value validated. |
| Code shapes | `""`, one, three and eleven digits: 400, no attempt spent. 4 to 10 chars that are wrong (six, seven, nine and ten digits, spaces, dash, tab, newline, full-width, Arabic-Indic, Devanagari and Odia digits, zero-width space, letters, `0x`, exponent, sign, SQL text): plain 401 or 400, never signs in, never 5xx; the real code still works afterwards. Leading zeros are compared as a string (`00001234` works, `1234` and `0001234` do not). Code as number, array, object, boolean, NUL: 400. |
| Phone formats | Eight valid spellings of one number all resolve to the same account and give the same invite reply. 23 invalid forms (trailing newline/NUL, tab, `++`, full-width, Arabic-Indic and Devanagari digits, bad leading digit, other country code, letters, brackets, dots, two numbers, percent-encoded, homoglyph plus, RTL override, SQL text, `delete:` prefix): 400 on request and verify, same error, input not echoed. `delete:<phone>` cannot be reached through verify. |
| Content-type confusion | text/plain, form-urlencoded, xml, text/xml, multipart, octet-stream, json-patch, text/json, empty, gibberish: 4xx (415/400) on request, verify and deletion, never 202, never a session, attempt not spent. XXE payload not parsed or echoed. Form body with the right field names is not read as JSON. `charset=utf-8` works; `charset=utf-16` and BOM-prefixed JSON are not a 5xx. |
| Method tampering | GET/PUT/DELETE/PATCH/HEAD/OPTIONS on the three routes give exactly the status and body a non-existent path gives (401/415): no route oracle, no stack. |
| Byte-identical request reply | 14 numbers (no account, account, live invite, live recovery invite, expired invite, burned invite, demo, edge digits) x 3 languages: one identical status, body and header set (minus `date`, request id). Body is exactly `{"sent":false,"mode":"invite","digits":8}`. No SMS sent. 150 repeats never rate-limit or vary. A request leaves a live invite byte-unchanged and spends no verify budget. |
| Deletion in invite mode | Constant `202 {"sent":false,"mode":"invite","paused":true}` for every number and language, no `delete:` row, no SMS, account untouched after 20 requests, a live invite untouched. All bad bodies, extra fields (`kind`, `purpose`, `shopId`, `mode`, `paused`, `confirm`, `code`) and content types: clean 4xx. Invalid phone gives the same 400 body as sign-in. A sign-in invite cannot satisfy `/v1/deletion/confirm`, and a `delete:` row cannot sign in. |
| Demo login | Request reply identical to any number. Lookalike numbers do not sign in. Wrong codes of every shape: the same bare 401 as a wrong invite code. Extra fields: 400. After 5 wrong guesses the right code is the same bare 401 (no lock hint, no 429). Log shows masked number only, never the code or full number. |
| Error hygiene | Across the whole corpus on all three routes: no stack, file path, SQL text, driver text, signing key, 64-hex string or submitted marker in any body; no `x-powered-by`/framework header. 4xx bodies contain only `error`, `message`, `requestId`, `retryAfterSeconds`. `requestId` is a server-minted UUID; an attacker `X-Request-Id` never appears. No 5xx anywhere. Logs for failed validation hold no full phone number. |

## Findings

### F-1 · Low · A code typed or pasted with the CLI's grouping (`4821 0937`) is a 401 and spends one of the five attempts

The CLI and the docs show the code grouped `4821 0937`. The server hashes the raw string, so a code with a space or dash inside (length 9, within the schema's 4 to 10) is a wrong guess: 401, one attempt burned, and five such tries kill the invite. The in-app keypad is digits only, so this needs a paste (for example from WhatsApp) into a field that accepts it. Mobile was out of scope, so whether the field strips spaces is **unverified**.

- Evidence: `abuse-invite.spec.ts`, "grouped with a space, as the CLI prints it" and "grouped with a dash" (401, row stays, real code works after).
- Not a security defect: failing closed is correct, and the phone normaliser's rule is that the server does not repair input.
- Suggested fix (choose one, CTO decision): (a) mobile strips whitespace and dashes from the code before send; or (b) the server rejects a non-digit code with 400 before the ticket, so a typo costs no attempt (a schema `pattern: '^[0-9]{4,10}$'` on `code`). (b) also saves a burned invite from any non-digit junk. Both are consistent with the "no repair" stance.

### F-2 · Low / Informational · Two different 400 shapes, and the schema ones disclose field names and limits

A bad phone shape gives `{"error":"invalid_phone","message":"Enter a valid ..."}`. A schema violation gives `{"error":"FST_ERR_VALIDATION","message":"body/phone must NOT have more than 16 characters","requestId":...}` (Ajv text: property paths, limits, "must NOT have additional properties", enum names). This is not a membership oracle (it depends only on the shape of the request, identically for every number) and the contract is public in the app. It does mean an app handling errors by `error` value sees an internal library code, and an attacker gets the exact schema for free.

- Evidence: BAD_BODIES cases in the spec (the test accepts both shapes and checks only that nothing internal leaks).
- Suggested fix: map `FST_ERR_VALIDATION` to `{error:"invalid_input", message:"the request is not valid", requestId}` in the error handler, without the Ajv text. Low priority.

### F-3 · Informational · Invite-mode request has no limiter at all

By design (no DB read, constant reply) 150 requests per number never 429. Cost per request is a JSON parse and a regex, bounded by the 1 MiB body limit and the global request timeouts. Not exploitable for SMS spend (nothing sends) or invite burning (nothing is written). Worth a note only because `verifyPerIp` protects verify while request relies on the edge for volumetric abuse. No action needed beyond the ALB/WAF rate rule already planned. Load testing was not done (not authorised in this scope).

## Observations, not findings

- JSON with a UTF-8 BOM is accepted and treated as the same body (Fastify's parser). Harmless.
- A trailing space in a phone is a separator by design (`phone.ts`), so `9999900001 ` is the demo number. Documented behaviour, not a bypass.
- Method tampering on a route returns 401/415, the same as a non-existent path. Good (no route oracle).

## Open

- **Test stability:** in two of about ten full-file runs a handful of tests failed that pass on rerun, once seven tests saw `sent:true` (SMS mode) on a harness built with `authMode:'invite'`, once the demo-lockout test failed. Each run after that was 223/223, ten consecutive clean runs, and a single test passes 6/6 in isolation. I could not reproduce it and did not find a nondeterministic source in the spec (time is fixed at T0, every test builds its own deps). The file on disk also changed between two of my reads while another process was active in the tree, so I suspect concurrent edits to `apps/api/src` from another agent, not a flake in the test. **Unverified.** If it recurs on a quiet tree, treat it as a real bug in either `deps.authMode` wiring or the limiter state and open a ticket.
- Not tested here (out of scope or needs Postgres): the CLI, `invite_audit` triggers, `purge-due`, concurrent double-submit under real Postgres (`invite-cli.spec.ts` and `auth-otp-pg.spec.ts` own those), timing medians (RT-INV-3), and `TRUST_PROXY` (RT-INV-12).

## Evidence paths

- `D:\SWAFTO\code base\apps\api\test\abuse-invite.spec.ts` (223 tests)
- `D:\SWAFTO\code base\docs\audit\findings\api-abuse-invite.md` (this file)

## Approvals needed

None for what was done. Any load/timing run (RT-INV-1/3) stays staging-only and needs Saket's go-ahead.
