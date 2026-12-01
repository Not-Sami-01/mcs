# migrations

## Overview

Ordered Payload/Postgres migrations that evolve the schema and data. `migrations` is the registry Payload runs; each module exports `up` and `down`.

## Interface

- `migrations` — every migration in order, each `{ up, down, name }` [`index.ts:migrations`].
- Initial schema and categories/pages/globals: `20261119_101405_initial`, `20261119_171018_add_categories_and_pages`, `20261120_114629_add_globals` [`20261119_101405_initial.ts:up`].
- Feature migrations: `20261123_105317`, `20261124_070719`, `cp51_services`, `cp52_locations`, `cp53_products`, `cp55_posts`, `cp55_reviews`, `cp61_leads`, `cp62_rate_limits`, `cp63_lead_photos`, `cp72_redirects` [`20261125_214628_cp51_services.ts:up`].
- Branding and catalogue: `20261130_103350_branding`, `service_gallery_product_video`, `catalogue_pages`, `hero_variants` [`20261130_103350_branding.ts:up`].
- Themes: `20261201_120000_theme_presets` adds the new enum values; `20261202_100000_theme_defaults` makes `terracotta` the default and rewrites existing `custom` rows [`20261202_100000_theme_defaults.ts:up`].

## Invariants

- Every migration exports both `up` and `down`, and is registered exactly once in `index.ts` order [`index.ts:migrations`].
- Migrations are SQL DDL/DML executed through `db.execute`; theme defaults update existing rows as well as column defaults [`20261202_100000_theme_defaults.ts:up`].
- `down` reverses the structural change where possible (`DROP COLUMN`, enum rollback); destructive data changes are not recoverable [`20261202_100000_theme_defaults.ts:down`].

## Side Effects

- Alters tables, enum types, indexes and constraints; `theme_defaults` updates saved branding rows.
- Applying migrations mutates whichever database `DATABASE_URL` points at.

## Verification

- Run: `pnpm test`
