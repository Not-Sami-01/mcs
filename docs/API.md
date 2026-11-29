# API — Routes, Actions and Endpoints

> **Status:** planned. Update in the same commit as any route change. Every route lists its audience, validation, rate limit and what it must never return.
> Payload provides its own REST and GraphQL under `/api/<collection>` and `/api/graphql`. Our custom routes sit under `/api/public/*` and `/api/staff/*`, which are more specific than Payload's catch-all and take precedence.

---

## 1. Audiences

| Audience | Auth                                                                                    | Examples                                             |
| -------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Public   | None                                                                                    | Forms, health                                        |
| Staff    | Payload session + role; enrolled accounts must also have the verified two-factor cookie | Lead export, photo viewer, CSV import                |
| Internal | Server only                                                                             | Local API calls inside server components and actions |

Rules for every custom route:

1. Parse and validate input with Zod. Reject unknown fields and oversize bodies.
2. Check auth and role on the server before reading or writing.
3. Rate limit (public routes: per IP hash and per route).
4. Return the minimum. Never return stack traces, SQL errors, secrets, internal IDs not needed by the client, or other users' data.
5. Use consistent error shape: `{ "error": { "code": "VALIDATION", "message": "...", "fields": { "phone": "..." } } }`.
6. Log without personal data (`docs/SECURITY.md` section C14).

---

## 2. Payload built-ins (staff and public reads)

| Route                                                                                                               | Methods  | Access                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/users/login`, `/api/users/logout`, `/api/users/me`, `/api/users/forgot-password`, `/api/users/reset-password` | POST/GET | Login flow. Invite uses the reset-password mechanism (ADR-016). `/api/users/first-register` and anonymous `POST /api/users` return **403** (CP-2.1, verified)                                                                                                                                                                               |
| `/api/users/totp/setup`, `/totp/verify`, `/totp/validate`, `/totp/status`                                           | POST/GET | Two-factor flow (CP-2.2, plugin). `setup`, `verify` and `status` are reachable with a first-factor session so enrolment can happen; `validate` accepts a recovery code once. A session without the verified cookie is refused on every other data-API operation **when the account has enrolled** (two-factor is optional since 2026-11-24) |
| `/api/users/totp/reenroll`                                                                                          | POST     | Super Admin only; a Super Admin who has enrolled must also present the verified second factor. Body `{ email }`. Clears the target's enrolment; they can re-enrol at `/admin/setup-totp`. Returns `{ ok: true }`                                                                                                                            |
| `/api/pages`, `/api/services`, `/api/locations`, `/api/products`, `/api/posts`, `/api/categories`, `/api/reviews`   | GET      | Public: **published only**. Writes need a role (matrix in `docs/DATABASE.md`)                                                                                                                                                                                                                                                               |
| `/api/media`, `/api/media/file/...`                                                                                 | GET/POST | Public read of public media. Upload needs a role                                                                                                                                                                                                                                                                                            |
| `/api/leads`, `/api/lead-photos`, `/api/price-history`, `/api/redirects`                                            | any      | Staff only, per matrix. Deny public                                                                                                                                                                                                                                                                                                         |
| `/api/audit-logs`                                                                                                   | GET      | Super Admin read only (CP-2.3). No HTTP create, update or delete exists; entries come from server hooks                                                                                                                                                                                                                                     |
| `/api/graphql`                                                                                                      | POST     | Disabled unless needed. If enabled, same access rules and a depth limit                                                                                                                                                                                                                                                                     |

Decide in CP-0.3 whether to keep GraphQL at all. Default: off.

---

## 3. Public routes

| Route                      | Method | Purpose                                          | Notes                                                                                                                                                                 |
| -------------------------- | ------ | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/health`              | GET    | Liveness and database ping                       | Returns `{ "ok": true }` with 200 when PostgreSQL responds to `select 1`; otherwise `{ "ok": false }` with 503. `Cache-Control: no-store`. No versions, errors or env |
| `/api/public/leads`        | POST   | Create a lead (`contact`, `quote`, `inspection`) | **Implemented (CP-6.2).** Zod, Turnstile token, honeypot, rate limit, payload cap. Accepts JSON or a normal form post                                                 |
| `/api/public/leads/photos` | POST   | Upload up to 3 photos for a pending lead         | **Implemented (CP-6.3).** Multipart, Turnstile, rate limited, encrypted before storage. Returns a short-lived `photoToken`                                            |

### `POST /api/public/leads`

Request (JSON):

```json
{
  "type": "inspection",
  "name": "string, 2-80",
  "phone": "string, normalised to +92...",
  "email": "optional string",
  "city": "string",
  "area": "string",
  "propertyType": "home | builder | restaurant | hotel | school | hospital | factory | other",
  "pestType": "string",
  "preferredTime": "string",
  "message": "string, max 1000",
  "items": [{ "product": 12, "packLabel": "250 g", "quantity": 1 }],
  "photoToken": "optional, from the photo upload step (CP-6.3)",
  "consent": true,
  "sourcePath": "/services/termite",
  "utm": { "source": "", "medium": "", "campaign": "" },
  "turnstileToken": "string",
  "website": ""
}
```

- `website` is the honeypot. Non-empty means a bot: respond as if accepted, store nothing.
- Response `201`: `{ "ok": true }`. Never echo the lead.
- Side effects: row in `leads` (retention and consent stamped, phone normalised to `+92…`, salted IP hash), email alert to configured recipients. Email failure does not fail the request; the error is recorded on the lead and shown in the inbox (`alertError`).
- Validation (`src/leads/schema.ts`) trims, caps and rejects unknown fields. Consent must be `true`. Contact requires a message; quote requires city, property type and message; inspection requires city and area. The name is 2–80 characters and the message 1,000. `items` is optional, at most 20 rows, each `{ product: <product id>, packLabel, quantity 1–999 }`; the Get a Quote form fills it from the browser quote basket (CP-6.4).
- Spam order: validation, honeypot (silent success), Turnstile, rate limit (`5` per `15` minutes per salted IP in `rate_limits`), then the write with `overrideAccess`.
- Turnstile is verified server-side. Without `TURNSTILE_SECRET_KEY` the check is skipped in development/staging and fails closed in production; a missing or failed token is `403 SPAM`.
- A browser without JavaScript posts the same form fields (`application/x-www-form-urlencoded`) and receives a small plain HTML confirmation or error page instead of JSON. A JSON caller is identified by `Content-Type: application/json` or `Accept: application/json`.
- Errors (JSON): `{ "error": { "code": "VALIDATION", "message": "…", "fields": { "phone": "…" } } }`. Codes: `400 VALIDATION`, `403 SPAM`, `413 TOO_LARGE`, `429 RATE_LIMITED`, `503 UNAVAILABLE` (Turnstile unreachable/secret missing in production, or the lead could not be saved).
- Body cap: 64 KB. Responses are `Cache-Control: no-store`.

---

## 4. Staff routes

| Route                         | Method | Roles                          | Purpose                                                                                                                                                  |
| ----------------------------- | ------ | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/staff/leads/export`     | GET    | Super Admin, Sales and Support | **Implemented (CP-6.1).** CSV of filtered leads (`?leadStatus=`, `?assignedTo=`). Audited. Formula-injection safe (prefix cells starting with `= + - @`) |
| `/api/staff/lead-photos/[id]` | GET    | Super Admin, Sales and Support | Fetch, decrypt, stream                                                                                                                                   |
| `/api/staff/lead-photos/[id]` | DELETE | Super Admin                    | Remove the bucket object and the row; audited (`delete`)                                                                                                 |
| `/api/staff/products/export`  | GET    | Super Admin, Product Manager   | CSV export                                                                                                                                               |
| `/api/staff/products/import`  | POST   | Super Admin, Product Manager   | `?mode=dry-run` returns row-level results; `?mode=commit` applies. Size and row caps. Writes `price-history`                                             |
| `/api/staff/redirects/import` | POST   | Super Admin                    | **Implemented (CP-7.2).** CSV of `from,to[,type]`; `?mode=dry-run` (default) validates, `commit` writes only when every row is valid. Rejects bad paths, duplicate sources, loops and chains |

Lead CSV (CP-6.1, `src/csv/leads.ts`): one row per lead, newest first, with the quote basket flattened into a readable `quote_items` cell. Enrolled accounts must have completed 2FA and browser requests must be same-origin. `Cache-Control: private, no-store`; the response is a `text/csv` attachment named `leads-<date>.csv`. The export writes an `export` audit entry containing only the count, never names or phone numbers.

Product CSV (CP-5.4, `src/csv/`):

- **Format:** one row per pack, grouped by `slug`. Columns: `slug, title, pack_label, pack_sku, rate, stock_status, discount_type, discount_value, discount_starts, discount_ends, featured, status`. Discount and product settings repeat on every row of one product and must agree; `title` is required only for a new slug.
- **Export:** every product, one row per pack, `text/csv` attachment. Every cell is formula-injection safe (`=`, `+`, `-`, `@` prefixed with `'`). The export writes an `export` audit entry.
- **Import:** `mode=dry-run` (default) validates and returns `{ ok, valid, totalRows, creates, updates, rows[] }` with one entry per row (`row`, `slug`, `packLabel`, `action`, `errors`); nothing is written. `mode=commit` applies only when **every** row is valid — one bad row returns `422` with the same row results and writes nothing. Caps: 1 MB and 500 rows (`413`). Matching is by `slug`, so a price-list import updates products instead of duplicating them; published products stay published unless the file sets `status`, and the products hook records `price-history` with `source: csv` plus one `price_change` audit entry per save.
- **Errors:** `400` bad mode, `401` signed out, `403` wrong role, cross-origin request or second factor not completed, `413` too large, `422` invalid CSV or rows.

Redirect import (CP-7.2, `src/csv/redirects.ts`): the body is CSV with a `from,to` header and an optional `type` (`301` default or `302`). Paths are normalised to one leading slash with no query, hash or trailing slash; targets may be site paths or absolute http(s) URLs. The plan rejects an invalid row, a duplicate `from` in the file, a self-redirect, a loop or a chain (a target that is itself redirected), so one old URL reaches its final page in a single hop. `dry-run` returns `{ ok, mode, valid, totalRows, creates, updates, rows[] }` with per-row errors; `commit` applies only when every row is valid, updates an existing `from` in place (`source: import`) and returns the created/updated counts. Caps: 1 MB and 2,000 rows (`413`). Errors: `400` bad mode, `401` signed out, `403` wrong role/cross-origin/second factor, `413` too large, `422` invalid file or rows.

Redirects are served by the request proxy from a one-minute cached table read, not from a Next config list, so a new import or an automatic slug-change entry takes effect without a rebuild. No public revalidation endpoint exists; content hooks call `revalidateTag` directly.

---

## 5. Customer photo upload (implemented CP-6.3)

1. Browser resizes each image to 1600 px on its longest side as JPEG (`src/photos/client-resize.ts`) so the request stays small on slow networks and under hosting limits. The file input appears on the inspection form only.
2. `POST /api/public/leads/photos` with multipart (`photos`, up to 3) and a Turnstile token. The server checks the count, then the 2 MB per-file cap, then Turnstile, then 10 uploads per 15 minutes per salted IP.
3. Each file is identified by magic bytes (JPEG, PNG or WebP — never the extension or declared type), decoded and re-encoded by sharp to a 1600 px JPEG. That drops all metadata, including EXIF and GPS, and neutralises malformed and polyglot files.
4. The server encrypts each photo with AES-256-GCM and a fresh 12-byte IV (`UPLOAD_ENCRYPTION_KEY`, `UPLOAD_ENCRYPTION_KEY_ID`), stores only ciphertext under `leads/<uuid>.bin` and writes `lead-photos` metadata (IV, auth tag, key id, size, width, height).
5. Response `201`: `{ ok: true, photoToken, count }`. The token is signed with `PAYLOAD_SECRET` and expires after 30 minutes; `POST /api/public/leads` redeems it and attaches only photos that are still unclaimed. A failed upload never blocks the enquiry: the form still submits without photos.
6. Staff view photos only through `GET /api/staff/lead-photos/[id]` (session, role and second factor; decrypts in memory; `Cache-Control: private, no-store`, `Content-Disposition: inline`, `X-Content-Type-Options: nosniff`). Only a Super Admin may `DELETE` one, which is audited.
7. Cleanup: the cron pass deletes uploads no lead claimed within an hour and leads past `retainUntil` with their photos; deleting a lead removes its photos before the row goes.

Errors (JSON): `{ "error": { "code": "VALIDATION" | "SPAM" | "TOO_LARGE" | "RATE_LIMITED" | "UNAVAILABLE", "message": "…" } }` with `400`, `403`, `413`, `429` or `503`. Body cap 8 MB. A partial batch is rolled back, so an upload produces all of its photos or none.

Full rules: `docs/STORAGE.md`.

---

## 6. Edit-mode Server Actions

Defined in `src/app/(edit)/actions/`. They are not HTTP APIs, but their inputs are validated like routes. **CP-4.1–4.3 implement every row below.** Every action re-checks session, role and two-factor state, then runs the Payload Local API with the staff `user` and `overrideAccess: false`. `saveDraft` and `saveGlobal` validate recursively against `src/edit/registry.ts` (text caps, row bounds, select options, link schemes, number ranges). `saveDraft` carries `expectedUpdatedAt` and reports a conflict with the saved values.

| Action                                         | Input (summary)                                                                                                                                                             | Result                                                                                                                                                                 |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `saveDraft` (implemented)                      | `{ pageId, blockId?, blockIndex, values: Record<string, unknown>, expectedUpdatedAt? }` (nested repeaters/groups)                                                           | `{ ok, updatedAt }` or `{ ok: false, code: 'AUTH'\|'TWO_FACTOR'\|'INVALID'\|'NOT_FOUND'\|'FORBIDDEN'\|'CONFLICT', message, fields?, serverUpdatedAt?, serverValues? }` |
| `block` (implemented)                          | `{ op: 'add', pageId, blockType, index }` or `{ op: 'duplicate'\|'remove'\|'toggleHidden', pageId, blockId }` or `{ op: 'move', pageId, blockId, direction: 'up'\|'down' }` | `{ ok }` or `{ ok: false, code, message }`                                                                                                                             |
| `saveGlobal` (implemented)                     | `{ region: 'navigation'\|'contact', values }`                                                                                                                               | `{ ok }` or `{ ok: false, code, message, fields? }`                                                                                                                    |
| `publish` (implemented)                        | `{ pageId }`                                                                                                                                                                | `{ ok, updatedAt }` or `{ ok: false, code: 'GATES', message, problems: [{ field, message }] }`; legal pages and roles may also return `FORBIDDEN`                      |
| `discardDraft` (implemented)                   | `{ pageId }`                                                                                                                                                                | `{ ok, updatedAt }`; restores the draft from the published content                                                                                                     |
| `schedulePublish` (implemented)                | `{ pageId, publishAt, unpublishAt? }` (ISO 8601, publishAt in the future)                                                                                                   | `{ ok, updatedAt }`; queues Payload `schedulePublish` jobs (publish and optional unpublish) after replacing pending jobs for the page                                  |
| `listVersions`, `restoreVersion` (implemented) | `{ pageId }`; `{ pageId, versionId }`                                                                                                                                       | `{ ok, versions: [{ id, updatedAt, status }] }`; restore writes the old version back as a draft                                                                        |

Conflict result: `{ ok: false, code: 'CONFLICT', message, serverUpdatedAt, serverValues }`. `serverValues` holds the edited fields as currently saved, so the content box can show **See differences** without another request.

### Scheduled-publish runner

`GET /api/cron/jobs` with `Authorization: Bearer $CRON_SECRET` runs up to 100 queued Payload jobs (including scheduled publish and unpublish) and returns `{ ok, noJobsRemaining, remaining }`. Without `CRON_SECRET` it answers `503`; with a wrong header it answers `401`. It always sends `Cache-Control: no-store`.

---

## 7. Framework routes

| Route          | Purpose                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| `/sitemap.xml` | Published URLs only, with `lastmod`. Generated by `src/app/sitemap.ts`                                 |
| `/robots.txt`  | Production: allow, with sitemap link, disallow `/admin`, `/api`, `/edit`. Non-production: disallow all |
| `/admin/*`     | Payload admin. `noindex`                                                                               |
| `/edit/*`      | Edit mode. Dynamic, `noindex`, `no-store`                                                              |

---

## 8. Status codes and conventions

| Code      | Use                                                        |
| --------- | ---------------------------------------------------------- |
| 200 / 201 | OK / created                                               |
| 400       | Validation failure                                         |
| 401       | Not signed in                                              |
| 403       | Signed in but not allowed, or spam                         |
| 404       | Not found (also used to avoid revealing private resources) |
| 409       | Edit conflict                                              |
| 413       | Payload too large                                          |
| 429       | Rate limited                                               |
| 500       | Unexpected. Generic message only                           |

All dates are ISO 8601 UTC in responses. Money fields are integer rupees.
