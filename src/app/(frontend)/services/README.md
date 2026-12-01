# (frontend)/services

## Overview

Services index at `/services`, with editable copy and optional extra blocks.

## Interface

- `generateMetadata` — catalogue headline/intro as metadata [`page.tsx:generateMetadata`].
- `ServicesIndexPage` — heading, intro, optional header image, service cards and extra blocks [`page.tsx:ServicesIndexPage`].

## Invariants

- Only published services are listed, in `order` then title order [`page.tsx:ServicesIndexPage`].
- Empty catalogues render a message instead of an empty grid [`page.tsx:ServicesIndexPage`].
- Extra blocks come from the global and are rendered below the grid only when present [`page.tsx:ServicesIndexPage`].
- Page revalidates every 300 seconds [`page.tsx:revalidate`].

## Side Effects

- Cached services, catalogue-pages and site-chrome reads.

## Verification

- Run: `pnpm test`
