# src

## Overview

MCS Website source tree: a Next.js 16 App Router frontend, a Payload CMS 3 backend on Postgres, an inline draft editor and the domain modules that support them. Runtime entry points are the Next.js routes under `app/`; `payload.config.ts` defines the CMS.

## Interface

- `payload.config.ts` — Payload config: Postgres adapter, S3 storage, TOTP plugin, Lexical, collection/global registration, audit registration, admin components, CORS/CSRF origins, GraphQL and jobs [`payload.config.ts:buildConfig`].
- `payload-types.ts` — generated TypeScript types for documents, collections and globals; regenerate after any schema change [`payload-types.ts:Page`].
- `proxy.ts` — Next.js 16 proxy: TOTP gate for `/admin`, redirect lookup for old URLs, and rewrite of signed-in browser GETs to `/edit` [`proxy.ts:proxy`].
- Directories:
  - [`access/`](./access/README.md) — shared role predicates.
  - [`app/`](./app/README.md) — routes, route handlers, server actions, metadata routes.
  - [`audit/`](./audit/README.md) — append-only audit trail.
  - [`auth/`](./auth/README.md) — session, lockout and two-factor helpers.
  - [`blocks/`](./blocks/README.md) — Payload block schemas.
  - [`cms/`](./cms/README.md) — published reads, caches, SEO, themes, slugs.
  - [`collections/`](./collections/README.md) — Payload collections and hooks.
  - [`components/`](./components/README.md) — public, admin and edit React components.
  - [`config/`](./config/README.md) — environment, site URL and security policy.
  - [`csv/`](./csv/README.md) — CSV parsing and formula-safe serialisation.
  - [`edit/`](./edit/README.md) — inline-editing domain logic.
  - [`globals/`](./globals/README.md) — site settings, navigation, catalogue copy.
  - [`leads/`](./leads/README.md) — lead intake, spam control, notifications.
  - [`lib/`](./lib/README.md) — small shared utilities.
  - [`messages/`](./messages/README.md) — English UI copy catalogue.
  - [`migrations/`](./migrations/README.md) — ordered schema/data migrations.
  - [`photos/`](./photos/README.md) — encrypted customer photos and retention.
  - [`seed/`](./seed/README.md) — non-production and demo seed scripts.
  - [`staff/`](./staff/README.md) — staff roles and access rules.

## Invariants

- All environment configuration is read through `config/`; `payload.config.ts` throws at startup for missing required variables and never prints their values [`payload.config.ts:requireEnv`].
- Collection/global definitions are the schema source of truth; `payload-types.ts` and the database must be regenerated/migrated from them [`collections/index.ts:COLLECTIONS`] [`globals/index.ts:GLOBALS`].
- Public reads go through `cms/` and always filter published content; raw Payload access is not used by public components [`cms/pages.ts:findPublishedPage`].
- Staff writes go through the Local API with `overrideAccess: false` as the signed-in user; access predicates live in `access/` and `staff/` [`access/README.md`](./access/README.md).
- The proxy is a routing/convenience layer only; every route and action re-checks session, role and two-factor state [`proxy.ts:proxy`].
- Only English (`en`) UI copy exists; all user-facing strings live in the message catalogue or the CMS [`messages/en.json:en`](./messages/README.md).

## Side Effects

- Importing `payload.config.ts` requires `DATABASE_URL`, `PAYLOAD_SECRET` and the five Supabase storage variables [`payload.config.ts:requireEnv`].
- The app reads/writes Postgres, Supabase Storage and (when configured) Turnstile, email, GA4 and chat providers.
- `proxy.ts` performs a redirect-table query on every matched public request [`proxy.ts:proxy`].

## Verification

- Run: `pnpm test`
