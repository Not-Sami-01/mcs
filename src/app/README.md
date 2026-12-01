# app

## Overview

Next.js App Router root: route groups for the public site, the editor, the Payload admin and server APIs, plus `robots.txt` and `sitemap.xml`.

## Interface

- `robots` — robots.txt from `getRobotsFile()` [`robots.ts:robots`].
- `sitemap` — sitemap entries from `buildSitemapEntries()` [`sitemap.ts:sitemap`].
- Route groups and APIs:
  - [`./api/README.md`](./api/README.md) — cron, health, public lead and staff routes.
  - [`app/(frontend)`](./\(frontend\)/README.md) — public pages, edit and preview routes.
  - [`app/(edit)`](./\(edit\)/README.md) — editor server actions.
  - [`app/(payload)`](./\(payload\)/README.md) — Payload admin and data APIs.

## Invariants

- Non-production blocks all crawling and advertises no sitemap; production allows the site and disallows `/admin`, `/api` and `/edit` [`robots.ts:robots`].
- The sitemap contains published, non-noindex documents only [`sitemap.ts:sitemap`].
- The signed-in edit rewrite for public URLs lives in `src/proxy.ts`, outside this subtree [`proxy.ts:proxy`](../proxy.ts).

## Side Effects

- Both metadata routes query the Local API and site chrome.

## Verification

- Run: `pnpm test`
