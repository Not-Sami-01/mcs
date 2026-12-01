# (frontend)/pest-library/[slug]

## Overview

Article page at `/pest-library/<slug>`.

## Interface

- `RouteParams` — `{ slug: string }` [`page.tsx:RouteParams`].
- `generateStaticParams` — all published post slugs [`page.tsx:generateStaticParams`].
- `generateMetadata` — article metadata with `openGraphType: 'article'`, cover image and published/modified times [`page.tsx:generateMetadata`].
- `PostPage` — renders `PostView` or 404s [`page.tsx:PostPage`].

## Invariants

- Only published, non-trashed articles resolve [`page.tsx:PostPage`].
- Metadata falls back to the excerpt when no SEO description is saved [`page.tsx:generateMetadata`].

## Side Effects

- Cached post and site-chrome reads.

## Verification

- Run: `pnpm test`
