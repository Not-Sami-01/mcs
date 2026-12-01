# (frontend)/media-test

## Overview

Internal evidence page proving that uploads are stored and delivered through the configured media path. It renders the newest media documents and their generated variants.

## Interface

- `metadata` — always `noindex`, regardless of environment [`page.tsx:metadata`].
- `MediaTestPage` — lists up to 20 media documents, the delivery mode and each variant URL/size [`page.tsx:MediaTestPage`].

## Invariants

- The page is never indexable [`page.tsx:metadata`].
- It reports `Supabase Storage direct` only when `SUPABASE_STORAGE_PUBLIC_BASE_URL` is set; otherwise it says Payload's media route is serving files [`page.tsx:MediaTestPage`].
- An empty library renders an instruction instead of a broken list [`page.tsx:MediaTestPage`].

## Side Effects

- Local API read of the `media` collection and image network requests.

## Verification

- Run: `pnpm test`
