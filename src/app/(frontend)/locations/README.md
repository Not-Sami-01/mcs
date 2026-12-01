# (frontend)/locations

## Overview

Locations index at `/locations`, listing every published city.

## Interface

- `generateMetadata` — metadata for `/locations` [`page.tsx:generateMetadata`].
- `LocationsIndexPage` — city cards or empty-state copy [`page.tsx:LocationsIndexPage`].

## Invariants

- Only published cities are listed, alphabetically [`page.tsx:LocationsIndexPage`].
- Empty collections render a message, not a broken grid [`page.tsx:LocationsIndexPage`].
- Page revalidates every 300 seconds through the locations tag [`page.tsx:revalidate`].

## Side Effects

- Cached city and site-chrome reads.

## Verification

- Run: `pnpm test`
