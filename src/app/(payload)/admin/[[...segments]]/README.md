# (payload)/admin/[[...segments]]

## Overview

Payload's catch-all admin page and matching 404.

## Interface

- `generateMetadata`, `Page` — delegates to Payload's `RootPage` with the config and import map [`page.tsx:Page`].
- `generateMetadata`, `NotFound` — delegates to Payload's `NotFoundPage` [`not-found.tsx:NotFound`].

## Invariants

- Admin metadata always sets `robots: { index: false, follow: false }`, whatever the environment [`page.tsx:generateMetadata`].
- Rendering requires a valid Payload config and generated import map [`page.tsx:Page`].

## Side Effects

- Runs Payload admin server operations and access checks.

## Verification

- Run: `pnpm test`
