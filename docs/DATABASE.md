# DATABASE — Collections, Access and Migrations

> **Status:** `users` (including two-factor columns), `media`, `categories`, `pages`, `services`, `locations`, `products`, `price-history`, `posts`, `reviews`, `leads`, `lead-photos`, `audit-logs`, `rate-limits`, `redirects`, `site-settings`, `navigation` and `catalogue-pages` are implemented (CP-1.3–CP-7.2, redirects 2026-11-29). Update this file in the same commit as any schema change (`AGENTS.md` section 3).
> Payload defines the schema from collection configs and generates the PostgreSQL tables (Drizzle). Field shapes below are the intended design. Verify exact option names against the installed Payload version.

---

## 1. Conventions

- **Engine:** PostgreSQL through the Payload Postgres adapter. Local dev runs PostgreSQL in a rootless **podman** container `mcs-db` on 5432 (`docker-compose.yml` is the canonical config; Docker is unavailable on this machine, so podman runs the equivalent container). If port 5432 is taken (e.g. a system PostgreSQL service starts first), free the port and `podman start mcs-db`.
- **Schema changes:** dev may use schema push. **Staging and production use migrations only** (`pnpm payload migrate:create`, review the SQL, commit it, `pnpm payload migrate`). Never edit an applied migration.
- **Forbidden field name:** do not name a custom field `status` on any collection with drafts. Use `leadStatus`, `stockStatus`, and so on. Payload manages `_status` itself.
- **Time:** all timestamps are UTC (`timestamptz`). Display and apply business rules in `Asia/Karachi`.
- **Money:** integer PKR rupees (`ADR-011`). One pricing function (`src/lib/pricing.ts`).
- **Slugs:** lowercase ASCII with hyphens, unique within their collection, reserved list in `docs/CONTENT.md` section 3.
- **Limits:** every text field has `maxLength` and every list has `minRows`/`maxRows`, taken from `src/cms/limits.ts`. A test enforces it.
- **Personal data:** only in `leads`, `lead-photos` metadata and `users`. Never in logs, `audit-logs` values or analytics.
- **Drafts and versions:** on for `pages`, `services`, `locations`, `products`, `posts` and the editable globals. Scheduled publish on. Keep a bounded number of versions per document (for example 50).
- **Trash (soft delete):** on for `pages`, `categories`, `services`, `locations`, `products`, `posts`, `reviews`, `media`. A trashed document cannot have a version restored until it is restored from trash.

---

## 2. Collections

### `users`

| Field                                            | Notes                                                                                                                                                                                                   |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `email`                                          | Login. Unique                                                                                                                                                                                           |
| `name`                                           | Not implemented yet                                                                                                                                                                                     |
| `roles`                                          | Multi-select: `super-admin`, `editor`, `product-manager`, `sales-support`                                                                                                                               |
| `totp` group                                     | **Implemented CP-2.2** by the plugin: `enabled`, `secret` (AES-256-GCM ciphertext), `backupCodes[]` (`hash`, `used`), `lastCounter`. The base32 secret and recovery codes are never stored in plaintext |
| `lastLoginAt`                                    | Not implemented yet                                                                                                                                                                                     |
| `resetPasswordToken` / `resetPasswordExpiration` | Payload internals behind invites and password resets                                                                                                                                                    |

Auth (implemented CP-2.1, `src/collections/Users.ts`):

- **No public sign up.** `access.create` is Super Admin only, and `src/access/first-user.ts` rejects _every_ unauthenticated create in `beforeChange`. That guard is required because Payload's `/api/users/first-register` endpoint calls `payload.create({ overrideAccess: true })` and would otherwise ignore access rules. Only `pnpm seed:admin` may create the first account, via the Local-API context flag `allowFirstUserBootstrap` (an HTTP caller cannot set request context).
- **Lockout:** `maxLoginAttempts: 5`, `lockTime: 15 minutes` (Payload columns `loginAttempts` / `lockUntil`). A successful login resets the counter; Super Admins can unlock manually.
- **Sessions:** `tokenExpiration: 2 hours`; cookies are `HttpOnly` (Payload default), `SameSite=Strict`, and `Secure` when `SITE_ENV=production`.
- **Invites:** creating a user as a Super Admin generates a one-time Payload reset token (`forgotPassword.expiration` = 24 h, `minRequestInterval` = 60 s) and emails a set-password link. Payload requires a password on every auth-user create, so the hook overwrites whatever the Super Admin typed with a random 32-byte secret — nobody knows it and only the invite link sets a usable password.
- **Email provider:** still the console adapter in development (Q10), so the link is also logged server-side when `EMAIL_PROVIDER=console` and `SITE_ENV` is not production. Production `pnpm seed:admin` refuses to run with the console provider.

Auth (two-factor, implemented CP-2.2, ADR-008):

- TOTP enrolment (`/admin/setup-totp`), login verification (`/admin/verify-totp`) and 10 recovery codes come from `@purposeinplay/payload-totp@0.5.1` (patched).
- **Encryption:** `TOTP_ENCRYPTION_KEY` (64 hex chars) encrypts `users.totp_secret` with AES-256-GCM. `TOTP_ENCRYPTION_KEY` must be identical across processes and is required in production.
- **Enforcement (optional since 2026-11-24):** the admin layout wraps Payload in `TOTPGuard`/`TOTPGate` with `forceSetup={false}`, so an unenrolled account reaches the panel normally; an enrolled account without a verified cookie is sent to verify. The plugin's `beforeOperation` hook refuses data-API calls for enrolled accounts whose verified cookie does not match the session. Unenrolled accounts are not gated (client request; ADR-008 amendment).
- **Reset:** `POST /api/users/totp/reenroll` `{ email }` lets a Super Admin clear another user's enrolment; an enrolled Super Admin must have completed their own second factor. The target can re-enrol at `/admin/setup-totp` (optional). The plugin's own disable endpoint is not used because it checks for a role literally named `admin`.
- **Rate limiting:** failures are stored in `payload_totp_rate_limits` (`user_key`, `failures`, `window_start`, `locked_until`), managed by the plugin.

### `categories` (nested tree)

`title`, `slug`, `parent` (self relation), `kind` (`services`, `industries`, `locations`, `blog`, `products`, `general`), `intro` (`shortParagraph`), `showInNav`, `navOrder`, `seo` group. The full path is computed (`/industries/restaurants-and-hotels`) and unique.

### `pages`

`title`, `slug`, `category` (relation, optional), `path` (computed, unique), `template` (`standard`, `landing`, `legal`, `form`), `isLegal` (boolean, Super Admin publish only), `layout` (blocks, 1–30), `seo` group, `noindex`, `publishedAt`. Drafts, versions, scheduled publish, trash.

### `services`

`title`, `slug`, `category`, `icon`, `shortDescription` (`cardBody`), `heroImage`, `signs[]` (3–10), `treatmentSteps[]` (3–8: title, body), `startingPrice` (rupees, optional), `priceUnit`, `areasServed` (optional relation to `locations`, max 24), `productsUsed` (optional relation to products, max 6, added CP-5.3), `faqs[]` (3–8), `layout` (optional extra blocks, 0–30; no hero or services grid), `seo`, `order`. Drafts, versions, scheduled publish, trash.

### `locations` (nested, implemented CP-5.2)

`name`, `slug`, `type` (`city`, `area`), `parent` (city for an area), `intro`, `localNotes` (400–1,500 characters), `neighbourhoods[]` (0–12, min 3 to publish), `commonPests[]` (0–12, min 2 to publish), `servicesAvailable` (relation to services, max 24, min 1 to publish), `faqs[]` (0–8, min 3 to publish), `nearbyAreas` (relation, max 8), `geo` (latitude, longitude, optional), `seo`, `similarityWarning` (read-only sidebar text). Drafts, versions, scheduled publish, trash. A city cannot have a parent; an area must have an existing city parent — enforced on every save. Publish gates: `docs/CONTENT.md` section 7.4. The similarity hook compares `localNotes` three-word shingles with siblings (other cities, or other areas in the same city): 60%+ writes the sidebar warning, 80%+ refuses the publish. List minimums are 0 on the fields so incomplete drafts can be saved.

### `products` (implemented CP-5.3)

| Field                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Notes                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `title`, `slug`, `category`                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Category is optional, for admin grouping                                                                         |
| `images[]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | 0–6, each with alt (optional so a product can be saved before photos arrive; the page renders cleanly with none) |
| `description`, `howToUse`, `safetyInfo`                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Lists of limited-text paragraphs (0–8 each)                                                                      |
| `packSizes[]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | 1–8: `label`, `sku` (optional), `rate` (integer rupees), `stockStatus` (`in_stock`, `low`, `out`, `preorder`)    |
| `discount` group                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `type` (`percent`, `fixed`), `value`, `startsAt`, `endsAt` (ADR-013)                                             |
| `safetyDocuments[]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Relation to media (PDF), 0–8                                                                                     |
| `featured`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | boolean                                                                                                          |
| `seo`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |                                                                                                                  |
| Access: Super Admin and Product Manager write; Editor and Sales and Support read; the public reads published products only. Drafts, versions, scheduled publish and trash are on. Hooks: validate the discount on every save (percent 1–90, fixed positive and lower than the cheapest pack rate, end date on or after the start date); write `price-history` and one `price_change` audit entry when a **published** save changes a rate or the discount (draft edits are recorded when published). |

### `price-history` (create-only, implemented CP-5.3)

`product` (required), `packSku` (the SKU, or the pack label when no SKU), `oldRate` (empty for an opening price), `newRate`, `oldDiscount` (json), `newDiscount` (json), `changedBy`, `changedAt`, `source` (`admin`, `inline`, `csv`). No HTTP caller may create, update or delete an entry; the products hook writes them with `overrideAccess: true`. Super Admin and Product Manager read. CSV imports pass `priceHistorySource: csv` through the request context, so those rows are marked `csv`; admin and inline saves are `admin`.

### `posts` (Pest Library, implemented 2026-11-26)

`title`, `slug`, `excerpt` (`cardBody`), optional `coverImage`, optional `category`, `body` (Lexical rich text; the field documents the `postBody` cap), optional `author` (relation to users), `relatedServices` (max 4), `relatedLocations` (max 4), `publishedAt`, `seo`. Drafts + versions, trash, Editor/Super Admin writes, public reads published only. Routes: `/pest-library` and `/pest-library/[slug]`; cache tag `posts`. The `beforeValidate` hook enforces the `postBody` cap through `richTextLength` (fixed 2026-11-28 to descend into the Lexical root); a restricted feature set is still the intent (ADR-014).

### `reviews` (implemented 2026-11-28)

`reviewerName` (`reviewerName`), `city` (`reviewCity`), `text` (`reviewText`), `rating` (whole 1–5), `source` (`google`, `facebook`, `direct`), optional `sourceUrl` (http/https), `reviewDate`, `permissionConfirmed` (customer consent, Q15) and `verified` (indexed). No drafts or versions: a review is a small factual record and `verified` is the only gate. Super Admin and Editor write; every signed-in staff role reads everything; **anonymous reads return `verified: true` only** (`readVerifiedReviews`). Trash is on. The `reviews` block selects 3–9 reviews and its renderer re-checks `verified`, so an unverified pick cannot reach public HTML. Saves invalidate the `pages` tag because reviews are embedded in page documents.

### `leads` (implemented 2026-11-28)

| Field                                                                         | Notes                                               |
| ----------------------------------------------------------------------------- | --------------------------------------------------- |
| `type`                                                                        | `contact`, `quote`, `inspection`                    |
| `name`, `phone`, `email`                                                      | Validated; phone normalised                         |
| `city`, `area`, `propertyType`, `pestType`, `preferredTime`, `message`        | Limited                                             |
| `items[]`                                                                     | Quote basket: product, pack, quantity (max 20)      |
| `photos[]`                                                                    | Relations to `lead-photos` (max 3), attached by the upload token |
| `sourcePath`, `referrer`, `utm` group                                         | Attribution                                         |
| `leadStatus`                                                                  | `new`, `contacted`, `quoted`, `won`, `lost`, `spam` |
| `assignedTo`                                                                  | Relation to users (Sales and Support)               |
| `notes[]`                                                                     | `author`, `text`, `createdAt`                       |
| `consent`                                                                     | Boolean plus timestamp                              |
| `ipHash`                                                                      | Salted hash for abuse checks, never the raw IP      |
| `retainUntil`                                                                 | From the retention setting (Q12)                    |
| Indexes: `createdAt`, `leadStatus`, `assignedTo`. Delete is Super Admin only. |

Implemented in `src/collections/Leads.ts` with hooks in `src/leads/hooks.ts`. No drafts and no public read: the public route (CP-6.2, `src/leads/submit.ts`) creates leads with `overrideAccess` after validating, spam-checking and rate-limiting the request. `retainUntil` is stamped on create from `site-settings.retentionMonths` (default 24) and `consentAt` from the consent checkbox. A new lead emails `site-settings.leadAlertRecipients`; `LEADS_ALERT_TO` is used only when that list is empty. Delivery is best-effort: `alertSentAt` records success and `alertError` shows a failure in the inbox instead of silently dropping it. `photos[]` waits for `lead-photos` in CP-6.3.

### `lead-photos` (implemented 2026-11-29)

Metadata only: `lead`, `storageKey`, `contentType`, `bytes`, `width`, `height`, `iv`, `authTag`, `keyId`, `createdAt`. The file bytes are ciphertext in the bucket (`docs/STORAGE.md` §5), so no URL ever points at a photo.

Implemented in `src/collections/LeadPhotos.ts`. **No HTTP writes at all** (create, update and delete are `false`): `src/photos/upload.ts` creates rows with `overrideAccess` after Turnstile, the rate limit and encryption, and only the staff delete route and the retention job remove them. Read is Super Admin and Sales and Support, and the file itself is only ever served by `GET /api/staff/lead-photos/[id]`, which decrypts in memory. A photo starts with no `lead`; the upload token returned to the visitor is redeemed by the lead submission (`src/photos/attach.ts`), which attaches only rows that are still unclaimed, so one visitor cannot claim another's upload. `leads.photos` is capped at 3 in the field validator.

Deletion: `Leads.beforeDelete` removes the lead's photos (bucket object first, then row) **before** the lead row goes, because the database `ON DELETE set null` would otherwise clear the relation first. `DELETE /api/staff/lead-photos/[id]` is Super Admin only and writes a `delete` audit entry. The cron pass (`src/photos/retention.ts`) deletes unclaimed uploads older than an hour and every lead past `retainUntil` with its photos.

### `media`

Payload upload collection on the Supabase Storage bucket (private by default): `alt` (required, `altText`), `caption`, sizes, `focalPoint`. Images only plus PDF for safety documents. Allowed types and size caps in `docs/STORAGE.md`.

### `redirects` (implemented CP-7.2)

`from` (path, unique), `to` (path or URL), `type` (301 or 302), `note`, `source` (`manual`, `import`, `auto`). `from` is stored without a query string or trailing slash; `to` is a site path or an absolute http(s) URL.

Implemented in `src/collections/Redirects.ts` (Super Admin CRUD, Editor read). `src/lib/redirects.ts` owns normalisation, resolution and chain/loop detection; the request proxy checks the cached table (`src/lib/redirect-store.ts`, one-minute cache, direct `pg` query) before rendering and returns a real 301/302 honouring the database value. `src/cms/auto-redirects.ts` writes a 301 when a **published** page path (slug or category), service, product, Pest Library article or location path changes; a manual or imported entry for the same `from` is never overwritten. The CSV importer (`POST /api/staff/redirects/import`) rejects a file with any invalid row, duplicate `from`, self-loop, loop or chain, so an old URL reaches its final page in one hop.

### `audit-logs` (create-only, implemented CP-2.3)

| Field                          | Notes                                                                                                                                    |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `action`                       | Enum of login, login failed, user create/update/delete, publish/unpublish, delete, the TOTP events, and reserved `price_change`/`export` |
| `collectionSlug`, `documentId` | Text; the affected document (empty for anonymous events)                                                                                 |
| `actor`                        | Optional relation to `users` (empty for failed logins)                                                                                   |
| `summary`                      | One short line (`auditSummary` limit); never names, phones, emails, tokens or file contents                                              |
| `ipHash`                       | Salted HMAC of the request address (`IP_HASH_SALT`); absent when no request or salt                                                      |
| `createdAt`                    | Automatic                                                                                                                                |

Access: **no HTTP writes at all** (`create`, `update`, `delete` return false); wrote only by server hooks with `overrideAccess: true`. Read: Super Admin only. Hooks live in `src/audit/hooks.ts`; the TOTP plugin reports through `onAuditEvent` (`src/audit/log.ts`). `price_change` is written by the products hook (CP-5.3) and `export` by the product CSV export route (CP-5.4).

### `rate_limits` (implemented 2026-11-28, ADR-009)

`key` (route plus salted IP hash, indexed), `windowStart` (indexed), `count`. Collection `rate-limits`, hidden from the admin and closed to every HTTP operation; only `src/leads/rate-limit.ts` touches it with `overrideAccess`. Fixed windows: public leads allow 5 submissions per 15 minutes per key. The limiter deletes older windows for the same key on each new window, so the table stays small without a separate job.

### Globals

| Global          | Fields and access                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `site-settings` | company name, phones (0–4), WhatsApp number, email, address, hours, timezone, social links (0–8), lead alert recipients (0–5), retention months (1–60), branding (logo, dark logo, favicon, six colours and preset). Public read for contact settings; lead alert recipients are Super Admin read-only. Super Admin updates all fields; Editor updates company/contact/social fields only; alert recipients and retention settings are Super Admin-only. Live chat is **not** here: it is configured through `NEXT_PUBLIC_CHAT_PROVIDER`/`NEXT_PUBLIC_CHAT_ID`, and the old `chat` group (provider + free-text hours) was dropped in migration `20261209_120000_remove_site_settings_chat`. Defaults contain no phone, address, email, hours or social facts. |
| `navigation`    | Header items (1–8, children 0–10), header buttons (0–3), footer columns (1–5, links 1–10), legal links (1–6). Public read; Super Admin and Editor update.                                                                                                                                                                                                                                                                                                                                            |
| `catalogue-pages` | `/services` and `/products` index copy: headline, intro, optional header image and extra layout blocks per index. Public read; Super Admin and Editor update. The `hero` and `servicesGrid` blocks are excluded because the index renders its own H1 and grid.                                                                                                                                                                                                                                          |
| `home`          | Not a global: Home is the `pages` document with slug `home`                                                                                                                                                                                                                                                                                                                                                                                                                                          |

**Row lifecycle (verified on a fresh migrated database 2026-11-21):** neither global has a database row until the **first save** — reads (`payload.findGlobal`, and therefore the seed's read) return the field defaults and create nothing: `navigation.headerItems` comes back `[]` with 0 rows, `site-settings` returns only its defaults (`companyName`, `timezone`) with contact values null and 0 rows. The first `navigation` save inserts its row (verified: 1 row after `updateGlobal`). The first `site-settings` save must supply the four required contact fields (`whatsapp_number`, `email`, `address`, `working_hours` are `NOT NULL` with no DB defaults) — a partial save is rejected by field validation naming exactly those four. Until staff save it, reads show **null contact values — deliberately, so no placeholder contact detail can ever be read as real**.

---

## 3. Blocks

Blocks are defined once and used by `pages`, `services`, `locations`, `products`, `posts` where allowed. Catalogue, fields and gates: `docs/CONTENT.md` section 6. Allowed blocks per collection are set in `src/blocks/allowed.ts`.

Every block also carries a `hidden` checkbox (added with CP-4.2, default `false`). Public renderers skip hidden blocks; edit mode shows a faded ghost with the toolbar so staff can unhide or delete it. Hiding is a draft change until the page is published. Payload also adds its own `id`/`blockName` block fields — the content-box registry filters them out.

---

## 4. Role access matrix

`C` create, `R` read, `U` update, `D` delete (including trash), `P` publish. `–` none. Tests generate one case per cell.

| Collection    | Super Admin | Editor             | Product Manager | Sales and Support         |
| ------------- | ----------- | ------------------ | --------------- | ------------------------- |
| users         | CRUD        | R self             | R self          | R self                    |
| categories    | CRUD        | CRUD               | R               | R                         |
| pages         | CRUDP       | CRUDP (not legal)  | R               | R                         |
| services      | CRUDP       | CRUDP              | R               | R                         |
| locations     | CRUDP       | CRUDP              | R               | R                         |
| posts         | CRUDP       | CRUDP              | R               | R                         |
| reviews       | CRUD        | CRUD               | R               | R                         |
| products      | CRUDP       | R                  | CRUDP           | R                         |
| price-history | R           | –                  | R               | –                         |
| media         | CRUD        | CRUD               | CRUD            | R                         |
| leads         | CRUD        | –                  | –               | CRU (no delete)           |
| lead-photos   | R           | –                  | –               | R (via staff viewer only) |
| rate-limits   | –           | –                  | –               | –                         |
| redirects     | CRUD        | R                  | –               | –                         |
| audit-logs    | R           | –                  | –               | –                         |
| site-settings | U           | U (contact fields) | –               | –                         |
| navigation    | U           | U                  | –               | –                         |
| catalogue-pages | U         | U                  | –               | –                         |

Public (no login): read **published** documents of `pages`, `categories`, `services`, `locations`, `products`, `posts`, `reviews` (verified only), `media`. Everything else is denied. Access functions live in `src/access/` and are reused, never re-written per collection.

**Panel entry vs collection access (implemented 2026-11-19):** every role signs in to `/admin`. Payload gates whole-panel entry through `users.access.admin` (`canAccessAdmin`), so it is deliberately left unrestricted; the matrix above governs what each role may do inside. **Open (Q18):** non–super-admins get `R self` only, so they cannot change their own name/password from the Account screen (Payload implements that as an `update`). If staff should self-serve password changes, the matrix and `src/access/roles.ts` change together.

---

## 5. Migrations log

Add one entry per applied migration. Include how to roll back and what to check.

| Date       | Migration                                  | What and why                                                                                                                                                                                                                                                                                                                                  | Rollback / notes                                                                                                                                                                                                                                                                                                                                               |
| ---------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-19 | `20261119_101405_initial`                  | Initial schema for CI/production: `users` (+ `users_roles`, `users_sessions`), `media`, Payload system tables — 10 `CREATE TABLE`, identical to the dev database. Needed because CI/production build pages that query Payload and `payload.config.ts` never pushes schema outside development.                                                | Created with `payload migrate:create`; verified end-to-end on an empty scratch database 2026-11-19 (10 tables + `payload_migrations` row, then dropped). CI runs `pnpm payload migrate` before `pnpm build`. Local dev still runs on schema push, so it has no `payload_migrations` row — expected. Down drops all 10 tables; never run it where data matters. |
| 2026-11-19 | `20261119_171018_add_categories_and_pages` | CP-1.2: `categories` (nested, `path` unique) and `pages` (drafts, versions, blocks join tables). Row added at CP-1.3 because it was generated but never logged here.                                                                                                                                                                          | Created with `payload migrate:create`; applied on the empty scratch DB together with the other migrations at CP-1.3 (2026-11-20). Down drops the tables; never run it where data matters.                                                                                                                                                                      |
| 2026-11-20 | `20261120_114629_add_globals`              | CP-1.3: the two globals — `site_settings` (+ `site_settings_phones`, `_social_links`, `_lead_alert_recipients`) and `navigation` (+ header/footer/legal arrays) — 11 `CREATE TABLE`, 3 enums (`social_links_platform`, `chat_provider`, `header_buttons_kind`).                                                                               | Created with `payload migrate:create --name add_globals`; verified twice on an empty scratch DB 2026-11-20 (all 3 migrations apply in order, tables listed, `payload_migrations` row recorded, DB dropped). Down drops all 11 tables and the 3 enums; never run it where data matters.                                                                         |
| 2026-11-24 | `20261124_070719`                          | CP-2.3: `audit_logs` (action enum, collection/document, actor relation, summary, ip hash) plus its locked-documents relation.                                                                                                                                                                                                                 | Generated with `payload migrate:create`; applied fifth on a fresh scratch DB 2026-11-24, after which the full suite (116 tests) passed. Down drops the table, relation column and enum; audit history is lost, so never run it where the trail matters.                                                                                                        |
| 2026-11-26 | `20261125_214628_cp51_services`            | CP-5.1: `services` (+ signs, treatment steps, FAQs, layout block tables), versions, drafts, scheduled publish, trash, plus the CP-4.2 `hidden` columns on `pages` and blocks that had never been migrated.                                                                                                                                    | Generated with `payload migrate:create`; all 6 migrations were applied in order on a database rebuilt from migrations only, because dev-mode schema push had been ahead of the migration list. Down drops the services tables and the `hidden` columns; never run it where data matters.                                                                       |
| 2026-11-26 | `20261125_223245_cp52_locations`           | CP-5.2: `locations` (cities and areas, own + version tables), neighbourhoods/common pests/FAQs arrays, `locations_rels` for services and nearby areas, and `services_rels` for the new `services.areasServed` relation. 47 statements including 4 enums.                                                                                      | Generated with `payload migrate:create` against a database migrated from the 6 existing migrations only, then applied and exercised by the locations integration test (6/6). Down drops the locations tables, the services relation tables and the enums; never run it where data matters.                                                                     |
| 2026-11-26 | `20261125_233557_cp53_products`            | CP-5.3: `products` (own + version tables), images/description/howToUse/safetyInfo/packSizes arrays, `products_rels` (category, safety documents), and `price_history`; plus `services_rels.products_id` for `services.productsUsed`. 67 statements including 7 enums.                                                                         | Generated with `payload migrate:create` against a database migrated from the 7 existing migrations only, then applied cleanly and exercised by the products integration test (5/5). Down drops the products/price-history tables, the services product relation and the enums; never run it where data matters.                                                |
| 2026-11-26 | `20261126_024404_cp55_posts`               | CP-5.5 (partial): `posts`, `posts_rels`, `_posts_v`, `_posts_v_rels` (4 CREATE TABLE plus indexes/enums). Generated with `payload migrate:create cp55_posts` against a scratch database migrated from the previous 8 migrations only, then dropped. Down drops the posts tables; article history is lost, so never run it where data matters. | Generated with `payload migrate:create`; applied in order with the other nine on a fresh migrated database 2026-11-28. |
| 2026-11-28 | `20261128_014341_cp55_reviews`             | CP-5.5: `reviews` (verified index, trash column) plus the `reviews` block tables for pages and services and their version tables, the `reviews` relation columns on all `*_rels` tables, and the `enum_reviews_source` enum.                                                                                                                                                                                                                        | Generated with `payload migrate:create cp55_reviews` against the database migrated through `20261126_024404_cp55_posts`; applied cleanly. Down drops the reviews and block tables and the relation columns; review data is lost, so never run it where it matters.                                                                                         |
| 2026-11-29 | `20261129_104352_cp72_redirects` | CP-7.2: `redirects` (`from` unique, `to`, `type`/`source` enums, `note`) and the locked-documents relation column. | Generated with `payload migrate:create cp72_redirects` against the local database migrated through `cp63_lead_photos`, then applied to the local `mcs` copy and the hosted Prisma database. Down drops the table, enums and relation column; redirect history is lost, so never run it where it matters. |
| 2026-11-29 | `20261129_003253_cp63_lead_photos` | CP-6.3: `lead_photos` (metadata plus `lead` and `created_at` indexes), `leads_rels` for the has-many `photos` relationship, and the locked-documents relation column. | Generated with `payload migrate:create cp63_lead_photos` against the local database migrated through `cp62_rate_limits`, then applied to the local `mcs` copy and the hosted Prisma database. Down drops both tables and the relation column; photos are ciphertext with metadata, so run it only with a backup. |
| 2026-11-28 | `20261128_105323_cp62_rate_limits` | CP-6.2: `rate_limits` (`key` and `window_start` indexes) plus the locked-documents relation column. | Generated with `payload migrate:create cp62_rate_limits` against the local database migrated through `cp61_leads`, then applied to the local `mcs` copy and the hosted Prisma database. Down drops the table and relation column; rate-limit counters are disposable. |
| 2026-11-28 | `20261128_093023_cp61_leads` | CP-6.1: `leads` with `leads_items` (quote basket) and `leads_notes`, the `enum_leads_type`, `enum_leads_property_type` and `enum_leads_lead_status` enums, trash and the status/assignee/created-at indexes; plus the locked-documents relation. | Generated with `payload migrate:create cp61_leads` and applied to both the local `mcs` copy and the hosted Prisma database after recording the unlogged `cp55_posts`/`cp55_reviews` rows and removing the stale `dev` batch row. Down drops the lead tables and enums; lead history is lost, so never run it where it matters. |
| 2026-12-09 | `20261209_160000_block_styles` | Adds the layout-style enum column to every block table and its version table (32 tables: `pages` and `services`), a nullable `image_id` (FK to `media`) to the nine blocks with an image style, and the hero carousel slides tables. Defaults equal the first style per block, so existing sections keep their look. | Hand-written (the last `.json` snapshot still predates the 2026-11-30 migrations, so `migrate:create` offered unrelated enum prompts). `up` is idempotent (`IF NOT EXISTS`); `down` drops the slides tables, the image columns/constraints/indexes and the style columns/enums. Applied to the local `mcs` database and to the hosted Prisma database (batch 15, 2026-12-09); re-checked on 2026-12-10 with `payload migrate`, which reports nothing pending. |
| 2026-12-09 | `20261209_120000_remove_site_settings_chat` | Drops the unused `site_settings.chat_provider` and `chat_hours` columns and the `enum_site_settings_chat_provider` type. The group was removed from `src/globals/SiteSettings.ts` in `de2f42c` because chat is env-gated (`NEXT_PUBLIC_CHAT_*`) and the provider select was never read; the schema was pushed by hand locally, so this migration puts both databases back on the migration path. | Hand-written (no `.json` snapshot exists past `20261130_111026_hero_variants`, so `migrate:create` produced unrelated enum prompts). `up` uses `DROP … IF EXISTS` and `down` recreates the enum and both columns with the original `'none'` default and `NOT NULL`. SQL round-tripped on a rolled-back transaction locally, then applied to the hosted Prisma database (batch 14) and the local `mcs` copy. Verify: `site_settings` has no `chat%` columns and the row (`company_name`, `branding_preset`) is unchanged. |
| 2026-11-23 | `20261123_105317`                          | CP-2.2: two-factor schema — `users.totp_enabled`, `totp_secret`, `totp_last_counter`, `users_totp_backup_codes` (hash + used), and `payload_totp_rate_limits` for the plugin's attempt locking.                                                                                                                                               | Generated with `payload migrate:create`; applied in order with the other three on a fresh scratch DB 2026-11-24, after which the full suite (including 5 TOTP integration tests) passed. Down drops the three columns and two tables; enrolment data is lost, so never run it against a live database.                                                         |

### Rules

- Generate with the Payload CLI, read the SQL, run it against a copy of production data first.
- Data migrations (backfills, renames) are separate, idempotent and resumable.
- Take a backup before applying in production (`docs/OPERATIONS.md`).
- Unique indexes (slugs, `redirects.from`) are checked for duplicates before creation.

---

## 6. Seeds

| Command           | Environment                                  | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm seed:admin` | any (production needs a real email provider) | Implemented CP-2.1 in `src/seed/admin.ts`. Creates the first Super Admin without a password and issues a 24-hour one-time invite link. Email from `SEED_ADMIN_EMAIL`, or asks on a TTY. Refuses when a Super Admin already exists or the email is taken. Console mail provider prints the link (development only); production refuses `EMAIL_PROVIDER=console`.                                                                             |
| `pnpm seed:site`  | development, staging                         | Implemented 2026-11-26 in `src/seed/site-cli.ts` + `src/seed/site/`. Truncates content tables and both globals (users/audit logs untouched), then rebuilds a complete posted demo site: globals, 8 services, 5 locations, 6 products, 8 pages, 6 Pest Library articles and `placehold.co` images uploaded through the media collection. Refuses production. Sample contact facts and prices are placeholders (`content-plan.md`).           |
| `pnpm seed`       | development, staging                         | Appends one clearly labelled **SAMPLE** category and draft page, plus four **STARTER DRAFT** pages (About Us, Warranty, Terms and Conditions, Privacy Policy) whose bodies are `TODO(client)` placeholders and whose legal pair is flagged `isLegal`. Nothing is published. Leaves globals/contact settings untouched, refuses production, reads both globals first (fails fast if the globals config is broken) and is idempotent by slug. |

No seed ever contains real customer data or invented business facts presented as real. Sample content makes no service, qualification, results, price, or availability claims; sample records are drafts and must be replaced or removed before launch. Starter drafts contain only page labels and `TODO(client)` text so staff start from the right URLs without inventing copy.

---

## 7. Hooks that matter

- `beforeValidate`: apply limits, normalise phone numbers and slugs.
- `beforeChange`: publish gates (`docs/INLINE-EDITING.md` section 9), discount validation.
- `afterChange`: `revalidateTag` for affected pages and menus; write `price-history`; write `audit-logs` (implemented for users, publish/unpublish and deletes); auto-redirect on slug change.
- `afterDelete`: remove orphaned media references; log.
- Never put secrets or personal data in hook logs.
