# (frontend)/products

## Overview

Products index at `/products`, with copy and optional extra blocks from the `catalogue-pages` global.

## Interface

- `generateMetadata` — catalogue headline/intro as metadata [`page.tsx:generateMetadata`].
- `ProductsIndexPage` — heading, intro, optional header image, product cards and extra blocks [`page.tsx:ProductsIndexPage`].

## Invariants

- Only published products are listed [`page.tsx:ProductsIndexPage`].
- Empty catalogues render a message instead of an empty grid [`page.tsx:ProductsIndexPage`].
- Copy falls back to the message catalogue when the global is blank [`page.tsx:ProductsIndexPage`].
- Page revalidates every 300 seconds [`page.tsx:revalidate`].

## Side Effects

- Cached products, catalogue-pages and site-chrome reads.

## Verification

- Run: `pnpm test`
