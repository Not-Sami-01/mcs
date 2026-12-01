# (frontend)/services/[slug]

## Overview

Service detail page at `/services/<slug>`.

## Interface

- `RouteParams` — `{ slug: string }` [`page.tsx:RouteParams`].
- `generateStaticParams` — all published service slugs [`page.tsx:generateStaticParams`].
- `generateMetadata` — service SEO with short-description fallback and hero image [`page.tsx:generateMetadata`].
- `ServicePage` — renders `ServiceView` or 404s [`page.tsx:ServicePage`].

## Invariants

- Only published services resolve [`page.tsx:ServicePage`].
- Metadata falls back to `shortDescription` when no meta description is saved [`page.tsx:generateMetadata`].

## Side Effects

- Cached service and site-chrome reads.

## Verification

- Run: `pnpm test`
