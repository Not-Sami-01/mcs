# (frontend)/[...segments]

## Overview

Catch-all public route for every CMS page other than the root. It serves nested page paths such as `/about-us` and category-prefixed pages.

## Interface

- `RouteParams` — `{ segments: string[] }` [`page.tsx:RouteParams`].
- `generateStaticParams` — every published page path except `home` [`page.tsx:generateStaticParams`].
- `generateMetadata` — page SEO metadata; empty when the page is missing [`page.tsx:generateMetadata`].
- `CmsPage` — renders `PageView` or 404s [`page.tsx:CmsPage`].

## Invariants

- Resolution is by the stored `path`, not by slug segments, and only published documents resolve [`page.tsx:CmsPage`].
- `home` is deliberately excluded here so `/` is served once [`page.tsx:generateStaticParams`].
- `dynamicParams` remains enabled, so pages published after build are generated on first request and cached with the pages tag [`page.tsx:generateStaticParams`].

## Side Effects

- Cached page and site-chrome reads through the Local API.

## Verification

- Run: `pnpm test`
