# PLAN — MCS Website Implementation

> **Status:** PLANNED (nothing implemented yet)
> **Prepared:** 2026-11-17
> **Source:** `MCS_Website_Requirements.docx` (7 November 2026) plus the inline-editing and storage requirements from the project owner.
> **Estimate:** about 4 to 6 weeks (from the requirements document; the developer confirms).

## How to use this plan

- Work in order. A **checkpoint** (`CP-x.y`) is a small, testable deliverable and ends with a git commit and tag (`AGENTS.md` section 4).
- Tick a box only when verified: `[x]` done, `[~]` partly done (add a note), `[ ]` not started. Add the date.
- Every checkpoint ends with the **checkpoint procedure**: checks pass, update PROGRESS.md, tick this file, update reference docs, commit, tag.
- If a business fact is missing, use a `TODO(client)` placeholder and keep going.

## Progress overview

| Phase | Description                                                     | Week (est.) | Status      |
| ----- | --------------------------------------------------------------- | ----------- | ----------- |
| 0     | Foundations: repo, scaffold, tooling                            | 1           | NOT STARTED |
| 1     | Data model, storage, media                                      | 1           | NOT STARTED |
| 2     | Admin security: invite-only, roles, 2FA, audit                  | 2           | COMPLETE    |
| 3     | Public site shell and blocks                                    | 2           | IN PROGRESS |
| 4     | Inline editing (click-to-edit content box)                      | 3           | NOT STARTED |
| 5     | Services, locations, products, blog, reviews                    | 3–4         | COMPLETE    |
| 6     | Leads, forms, WhatsApp, live chat, tracking                     | 4           | IN PROGRESS |
| 7     | SEO, redirects, analytics                                       | 5           | NOT STARTED |
| 8     | Hardening: tests, accessibility, performance, security, backups | 5           | NOT STARTED |
| 9     | Content load, UAT, launch, handover                             | 6           | NOT STARTED |

## Scope

**In scope for launch:** everything in `MCS_Website_Requirements.docx` sections 1 to 7, plus click-to-edit with text limits and Supabase Storage.

**Out of scope for launch** (record as future work, do not build): online checkout and payments (enquiry only, prices visible), customer accounts, Urdu content (but the site must be Urdu-ready), native mobile apps, loyalty or referral programmes.

---

## Phase 0 — Foundations

**Goal:** a repository that boots locally, with tooling that keeps quality honest from day one.

### CP-0.1 — Docs committed

- [ ] `git init`, branch `development`, add `.gitignore` (Node, Next, env, dumps, IDE)
- [ ] Commit all files in this docs set
- **Exit:** `git log` shows the docs commit; tag `cp-0.1` exists
- **Commit:** `checkpoint(CP-0.1): project docs and plan`

### CP-0.2 — Scaffold boots

- [x] Check current stable versions of Node, pnpm, Next.js, Payload, Tailwind (do not rely on memory). Record in `docs/QUALITY.md` (2026-11-19)
- [x] Scaffold with the official Payload app creator (Next.js + Payload + Postgres, TypeScript). Adapt the output to the structure in `docs/PROJECT.md` section 6 (2026-11-19; working scaffold, provenance inferred from generated setup structure)
- [x] `docker-compose.yml` with PostgreSQL for local development (2026-11-19; Docker unavailable here, database not started)
- [x] `.env.example` with names only (list in `docs/OPERATIONS.md`) (2026-11-19)
- [~] `/admin` loads, first user can be created locally, `/` renders a placeholder (2026-11-19; `/` and `/admin/login` and `/admin/create-first-user` returned 200; first user was not created)
- [x] `GET /api/health` returns OK and checks the database (no secrets in the response) (2026-11-19; live response 200 `{"ok":true}` with local PostgreSQL)
- **Exit:** `pnpm dev` works against local Postgres; `pnpm build` succeeds
- **Commit:** `checkpoint(CP-0.2): Next.js + Payload + PostgreSQL scaffold boots`

### CP-0.3 — Tooling and baseline

- [x] Scripts exist: `typecheck`, `lint`, `format:check`, `test`, `test:e2e`, `build` (2026-11-19)
- [x] ESLint flat config, Prettier, strict TypeScript (2026-11-19)
- [x] Vitest running with real tests; Playwright configured (2026-11-19; 3 unit tests and 2 E2E tests pass)
- [x] CI workflow: install with frozen lockfile, typecheck, lint, test, build (2026-11-19; workflow includes E2E too)
- [x] Baseline security headers (`docs/SECURITY.md` section C9), `SITE_ENV` switch with noindex for non-production (2026-11-19; non-prod E2E and prod smoke verified)
- [x] Record the baseline results in `docs/QUALITY.md` (2026-11-19; checks and clean audit recorded)
- **Exit:** all checks pass on a clean clone
- **Commit:** `checkpoint(CP-0.3): tooling, CI and quality baseline`

---

## Phase 1 — Data model, storage, media

**Goal:** the content model exists, files go to object storage, limits are enforced from one registry.

### CP-1.1 — Users, access helpers, Supabase Storage media

- [x] `users` collection with `roles` (`super-admin`, `editor`, `product-manager`, `sales-support`) and access helper functions (`docs/DATABASE.md`) (2026-11-19; 8 unit tests pass, typecheck/lint/build pass)
- [x] Storage account checked: endpoint and region confirmed against current storage docs; bucket created (the human creates accounts; see `docs/STORAGE.md`) (2026-11-19 Filebase, migrated to Supabase Storage 2026-11-30; one bucket `vaultifier`, two-bucket plan dropped, see `docs/STORAGE.md` §3)
- [x] `media` collection using the S3 storage adapter pointed at Supabase Storage (2026-11-19 on Filebase, migrated 2026-11-30; `@payloadcms/storage-s3`, prefix `media/`, no `acl` option set)
- [x] Spike: choose the media delivery path (Next image optimizer, Filebase gateway, or Cloudflare in front). Record in `docs/STORAGE.md` and `DECISIONS.md` (2026-11-19; all five candidates probed live, Supabase direct URL chosen for later with the Payload route as interim — ADR-015, `docs/STORAGE.md` §4. Evidence: direct URL gated on making the bucket public, Payload route 200 and now cached, optimizer 400 on `?prefix=media` under Next 16's default `localPatterns`, Cloudflare deferred until a domain exists)
- [x] Image processing on upload (resized variants, WebP/AVIF), required alt text (2026-11-19; thumb/card/hero in WebP + card/hero in AVIF, `withoutEnlargement`; `alt` required with `maxLength` from `src/cms/limits.ts`; server-side size caps)
- [x] Integration test: upload, read back, delete (2026-11-19; `src/collections/media.integration.test.ts`, 5 tests against the real bucket + local PostgreSQL, skipped in CI)
- **Exit:** an uploaded image appears on a test page with the right URL; alt text is enforced
- **Commit:** `checkpoint(CP-1.1): delivery path decision, media test page and initial migration` (the users/roles and media chunks were committed earlier as `40953fe` and `5e5a1a0`)

### CP-1.2 — Limits registry, categories, pages

- [x] `src/cms/limits.ts` with text and count presets (`docs/CONTENT.md` section 5) (2026-11-19)
- [x] Field factories that apply limits (`textField`, `textareaField`, `listField`, ...) (2026-11-19)
- [x] Test: every text field in every collection and block has `maxLength`; every array and blocks field has `maxRows` (2026-11-19; 22 tests in `src/cms/config.test.ts`)
- [x] `categories` collection (nested, parent/child) and `pages` collection (blocks layout, drafts, versions, scheduled publish, trash, SEO group) (2026-11-19)
- [x] Slug rules and reserved slugs (`admin`, `api`, `edit`, `_next`, ...), unique path per page (2026-11-19; 5 unit tests in `src/cms/slugs.test.ts`)
- [x] First set of blocks defined as data (full catalogue in `docs/CONTENT.md` section 6) (2026-11-19; 14 blocks implemented)
- **Exit:** admin can create a category and a page with blocks; saving a too-long field is rejected on the server (2026-11-19; verified in `src/collections/categories-pages.integration.test.ts`, 5/5 pass)
- **Commit:** `checkpoint(CP-1.2): limits registry, categories and pages`

### CP-1.3 — Globals and seed

- [x] `site-settings` global (company name, phones, WhatsApp, email, address, hours, timezone, social links)
- [x] `navigation` global (header menu, footer columns) with limits
- [x] `pnpm seed` creates sample content, clearly marked as sample (never in production)
- [x] Document collections and fields in `docs/DATABASE.md`
- **Exit:** a fresh database plus `pnpm seed` gives a browsable sample — verified 2026-11-21 on scratch `mcs_seed_verify` (SAMPLE category + draft page, idempotent re-run; see `docs/QUALITY.md` §2)
- **Commit:** `checkpoint(CP-1.3): site settings, navigation and seed data`

---

## Phase 2 — Admin security

**Goal:** only invited staff can sign in, with two-factor login and server-checked roles.

### CP-2.1 — Invite-only accounts

- [x] No public sign up. Creating users is Super Admin only. First Super Admin via `pnpm seed:admin` (2026-11-23; `src/access/first-user.ts` blocks Payload's first-register path, `pnpm seed:admin` implemented)
- [x] Invite email with one-time set-password link; expiry set (2026-11-23; 24 h, single use, ADR-016)
- [x] Lockout after failed logins; short admin session lifetime; secure cookie settings; CSRF and CORS allowlist (2026-11-23; 5 attempts / 15 min, 2 h session, `SameSite=Strict`, `Secure` in production, origin allowlist from `NEXT_PUBLIC_SITE_URL`)
- [x] Admin routes `noindex` and disallowed in `robots.txt` (2026-11-23; `X-Robots-Tag` + metadata `robots` + existing `/robots.txt` rule)
- **Exit:** tests prove a stranger cannot create or invite a user, and lockout triggers (2026-11-23; `src/collections/users.integration.test.ts` 6/6, anonymous create and first-register both 403 in a live smoke)
- **Commit:** `checkpoint(CP-2.1): invite-only staff accounts and lockout`

### CP-2.2 — Two-factor login

- [x] Spike (timebox): compare the community `payload-totp` plugin with a custom TOTP step built on Payload auth hooks. Check maintenance, Payload version support, how it handles REST and the Local API. Record the decision as ADR-008 (2026-11-24; plugin chosen, two incompatibilities patched — ADR-008)
- [~] TOTP enrolment (QR), verification on login, recovery codes (hashed), re-enrol by Super Admin (2026-11-24; enrolment/verify/recovery UI from the plugin and `/api/users/totp/reenroll` are done and tested. **Missing:** an admin-panel control for the re-enrol endpoint — the plugin's disable button checks for a role literally named `admin`, so Super Admins currently need the API/runbook. Add the button in CP-2.3)
- [x] TOTP secrets encrypted at rest (2026-11-24; AES-256-GCM with `TOTP_ENCRYPTION_KEY`, integration test asserts ciphertext)
- [~] Super Admin and Editor must enrol before reaching the admin or edit mode; all roles by launch (**reversed 2026-11-24 at the client's request: enrolment is optional**; `forceSetup` is off in the plugin and admin guard, the extra data-API guard was removed, and an opt-in admin-nav link was added. Enrolled accounts still verify on every path. Password + lockout + audit log protect unenrolled accounts)
- [x] Tests: an **enrolled** account cannot log in without a code on any path (admin UI, REST, Local API usage in custom code) (2026-11-24; `src/auth/totp.integration.test.ts` 5/5 + live browser smoke; one test now asserts unenrolled access is allowed)
- **Exit:** no staff session exists without a verified second factor (2026-11-24; password-only session is refused on the data API and redirected to verify in the admin)
- **Commit:** `checkpoint(CP-2.2): two-factor login with recovery codes`

### CP-2.3 — Audit log and role tests

- [x] `audit-logs` collection written by hooks (login, failed login, 2FA events, user changes, publish, delete, price change, export) (2026-11-24, completed CP-5.4 2026-11-26; create-only collection, Super Admin read, salted IP hash, no personal data. Login, failed login, 2FA setup/verify/recovery/re-enrol/lockout, user create/update/delete, publish/unpublish, delete, `price_change` (products and CSV saves) and `export` (product CSV) are all wired and tested. Failed-login detection runs on REST/GraphQL `afterError`; Local API login errors do not fire that hook)
- [x] Access test matrix generated from `docs/DATABASE.md` roles table: every role against every collection and operation (2026-11-24; `src/access/matrix.test.ts` parses §4 and covers all implemented collections, globals and anonymous reads)
- [x] Admin experience polish — **added after the plan was written** (2026-11-28; branded login/nav mark, green admin theme in `custom.scss`, and a custom dashboard with content counts, draft totals, recent edits, quick actions and the latest audit entries). Registered through `admin.components.graphics` and `admin.components.views.dashboard`; no Payload components forked
- **Exit:** role tests pass; audit entries appear for the listed events (2026-11-24; 116/116 tests, audit integration 4/4, matrix 13/13; price/export deferred as noted)
- **Commit:** `checkpoint(CP-2.3): audit log and role access tests`

---

## Phase 3 — Public site shell and blocks

**Goal:** the public site renders from CMS content, fast and accessible, with no editing UI yet.

### CP-3.1 — Design system and layout

- [x] Design tokens as CSS variables and Tailwind theme (`docs/DESIGNS.md`). Brand colours are placeholders until the client supplies them (2026-11-24; `src/app/(frontend)/globals.css` with `@theme inline`)
- [x] Header (menu from global), footer, mobile sticky call bar, floating WhatsApp (stubs wired to settings) (2026-11-24; contact facts render only when saved, menu has catalogue fallbacks, desktop nav starts at 1280 px)
- [~] `next/font`, skip link, focus styles, reduced-motion, logical CSS properties (Urdu-ready) (2026-11-24; skip link, focus ring, reduced motion and logical utilities done. **`next/font` not used:** brand fonts are pending Q6 and Google Fonts is unreachable from the build network, so an interim system stack is used — switch to `next/font/local` when files arrive)
- [x] UI strings in a message catalogue, not hard-coded (2026-11-24; `src/messages/en.json` + typed accessor)
- **Exit:** layout passes an axe check at 360 px and 1280 px (2026-11-24; `tests/e2e/accessibility.spec.ts`, 6/6 E2E with the skip-link check)
- **Commit:** `checkpoint(CP-3.1): design tokens, header, footer and sticky bars`

### CP-3.2 — Block renderers and page routes

- [x] One server component per block in the catalogue; each handles missing or maximum content without overflow (defensive CSS in `docs/DESIGNS.md`) (2026-11-24; all 14 types in `src/components/blocks/`, registry in `index.tsx`)
- [x] Catch-all route for pages and category pages; static generation with ISR; `afterChange` hooks revalidate by tag (2026-11-24; required `[...segments]` route, tags `pages` and `site-chrome`, 300 s)
- [x] 404 and error pages; `notFound` for unpublished (2026-11-24; `/[...segments]` returns 404 for drafts and unknown paths)
- **Exit:** a seeded page renders every block type; unpublishing returns 404 (2026-11-24; one renderer test mounts all 14 block types in a single page, integration test unpublishes a page and gets no result. The committed seed page stays a draft by design, so it correctly 404s in E2E)
- **Commit:** `checkpoint(CP-3.2): block renderers and page routes with revalidation`

### CP-3.3 — Home and static pages

- [x] Home built from blocks in the order from `docs/CONTENT.md` section 7 (2026-11-24; `/` loads the published `pages` document with path `home` through the shared `PageView`, and shows a neutral noindex holding state until staff publish it. Block order lives in the document's layout, per §7)
- [~] About Us, Warranty, Terms, Privacy as pages (legal text marked `TODO(client): lawyer review`) (2026-11-24; `pnpm seed` adds all four as drafts with `TODO(client)` bodies; the legal pair is flagged `isLegal`. **Missing:** client-approved copy for About and Warranty, and lawyer-reviewed Terms/Privacy — publishing is a content decision, nothing is invented in code)
- **Exit:** Lighthouse mobile run recorded in QUALITY.md (not yet gated) (2026-11-24; Lighthouse 12 mobile on a published-home fixture: performance 99, accessibility 100, LCP 1.4 s, CLS 0, TBT 140 ms. SEO 54 is staging `noindex`; cold first run scored 89 performance)
- **Commit:** `checkpoint(CP-3.3): home page and static pages from blocks`

---

## Phase 4 — Inline editing

**Goal:** staff click any content on the real site and edit it in a content box with enforced limits. Spec: `docs/INLINE-EDITING.md`.

### CP-4.1 — Edit route and content box for text fields

- [x] Proxy rewrites staff requests to the dynamic edit route; public routes stay static (2026-11-24; a `payload-token` cookie rewrites GET/HEAD to `/edit/*`, `?view=visitor` opts out; anonymous and non-Editor sessions fall back to the public page. Matcher excludes API, admin, edit, assets)
- [x] Edit route verifies session and role, sets `private, no-store` and `noindex` (2026-11-24; `getEditSession` re-checks session, Editor/Super Admin role and TOTP state; loads the draft with `overrideAccess: false`; headers verified live)
- [x] `<Editable>` wrapper, outline on hover and focus, keyboard-operable "Edit" control (2026-11-24; outline uses `outline`/`offset` so no layout shift; `aria-haspopup="dialog"`; focus returns to the trigger on close)
- [~] Content box drawer (bottom sheet on mobile) for text, textarea, select, link, number fields with live counters and hard stops (2026-11-24; text, textarea, select and number are in the derived registry. **Link fields are deferred to CP-4.2** with the other group/repeater controls; `maxLength` gives the client hard stop and the server re-validates)
- [x] Server actions save to a **draft** with role checks and server-side limit validation (2026-11-24; `saveDraftAction` → `saveBlockDraft`, Local API with the staff user and `overrideAccess: false`; unknown fields and over-limit values rejected)
- **Exit:** an Editor changes a headline inline; visitors still see the published version (2026-11-24; integration test saves a draft as an Editor and asserts the published doc keeps the old headline; live smoke shows draft markup only with a staff cookie)
- **Commit:** `checkpoint(CP-4.1): edit mode and content box for text fields`

### CP-4.2 — Lists, images, links, blocks

- [x] Repeaters with add, remove, reorder (buttons first, drag as extra), min/max enforced (2026-11-25; recursive registry + `EditFields`; move up/down/remove disable at the bounds, add disabled at max; server re-checks `minRows`/`maxRows`)
- [x] Image field with media picker and required alt text (2026-11-25; existing-library `<select>` with thumbnail plus upload to `/api/media`; alt is required before upload and the media collection itself requires it)
- [x] Add, duplicate, hide, delete and reorder whole blocks within allowed types and `maxRows` (2026-11-25; per-section toolbar, 30-block cap, last block cannot be deleted; `hidden` checkbox added to every block, public renderer skips hidden blocks and edit mode shows a ghost)
- [x] Global regions editable: menu, footer, contact details in settings (2026-11-25; **via staff-bar buttons** opening the content box, not inline wrappers, because the shared layout is static. `navigation` exposes header/footer arrays; `site-settings` exposes contact fields only — chat, alert recipients and retention stay Super Admin only)
- **Exit:** every block in the catalogue is editable in edit mode (2026-11-25; the registry covers all 14 implemented blocks including `trustStrip` via its repeater; browser smoke added a stat, saved a draft and hid the section)
- **Commit:** `checkpoint(CP-4.2): repeaters, images and block management inline`

### CP-4.3 — Draft, publish, concurrency, versions

- [x] Save draft, Publish, Discard; scheduled publish from the content box (2026-11-26; page-level controls live in the staff bar because publishing is per document. `publishPage` runs the §9 gates, `discardPageDraft` restores the published content, and `schedulePagePublish` queues Payload `schedulePublish` jobs (publish and optional unpublish) through `payload.jobs`; `/api/cron/jobs` runs them, protected by `CRON_SECRET`)
- [x] Optimistic concurrency: edit conflict shown with choices (2026-11-26; every draft save carries `expectedUpdatedAt`; a stale one returns `CONFLICT` plus the saved field values. The box offers Reload theirs, Keep mine and See differences, which lists Yours/Theirs per changed field)
- [x] Version history with restore; publish gates (proof notes, legal pages Super Admin only) (2026-11-26; `listPageVersions`/`restorePageVersion` restore as a draft, versions are scoped to the page, gates cover metadata, `TODO(client)`, trust-strip proof notes, our-difference proof notes, legal pages)
- [x] Accessibility: focus trap, Escape, announcements; mobile layout tested (2026-11-26; drawer traps Tab, Escape saves-or-confirms, conflict and status are live regions, 360 px covered by the E2E)
- **Exit:** e2e test covers edit, limit rejection, publish, conflict, restore (2026-11-26; `tests/e2e/edit.spec.ts` runs the whole flow, including the 360 px viewport)
- **Commit:** `checkpoint(CP-4.3): draft/publish flow, conflicts and version restore`

---

## Phase 5 — Services, locations, products, blog

### CP-5.1 — Services

- [x] `services` collection and detail template: signs, treatment steps, products used, starting price, areas served, FAQs (2026-11-26; title, slug, category, icon, short description, hero image, 3–10 signs, 3–8 treatment steps, 3–8 FAQs, optional price + unit, optional extra blocks, SEO, order; drafts + scheduled publish + trash. **`productsUsed` and `areasServed` deferred** until the products (CP-5.3) and locations (CP-5.2) collections exist — Payload rejects relations to unregistered collections)
- [x] Services index and grid block (auto and manual) (2026-11-26; `/services` lists published services; `servicesGrid` renders auto or a 4–12 manual pick, drops unpublished ids, and renders nothing when empty. `/services/[slug]` is SSG with per-service metadata and a not-found 404)
- **Exit:** a published service is reachable at `/services/[slug]`; drafts stay 404 (2026-11-26; integration test proves draft invisibility, publish, list order and stable published content, plus role denial and list-minimum rejection; live smoke returned 200/200/404)
- **Commit:** `checkpoint(CP-5.1): services collection and pages`

### CP-5.2 — Locations

- [x] `locations` (city, area, nested), unique-local-content publish gate, similarity warning (2026-11-26; city/area tree with a parent-city rule, publish gate on 400+ characters of local notes, 3 neighbourhoods, 2 pests, 1 service and 3 FAQs; 60% similarity writes a sidebar warning and 80% refuses the publish. `.drafts`, scheduled publish and trash on)
- [x] City and area routes; optional city × service pages (2026-11-26; `/locations` static index, `/locations/[city]` and `/locations/[city]/[area]` SSG with per-page metadata and a 404 for drafts; a city page lists its published areas. City × service pages come from the service's new `areasServed` relation, rendered on the service page and the location page's services list, so no separate route is needed)
- **Commit:** `checkpoint(CP-5.2): locations with unique content gate`

### CP-5.3 — Products and pricing

- [x] `products` with pack sizes, PKR rate, discount (percent or fixed), start and end dates, stock status, safety documents (2026-11-26; Super Admin/Product Manager write, Editor/Sales read, drafts + schedule + trash; discount validated on save — percent 1–90, fixed below the cheapest pack, end not before start. Images are optional so a product can be saved before photos arrive)
- [x] One tested pricing function (`src/lib/pricing.ts`); discounts apply on dates in Asia/Karachi (2026-11-26; inclusive date windows evaluated with `Intl` in `Asia/Karachi`; percent rounds to whole rupees, fixed never goes below zero; 16 unit tests include the UTC/Karachi midnight boundary)
- [x] `price-history` written by hooks on every price or discount change (2026-11-26; one row per changed pack on a published save, opening rates on create, `oldDiscount`/`newDiscount` snapshots, plus one `price_change` audit entry; create-only and readable by Super Admin/Product Manager only)
- [x] Product detail page: images, price, discount, pack size, description, how to use, safety info, Order on WhatsApp, Add to Quote (2026-11-26; `/products` index and `/products/[slug]` SSG with 300 s ISR, a client pack selector showing the active-only discount and stock status, a WhatsApp order link prefilled with the product, pack and URL, and Add to Quote linking to `/get-a-quote` with the product and pack — the basket itself is CP-6.4). `services.productsUsed` is now registered and rendered
- **Commit:** `checkpoint(CP-5.3): products, pricing function and price history`

### CP-5.4 — Product CSV import and export

- [x] Export; import with dry-run preview, row-level errors, size caps, role check, history entries (2026-11-26; `/api/staff/products/export` and `/api/staff/products/import`, one row per pack grouped by slug. Super Admin/Product Manager only, enrolled accounts must have completed 2FA, browser requests must be same-origin. Caps 1 MB / 500 rows; dry-run writes nothing; commit applies only when every row is valid (fail closed). Export is formula-injection safe and writes an `export` audit entry; imports record `price-history` with `source: csv` and one `price_change` audit entry per save. 20 new tests: parser/serialiser 7, planner/export 10, apply integration 3)
- [x] Evaluate the official import-export plugin first; build custom only if it cannot meet the rules (2026-11-26; `@payloadcms/plugin-import-export` v3.94.1 evaluated. Its preview is field mapping, not a synchronous row-level dry run; imports write in job batches; it adds S3-backed `exports`/`imports` upload collections. ADR-017 records the custom decision)
- **Commit:** `checkpoint(CP-5.4): product CSV import and export`

### CP-5.5 — Blog (Pest Library) and reviews

- [x] `posts` with restricted rich text, character cap, categories (2026-11-26: `posts` collection, published queries/cache tag, migration and 6 seeded articles; the body validator now descends into the Lexical root, so the `postBody` cap is enforced on every save — fixed 2026-11-28)
- [x] Pest Library index and post pages (2026-11-26: `/pest-library` static list, `/pest-library/[slug]` SSG with metadata, related services/locations and CTA)
- [x] `reviews` with source and verification (2026-11-28: collection with reviewer, city, text, 1–5 rating, source, date, permission flag and `verified`; anonymous reads return verified reviews only; `reviews` block selects 3–9 verified reviews and re-validates the flag at render time)
- **Commit:** `checkpoint(CP-5.5): pest library and reviews`

---

## Phase 6 — Leads, forms, CTAs

### CP-6.1 — Leads inbox

- [x] `leads` collection, statuses, notes, assignment, CSV export, email alert on new lead (2026-11-28; contact/quote/inspection types, six statuses, notes with author/time, assignee, quote items, consent + retention stamps. `/api/staff/leads/export` is role-gated, filterable and formula-safe. New leads email the settings recipients (env fallback); delivery or failure is recorded on the lead. Photos wait for CP-6.3)
- [x] Access: Sales and Support and Super Admin only (2026-11-28; matrix test covers all roles; only a Super Admin may delete)
- **Commit:** `checkpoint(CP-6.1): leads inbox with status, notes and email alerts`

### CP-6.2 — Public forms

- [x] Contact, Get a Quote, Free Inspection forms; short; Zod on server; Turnstile; honeypot; rate limit (2026-11-28; one validated service behind `POST /api/public/leads`, every text field capped from `limits.ts`, phone normalised to `+92…`, 5 requests per 15 minutes per salted IP in `rate_limits`. Turnstile fails closed in production; without a secret it is skipped in development/staging)
- [x] Accessible errors, no re-asking known data, works without JavaScript where practical (2026-11-28; inline field errors with `aria-invalid`/`aria-describedby`, an alert summary with focus, native labels and browser validation. The same `<form>` posts normally without JavaScript and the route answers with a plain HTML page. The quote basket prefill waits for CP-6.4)
- **Commit:** `checkpoint(CP-6.2): contact, quote and inspection forms with spam protection`

### CP-6.3 — Photo upload pipeline

- [x] Client resize, server type and size checks, strip location data (EXIF), encrypt, store in private bucket, staff-only viewer that decrypts (2026-11-29; canvas resize to 1600 px in the browser, magic-byte sniffing plus a sharp re-encode to JPEG on the server, AES-256-GCM with a fresh IV per file, ciphertext only under `leads/<uuid>.bin`, metadata in `lead-photos`. Up to 3 photos of 2 MB, Turnstile and 10 uploads per 15 minutes. `GET /api/staff/lead-photos/[id]` checks session, role and second factor, decrypts in memory and streams with `private, no-store`; the lead panel shows thumbnails)
- [x] Retention setting and delete tool (2026-11-29; the existing 24-month `retentionMonths` dates each lead, and the cron pass now deletes unclaimed uploads after an hour and leads past `retainUntil` together with their photos. `DELETE /api/staff/lead-photos/[id]` is Super Admin only and audited; deleting a lead removes its photos before the row goes)
- **Commit:** `checkpoint(CP-6.3): safe customer photo upload`

### CP-6.4 — WhatsApp, quote basket, live chat, tracking

- [x] Floating WhatsApp and mobile sticky bar with prefilled page or product name (2026-11-29; both build the `wa.me` message on the client from the page title and URL, so a product page sends the product name; a no-JavaScript visitor still gets the saved generic greeting link)
- [x] Quote basket (Add to Quote) feeding the quote form (2026-11-29; `Add to Quote` writes product, pack and quantity to `localStorage`, then opens `/get-a-quote`; the form shows the basket with quantity and remove controls and submits it as the lead's `items` (max 20). The link also carries the item in the query string as a no-storage fallback)
- [x] Live chat widget loaded lazily, falls back to WhatsApp when nobody is online or outside hours (2026-11-29; `NEXT_PUBLIC_CHAT_PROVIDER` / `NEXT_PUBLIC_CHAT_ID` select Tawk.to or Crisp; the script is only fetched on the first click. Site Settings → chat hours are read as an explicit `HH:MM–HH:MM` range in the saved timezone; outside it, when the provider reports offline, or when the script fails within 8 s, the click opens WhatsApp instead. Chatwoot stays on the WhatsApp fallback until a base URL is configured)
- [x] Events tracked: call click, WhatsApp click, each form submit, add to quote, chat open (2026-11-29; GA4 loads with `lazyOnload` only when `NEXT_PUBLIC_GA4_ID` is set. One delegated listener reads `tel:` and WhatsApp links with their `data-track-location`/`data-track-product`, and explicit calls cover `form_submit`, `generate_lead`, `add_to_quote` and `chat_open`. No personal data is sent)

- **Commit:** `checkpoint(CP-6.4): WhatsApp, quote basket, live chat fallback and tracking` (2026-11-29)

---

## Phase 7 — SEO and analytics

### CP-7.1 — Metadata, sitemap, schema

- [x] Unique title and description on every page (publish gate), canonical, Open Graph, sitemap, robots, JSON-LD (`docs/SEO.md`) (2026-11-29; `src/cms/seo.ts` builds title, description, absolute canonical, Open Graph and Twitter tags for every route. A `uniqueSeoHook` rejects publishing a pages, services, products, locations or posts document whose effective meta title or description repeats another published document, and the inline publish gate reports the field. `src/app/sitemap.ts` lists published pages, services, products, cities, areas and posts with `lastmod`; robots advertises it only in production. JSON-LD: site-wide Organization/LocalBusiness, Service, Product with priced offers, city/area Service and Article, each with a BreadcrumbList)
- **Commit:** `checkpoint(CP-7.1): metadata, sitemap and structured data` (2026-11-29)

### CP-7.2 — Redirects and indexing gate

- [~] Recover old URL list; redirects collection with import; 301 map tested (2026-11-29; collection, runtime 301/302 resolution from a cached lookup, automatic redirects on published path changes, dry-run/commit CSV importer with loop and chain rejection, and integration tests are built. **Blocked:** no old WordPress domain, backup or Search Console export is available, and a web search did not identify the old site, so the real URL list has not been recovered or imported)
- [x] Staging: noindex (meta and header). Production: crawlable. Automated check for both (2026-11-29; `src/config/indexing.test.ts` imports the real next.config under `SITE_ENV=staging` and `production`, alongside the robots/meta assertions. The live-domain manual check remains a launch gate)
- **Commit:** `checkpoint(CP-7.2): 301 redirects and indexing gate`

### CP-7.3 — Analytics

- [~] GA4 with events from CP-6.4, Search Console verification, Google Business Profile checklist (2026-11-29; GA4 loader/events were already built in CP-6.4, the root layout now emits the Search Console HTML-tag verification from `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, and `docs/SEO.md` §7 carries the Business Profile checklist. **External, not code:** create the GA4 property and mark key events, verify the production property and submit the sitemap, and complete/verify the Business Profile)
- **Commit:** `checkpoint(CP-7.3): analytics and search console`

---

## Phase 8 — Hardening

### CP-8.1 — Tests and accessibility

- [~] Unit, integration and e2e coverage per `docs/QUALITY.md`; axe on every template; manual keyboard and screen reader pass (2026-11-30; **409/409 Vitest across 66 suites** and **12/12 Playwright**; the axe spec resolves one published page per template from the sitemap and checks home, every index, service, product, city, area, Pest Library article, form, legal page and the 404 at **360 px and 1280 px**. A second spec signs in as a Super Admin and checks `/admin/login`, the custom dashboard, the edit route and the open content box with axe; it found the dashboard Published/Draft badges below contrast, now fixed for light and dark themes. The earlier sweep found and fixed a colour-only breadcrumb link on area pages. **Pending:** the manual keyboard and screen-reader pass on home, a service page, the forms and the content box)
- **Commit:** `checkpoint(CP-8.1): test suite and accessibility audit` (automated coverage is uncommitted; checkpoint stays open until the manual pass)

### CP-8.2 — Performance

- [~] Lighthouse mobile 90 or higher on home, service, product, location, post; Core Web Vitals pass; tested on throttled slow 4G and a mid-range Android phone (2026-11-30; Lighthouse 12.8.2 mobile, simulated slow 4G: **home 95, service 95, product 92, location 94, post 94**; CLS **0** everywhere, TBT 150–250 ms, first-load JS 165–169 KB (under the 170 KB budget), accessibility 100. **LCP 2.0–2.9 s** — above the 2.5 s target on service/product/post because the Payload media route fetches each image from object storage (two S3 round trips: HEAD then GET). Public media now sends `Cache-Control` so browsers/CDNs can keep it; a public Supabase bucket URL or Cloudflare is needed for a stable cold-load LCP under 2.5 s. No physical mid-range Android or field Core Web Vitals data)
- **Commit:** `checkpoint(CP-8.2): performance pass` (score target met; stays open on LCP/media delivery and the real-device check)

### CP-8.3 — Security pass

- [~] Walk `docs/SECURITY.md` launch gates; dependency audit; vulnerability scan; fix every high and medium finding (2026-11-30; `pnpm audit` reports **no known vulnerabilities** for production and all dependencies; git history contains only `.env.example` (names, no values) and no private keys; a grep review found every non-test `overrideAccess: true` confined to server hooks/routes whose callers already enforce session/role/secret, with comments on the write-only collections. **Independent scan done and now gated in CI:** `osv-scanner` v2.7.1 (GitHub release binary — it is not an npm package) scanned `pnpm-lock.yaml`: **931 packages, no issues found**, and a `security` job in `.github/workflows/ci.yml` re-runs it on every push and pull request; there is no container image to scan; **Open:** the CSP now lists a full directive set scoped to self, Supabase media, Turnstile, GA4, Sentry and Tawk.to/Crisp (verified in the served header), but stays `Content-Security-Policy-Report-Only` until staging reports are clean and a nonce removes `'unsafe-inline'` from `script-src`; the deploy-dependent gates (HTTPS scanner, Cloudflare WAF/bot rules, monitoring, account 2FA) remain)
- **Commit:** `checkpoint(CP-8.3): security hardening and scan fixes`

### CP-8.4 — Backups and monitoring

- [~] Daily database backups, **restore tested**, file bucket recovery plan, uptime and error monitoring, Cloudflare firewall and bot rules (2026-11-30; `scripts/backup-db.mjs` dumps in custom format with a SHA-256 sidecar and 14-daily/8-weekly retention; `scripts/restore-check.mjs` verifies the checksum, restores into a throwaway database, checks row counts and drops it — **PASS recorded** in `docs/OPERATIONS.md` §4 with 15 migrations, 1 user, 22 media, 8 pages, 8 services, 19 products, 5 locations and 6 posts; `scripts/mirror-bucket.mjs` copies the bucket to the `vaultifier-archive` bucket preserving keys — **the archive bucket now exists and the first real run copied 132 objects (1.73 MB), a second run skipped all 132, and all 132 SHA-256 hashes matched**. `/api/health` already returns 200/503 from a real database round trip. **External, not code:** schedule the daily/weekly jobs, choose and configure uptime/error monitoring, Cloudflare WAF/bot rules, and confirm the hosted-database restore)
- **Commit:** `checkpoint(CP-8.4): backups, restore test and monitoring` (code, documentation and the archive bucket are done; checkpoint stays open on external scheduling, the hosted-database restore and monitoring accounts)

---

## Phase 9 — Launch

### CP-9.1 — Content load

- [ ] 10 to 15 Lahore area pages, 6 blog articles, services, products, legal pages reviewed by a lawyer
- **Commit:** `checkpoint(CP-9.1): launch content loaded`

### CP-9.2 — UAT on staging

- [ ] Management walkthrough, staff training on edit mode and leads, all launch gates checked
- **Commit:** `checkpoint(CP-9.2): staging UAT complete`

### CP-9.3 — Go live

- [ ] DNS, HTTPS, production env, redirects verified, sitemap submitted, production indexable, staging noindex confirmed
- **Commit:** `checkpoint(CP-9.3): production launch`

### CP-9.4 — Handover

- [ ] Accounts owned by MCS, runbook, monthly security update routine, maintainer named
- **Commit:** `checkpoint(CP-9.4): handover and maintenance routine`

---

## Launch gates (all must be ticked)

- [ ] HTTPS everywhere, security headers verified
- [ ] Two-factor admin login, server-side role checks, lockout tested
- [ ] Forms validated, spam protection on, uploads safe, location data stripped from photos
- [ ] Daily backups with a **tested restore**
- [ ] Cloudflare firewall and bot protection on; error and uptime monitoring on
- [ ] Vulnerability scan done; no open high or medium issues
- [ ] Lighthouse mobile 90 or higher; Core Web Vitals pass; WCAG 2.2 AA checked
- [ ] Unique title and description on every page; sitemap; schema; 301 redirects tested
- [ ] Staging is noindex; production is crawlable (both checked)
- [ ] GA4, Search Console connected; Google Business Profile ready
- [ ] No placeholder content, no `TODO(client)` left in published pages
- [ ] Legal pages reviewed by a lawyer
- [ ] MCS owns domain, repository, hosting, database, storage and email accounts

## Risks

| Risk                                               | Impact                              | Mitigation                                                                |
| -------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------- |
| Missing business facts (prices, warranty, numbers) | Blocks content, delays launch       | Placeholders and gates; ask early (`DECISIONS.md`)                        |
| Old WordPress URLs not recoverable                 | SEO loss                            | Start recovery now: Search Console, hosting backup, Internet Archive      |
| Payload has no built-in two-factor                 | Delay in CP-2.2                     | Timeboxed spike; fall back to custom TOTP                                 |
| Public bucket or object URL leak                   | Customer photo exposure             | Encrypt before upload (`STORAGE.md`)                                      |
| Inline editor complexity                           | Schedule slip                       | Structured fields first; rich text stays in admin panel                   |
| Vercel or VPS undecided                            | Rework in uploads, jobs, DB pooling | Constraints recorded in `OPERATIONS.md`; decide before CP-1.1 if possible |
| Thin, duplicated location pages                    | Poor search ranking                 | Unique content gate and similarity check (CP-5.2)                         |
