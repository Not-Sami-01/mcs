# (frontend)/preview/[...segments]

## Overview

Staff-only preview at `/preview/<path>?hero=split|centered|banner`. It renders the saved draft while overriding every hero's layout, without writing anything.

## Interface

- `metadata` — `noindex`, no crawl [`page.tsx:metadata`].
- `VARIANTS` — the three selectable hero layouts [`page.tsx:VARIANTS`].
- `PreviewPage` — session check, draft lookup, variant header and `PageView` with `heroVariant` [`page.tsx:PreviewPage`].

## Invariants

- The route is dynamic and uncached [`page.tsx:dynamic`].
- Unauthorised visitors are redirected to the public page with `?view=visitor`; TOTP challenges go to the verify path [`page.tsx:PreviewPage`].
- No page is modified: the override applies only to rendering [`page.tsx:PreviewPage`].
- Only a draft `pages` document at the requested path resolves; otherwise 404 [`page.tsx:PreviewPage`].
- The saved layout is not changed and no save action is exposed here [`page.tsx:PreviewPage`].

## Side Effects

- Draft page and site-chrome reads through the Local API.

## Verification

- Run: `pnpm test`
