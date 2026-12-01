# (frontend)/edit/[...segments]

## Overview

Server-rendered draft preview at `/edit/<path>`, with the staff bar, publish controls, global editors and inline block editing.

## Interface

- `metadata` — `noindex`, no crawl [`page.tsx:metadata`].
- `EditPage` — session check, draft lookup, global region values and `PageView` with edit props [`page.tsx:EditPage`].

## Invariants

- The route is `force-dynamic` with no cache [`page.tsx:dynamic`].
- Anonymous or forbidden sessions redirect to the public page with `?view=visitor`; a TOTP challenge redirects to the verify path [`page.tsx:EditPage`].
- Only paths backed by a `pages` document are editable; other content routes redirect to their public page rather than 404 [`page.tsx:EditPage`].
- Drafts are loaded as the signed-in user with `overrideAccess: false` [`page.tsx:EditPage`].
- The page renders `EditSessionGuard`, `StaffBar` with `navigation`, `contact` and `theme` regions, then the draft blocks [`page.tsx:EditPage`].

## Side Effects

- Loads navigation and site-settings globals plus the draft page.
- Renders client components that call edit server actions on interaction.

## Verification

- Run: `pnpm test`
