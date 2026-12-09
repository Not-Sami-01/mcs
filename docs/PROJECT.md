# PROJECT — Architecture and Context

> **For AI agents:** this is the single source of truth for what is being built and why. Read it before suggesting or writing code. Keep it current (`AGENTS.md` section 3).

---

## 1. What is this?

A custom website for **Malaysian Care System (MCS)**, a pest control company in **Lahore, Pakistan**. It replaces a WordPress site that is currently down. Source requirements: `MCS_Website_Requirements.docx` (7 November 2026). A "detailed 17 page version" exists but has not been supplied; ask the client if more depth is needed.

**Goals**

- Turn visitors into calls, WhatsApp chats, free inspection bookings and quote requests.
- Let the MCS team manage pages, products, prices and leads without a developer.
- Rank locally: unique Lahore area pages, a blog, clean technical SEO.

**Additional requirements from the project owner (not in the docx)**

- **Supabase Storage** (S3-compatible) for file storage and **PostgreSQL** for the database.
- Every page and every **category > page** group is manageable in the admin panel.
- **Click-to-edit:** a logged-in admin clicks any content on the site and edits it in a content box, adding or removing items, within **fixed text limits** so the site never overflows.
- Structure reference: https://apexcore.pk/ (a competitor's pest control site). Used for layout ideas only. Do not copy its text or images.

---

## 2. Requirements summary

### Public site

- **Navigation:** Home, About Us, Services, Products, Locations, Warranty, Pest Library (blog), Contact Us. Header buttons: **Free Inspection** and **Get a Quote**.
- **Home sections:** hero (main keyword plus Call, WhatsApp, Free Inspection); trust strip (real numbers only); services grid and termite spotlight; why choose MCS and the "Malaysian Care difference" (only if provable); how it works in 5 steps; pricing guide with starting prices in PKR; warranty promise; who we serve (homes, builders, restaurants and hotels, schools, hospitals, factories); featured products and areas served; before and after, reviews, certificates; free inspection form; FAQs; latest blog articles; final call to action.
- **Other pages:** service detail, product detail, locations (city and area, unique local content each), Terms, Privacy, Warranty, Free Inspection (optional photo upload), Get a Quote, Contact Us.

### Admin panel

- Invite-only staff accounts, two-factor login, no public sign up.
- Roles: **Super Admin, Editor, Product Manager, Sales and Support**.
- Pages like WordPress: add, edit, duplicate, delete (trash and restore), blocks, draft/scheduled/published, preview, version history, menus, footer, SEO title and description on every page.
- Products: content, images, PKR rate, discount (percent or fixed) with start and end dates, pack sizes, stock status, safety documents, CSV import and export, price change history.
- Services and locations management, leads inbox (status, notes, assignment, export, email alert), media library, reviews, blog.

### Calls to action

- WhatsApp: floating button and mobile sticky bar with a prefilled message naming the page or product.
- Live chat widget (Tawk.to, Crisp or Chatwoot) that falls back to WhatsApp when nobody is online.
- Contact, Quote and Free Inspection forms with spam protection, saved to the leads inbox.
- Every call click, WhatsApp click and form submit is tracked.

### UI and UX

- Mobile first, tested on slow 4G and a mid-range Android phone.
- Clean, trustworthy, MCS brand colours and real photos.
- Short forms, large buttons, sticky call bar on mobile.
- **WCAG 2.2 AA.** Core Web Vitals pass and **Lighthouse mobile 90 or higher**.
- Built so an **Urdu** version can be added later.

### Security, SEO, analytics

See `docs/SECURITY.md` and `docs/SEO.md`. Headlines: HTTPS and headers, two-factor admin, validated forms, safe uploads with location data removed, daily backups with a tested restore, Cloudflare firewall, monitoring, vulnerability scan with all high and medium issues fixed, monthly updates; unique metadata, sitemap, schema, 301 redirects from old WordPress URLs, staging noindex and production crawlable, GA4, Search Console, Google Business Profile, launch content of 10 to 15 Lahore area pages and 6 blog articles.

### Out of scope for launch

Online checkout, customer accounts, Urdu content, native apps. Enquiry only, prices visible (to be confirmed by management, ADR-007).

---

## 3. Stack

| Layer | Choice | Notes |
|---|---|---|
| Runtime | Node.js current LTS | Check what Payload and Next.js require |
| Package manager | pnpm | Frozen lockfile in CI |
| Framework | Next.js latest stable, App Router | Check the installed version's docs; do not rely on memory |
| Language | TypeScript strict | No broad `any` |
| Styling | Tailwind CSS | Tokens in `docs/DESIGNS.md` |
| CMS and admin | Payload CMS 3 | Runs inside the same Next.js app |
| Database | PostgreSQL via Payload's Postgres adapter | Migrations in production |
| Files | Supabase Storage S3-compatible API | `@payloadcms/storage-s3` plus custom code for private uploads |
| Rich text | Payload Lexical | Blog and legal pages only; marketing pages use structured fields |
| Validation | Zod | Custom endpoints and server actions |
| Images | sharp | Resize, strip EXIF |
| Spam | Cloudflare Turnstile | Server-side verification |
| Email | Resend, Postmark or Amazon SES | Behind one `sendMail` function; provider chosen in Q10 |
| Tests | Vitest, Playwright, axe | `docs/QUALITY.md` |
| Hosting | Vercel or VPS | Undecided (ADR-012) |
| Edge | Cloudflare | DNS, firewall, bot protection, caching |

---

## 4. Architecture

### Request flow (public)

```
Visitor → Cloudflare → Next.js (static / ISR page)
                         └─ content read from PostgreSQL at build/revalidate time via Payload Local API
Forms   → /api/public/* route handlers → Zod → Turnstile → rate limit → PostgreSQL (+ Supabase Storage for photos) → email alert
```

### Request flow (staff, edit mode)

```
Staff browser (has Payload session cookie)
  → proxy sees the cookie → rewrites to the dynamic /edit/... route
  → edit route verifies session + role + 2FA state, renders DRAFT content with <Editable> wrappers
  → click content → content box → Server Action → Payload Local API (overrideAccess: false, user passed)
  → Save = draft. Publish = published version + revalidateTag
```

Full detail: `docs/INLINE-EDITING.md`.

### Content model in one paragraph

**Categories** form a tree (for example Services, Industries, Locations > Lahore). **Pages** are block-built documents that can sit in a category. **Typed collections** (services, locations, products, posts) hold structured data and share the same blocks, SEO group, drafts and versions. Everything is editable inline and in the admin panel. Details: `docs/DATABASE.md`.

### Where logic lives

| Concern | Location |
|---|---|
| Text and count limits | `src/cms/limits.ts` (single source) |
| Access control | `src/access/` helpers used by every collection |
| Pricing | `src/lib/pricing.ts` (pure, tested) |
| Storage | `src/lib/storage/` (public and private clients, encryption) |
| Forms | `src/app/api/public/*` plus `src/lib/forms/` |
| Block renderers | `src/components/blocks/` |
| Edit mode UI | `src/components/edit/` |

---

## 5. Roles

| Role | Can do |
|---|---|
| **Super Admin** | Everything: users, invites, settings, redirects, audit logs, legal page publishing |
| **Editor** | Pages, categories, services, locations, blog, reviews, menus and footer, SEO, media, inline editing, contact details in settings |
| **Product Manager** | Products, prices, discounts, pack sizes, stock, safety documents, CSV import and export, product media |
| **Sales and Support** | Leads inbox (status, notes, assignment, export), read-only view of content |

The full collection-by-role matrix is in `docs/DATABASE.md` section 4 and is enforced by tests.

---

## 6. Target repository layout

```
mcs-website/
├── AGENTS.md  CLAUDE.md  README.md
├── docs/                       # this documentation set
├── src/
│   ├── app/
│   │   ├── (frontend)/         # public site (static / ISR)
│   │   ├── (edit)/edit/        # dynamic edit-mode render, auth gated, noindex
│   │   ├── (payload)/          # Payload admin + REST/GraphQL
│   │   └── api/public|staff/   # custom route handlers
│   ├── payload.config.ts
│   ├── collections/  globals/  blocks/  fields/  access/  hooks/
│   ├── cms/                    # limits.ts, registry
│   ├── components/             # blocks, ui, layout, edit
│   ├── lib/                    # storage, email, turnstile, pricing, seo, rate-limit, crypto
│   ├── messages/               # en.json now, ur.json later
│   └── tests/
├── e2e/
├── migrations/
├── docker-compose.yml
└── .env.example
```

The Payload app creator's default layout differs slightly. Adapt it, and update this section to match reality.

---

## 7. Golden rules for any new feature

1. Write the data shape and limits first (`docs/DATABASE.md`, `limits.ts`), then the UI.
2. Every field a human can type into has a limit. Every list has a minimum and maximum.
3. Server enforces; client only helps.
4. Public routes stay static. Anything per-user goes in edit mode, staff routes or API handlers.
5. No claim without proof (`docs/CONTENT.md` section 10).
6. If it is not in the docs, it does not exist for the next agent.

---

## 8. Gotchas (add new ones here)

Verified while planning, 2026-11-17. Re-verify against installed versions.

| # | Gotcha | Consequence |
|---|---|---|
| 1 | **Supabase buckets are public or private, and Supabase Storage has no object versioning.** | Never store customer photos unencrypted; an overwrite or delete is permanent. See `docs/STORAGE.md`. |
| 2 | Supabase's S3 endpoint requires path-style addressing, and its S3 access keys are separate from the anon/service_role API keys. | Set `forcePathStyle: true`; read credentials from Storage → S3 Access Keys. One bucket (`vaultifier`) with `media/` and `leads/` prefixes. |
| 3 | Supabase's S3 endpoint is `https://<ref>.storage.supabase.co/storage/v1/s3` with the project's region. | Confirmed against current Supabase docs 2026-11-30. Still env vars, never hard-coded. |
| 4 | Supabase Storage throughput depends on the project plan. | Cache media in front. Keep one S3 client per process. Avoid per-request bucket listing. |
| 5 | Payload has no built-in two-factor login. | Spike in CP-2.2. |
| 6 | With the Postgres adapter and drafts enabled, `status` is a forbidden custom field name. | Use `leadStatus`, `stockStatus`, etc. Payload manages `_status`. |
| 7 | Payload trash (soft delete) is enabled per collection with `trash: true`. A trashed document cannot have a version restored until it is restored from trash. | Build the restore UI in that order. |
| 8 | Scheduled publish needs the Payload jobs queue running (autoRun on a VPS, or a cron hitting the jobs endpoint on Vercel). | Decide with hosting (ADR-012). Test it. |
| 9 | A reported Payload issue (payloadcms/payload #17508) describes sparse block arrays in Postgres with drafts plus localization. | Do not enable localization at launch (ADR-010). Re-check before Urdu. |
| 10 | Vercel request bodies are limited to about 4.5 MB. | Resize photos in the browser before upload, or use direct uploads. |
| 11 | Next.js 16 renamed `middleware` to `proxy` (verify against the installed version). | Use the correct file name and runtime. |
| 12 | Payload serves media through its own route unless direct bucket URLs are configured. | Delivery path decided in CP-1.1 (ADR-015): direct Supabase Storage URLs via `generateFileURL` once `SUPABASE_STORAGE_PUBLIC_BASE_URL` is set, Payload route until then (`docs/STORAGE.md` §4). |
| 13 | Dates: store UTC, display and apply discount windows in `Asia/Karachi`. | One helper; tests around boundaries. |
| 14 | The reference site shows lorem ipsum prices in dollars, counters starting at zero, typos ("Rodant", "Faislabad") and near-duplicate city pages. | Do not repeat these. |
| 15 | Payload logs emails to the console when no email adapter is configured (observed on first local admin request, 2026-11-19). | This is only suitable for local development. Configure a real adapter before invites, password resets or production email; provider is still open under ADR-010 / Q10. |
| 16 | Next.js `metadata` and `robots.ts` are generated at build time; the `SITE_ENV` used for `next build` controls their indexing directives. | Set `SITE_ENV` correctly during builds and runtime. Missing or invalid values must fail closed to noindex. Locally, `SITE_ENV=staging pnpm build` **before** `pnpm test:e2e`, or the noindex E2E test fails against a production-flavoured `.next` (CI builds staging first). |
| 17 | The `payload` CLI does **not** load `.env` files; `payload.config.ts` throws `DATABASE_URL is required` when run bare (observed 2026-11-19). Empty placeholder lines in a later-loaded env file (`.env.local` before `.env`) also clobber real values in Next builds. | Run CLI tasks with env sourced: `set -a; . ./.env.local; . ./.env; set +a; pnpm payload …`. Keep empty `KEY=` lines out of env files. |
| 18 | `users.access.admin` gates entry to the **whole** admin panel for every staff role (`canAccessAdmin`), not just the Users collection. | Never restrict it to super-admins or editors lose the panel. Per-collection access controls what each role does inside. |
| 19 | The Payload import map is generated, not automatic: a stale one logs `PayloadComponent not found … run the payload generate:importmap command` at runtime (seen on the admin dashboard, 2026-11-19). | Re-run `pnpm generate:importmap` after collection/component changes and commit `src/app/(payload)/admin/importMap.js`. |
| 20 | In collection hooks, `req.file.size` is `undefined` for non-image uploads after `generateFileData` rewrites `req.file` (observed 2026-11-19), although the type says `size: number`. | Measure `req.file.data.length` (fall back to `size`) in `beforeValidate` hooks; see `src/collections/Media.ts`. |
| 21 | `@payloadcms/storage-s3@3.94.0` declares Node engines `^22.23.5 \|\| ^24.22.3 \|\| >=26.13.1`; this machine and CI run 22.23.1. pnpm does not enforce it and everything passes. | Upgrade Node to ≥22.23.5 before the first production/Vercel deploy (tracked in `docs/PROGRESS.md` known issues). |
| 22 | **Migrating storage providers does not move existing objects.** The database stores filenames, not URLs. | Copy `media/` and `leads/` from the old bucket to Supabase before switching env vars, then verify object counts (`docs/STORAGE.md` §3). |
| 23 | Next 16's default `images.localPatterns` is `{pathname: '**', search: ''}` and `search` is compared as an **exact string**, so the image optimizer returns 400 `"url" parameter is not allowed` for any local URL that carries a query string (observed with Payload's `?prefix=media`, 2026-11-19). | If `next/image` is ever pointed at Payload media URLs, add an exact `localPatterns` entry for the query form — or drop the query / use direct storage URLs. Media delivery avoids the optimizer anyway (ADR-015). |
| 24 | A `pkill -f "next start"`/`pkill -f "next-server"` inside a shell one-liner matches the **script's own command line** (the pattern text is part of it) and SIGTERMs the whole script (exit 143, no output — observed 2026-11-21). | Use a pattern that cannot match its own text: `pkill -f 'next[-]server'`, `pkill -f 'next[ ]start'`. |
| 25 | A `next start` started earlier in the same session can survive its `pkill`, keep port 3000, and serve a **stale `.next`** — a rebuilt `index, follow` app then appears to still emit `noindex, nofollow` (observed 2026-11-21). | Before re-smoking: `pkill` the old server, confirm port 3000 is free (`ss -ltnp \| grep 3000`), then start. Verify against the running server, not only `.next/server/app/*.html`. |
| 26 | Payload's `/api/users/first-register` endpoint calls `payload.create({ overrideAccess: true })`, so `access.create` does **not** stop a stranger from registering the first user (verified in `node_modules/payload/dist/auth/operations/registerFirstUser.js`, 2026-11-23). | Block unauthenticated creates in a `beforeChange` hook (`src/access/first-user.ts`) and bootstrap the first Super Admin through `pnpm seed:admin` with a Local-API-only context flag. |
| 27 | Payload 3.94 requires a password on every auth-user create (Local API and HTTP) — `registerLocalStrategy` → `generatePasswordSaltHash` throws `ValidationError: password` when it is missing (`node_modules/payload/dist/collections/operations/create.js`, verified 2026-11-23). The admin create form supplies a required password field. | An invite-only account cannot be created "without a password": generate a random one server-side (or overwrite the typed value in `beforeChange`) and send the set-password link. |
| 28 | Payload's default console email adapter logs only `To` and `Subject`, **not the body** (`node_modules/payload/dist/email/consoleEmailAdapter.js`). | Invite links must be logged separately in development (`src/auth/invites.ts`), and production must not run on the console adapter (`pnpm seed:admin` refuses). |
| 29 | `@purposeinplay/payload-totp@0.5.1` issues its rotated auth JWT without Payload 3.94's `authVersion: 1` protected header, so Payload rejects the token (`JWT auth version mismatch`); it also hard-codes a 7-day `SameSite=Lax` cookie. Both are fixed by the pinned pnpm patch. | Re-check both patch hunks before any plugin upgrade; a version bump without the patch silently breaks verification. See ADR-008. |
| 30 | The plugin's proxy redirect needs the request pathname in an `x-pathname` header; without it the verify page can redirect-loop. Its admin redirect is a server component inside `<Suspense>`, so an HTTP client sees **200** with the redirect applied in the browser. | `src/proxy.ts` sets `x-pathname`; verify redirects with a browser, not by asserting a 3xx status from `curl`/`fetch`. |
| 31 | The plugin's admin-disable endpoint checks for a role literally named `admin`, but our roles are `super-admin`. | Use `/api/users/totp/reenroll` (`src/auth/totp.ts`) for Super Admin resets; do not rely on the plugin UI action. |
| 32 | The plugin's `forceSetup` option and `TOTPGuard`'s `forceSetup` prop both default to `true`. Setting only one to `false` still forces setup at the admin or API layer. | Since 2026-11-24 two-factor is optional: both are explicitly `false`, the deleted extra data-API guard is not reintroduced, and enrolled accounts remain gated by the plugin hook. |
| 33 | A Local-API user create with the bootstrap context but **no authenticated user always becomes `super-admin`**, whatever roles the data requests (CP-2.1 hook). | Tests that need a lower role must have a Super Admin create that user explicitly; a bootstrap-created fixture is never an Editor (this briefly made an access test pass for the wrong reason). |
| 34 | The TOTP plugin auto-writes to any collection with slug `audit-logs`, using its own field names (`authorEmail`, `type`, `changes`, `action: 'update'`). Our schema deliberately uses different fields. | The plugin's fallback write fails validation and is swallowed; the real entry comes from `onAuditEvent` (`src/audit/log.ts`). Never add the plugin's field names to the audit schema — it would create duplicate, detail-free rows. |
| 35 | Payload's `afterError` collection hook runs for REST/GraphQL errors but not for Local API login calls. | Failed-login audit entries cover the HTTP paths; the detection helper is unit-tested and can be called directly if a future in-process flow needs it. |
| 36 | Parallel Vitest workers each initialise Payload and run `pushDevSchema`; against a development database that is behind the config, two workers can race and one fails with Postgres `42710 duplicate_object` on an enum. | Run DB suites against a freshly **migrated** scratch database (no push work), or let one run finish first. The failure is environmental, not a test failure. |
| 37 | Google Fonts is unreachable from this build network, so `next/font/google` fails the build rather than falling back. | Interim system font stack; use `next/font/local` with the brand font files when Q6 arrives (docs/DESIGNS.md §2). |
| 38 | The Prisma-hosted database (`.env.local`) has a small connection cap; a one-off script can fail with `53300 too many connections for role "prisma_migration"` (44 sessions) while nothing on this machine is connected. | Retry — a later attempt usually gets in. Use a single `pg.Client`/`Pool({ max: 1 })` for scripts, and `client.end()` when done. A full `pg_dump` over the same link also stalls (an empty file after 5 minutes). |
| 39 | `scripts/backup-db.mjs` passes `--sslmode=require` to `pg_dump`, which rejects it on PostgreSQL client 18 (`unrecognized option`), so `pnpm backup:db` fails against the hosted database. | Pre-existing bug, not fixed yet. Until it is, run `pg_dump` yourself with the sslmode inside the conninfo (`--dbname "host=… sslmode=require"`), or back up only the affected tables before a schema change. |
| 40 | `payload migrate` always stops on "It looks like you've run Payload in dev mode" because `payload_migrations` carries the `dev` batch `-1` row (written by the Vitest push schema). `--force-accept-warning` does not skip it and stdin pipes do not satisfy the clack prompt. | Run it under a pty (`printf 'y\n' | script -qec "…payload migrate" /dev/null`) or answer interactively. The prompt is a confirmation only; it runs pending migrations, it does not drop data. |
