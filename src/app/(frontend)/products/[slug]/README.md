# (frontend)/products/[slug]

## Overview

Product detail page at `/products/<slug>`.

## Interface

- `RouteParams` — `{ slug: string }` [`page.tsx:RouteParams`].
- `generateStaticParams` — all published product slugs [`page.tsx:generateStaticParams`].
- `generateMetadata` — product SEO with first image and first description paragraph fallback [`page.tsx:generateMetadata`].
- `ProductPage` — renders `ProductView` or 404s [`page.tsx:ProductPage`].

## Invariants

- Only published products resolve [`page.tsx:ProductPage`].
- The first populated product image is used for social metadata; none yields no image [`page.tsx:generateMetadata`].

## Side Effects

- Cached product and site-chrome reads.

## Verification

- Run: `pnpm test`
