# (frontend)

## Overview

Public site route group. Its layout loads site chrome once and wraps every page with header, footer, sticky actions, chat, analytics and organization JSON-LD.

## Interface

- `generateMetadata`, `FrontendLayout` — site-wide metadata, theme CSS variables on `<body>`, skip link and chrome [`layout.tsx:FrontendLayout`].
- `HomePage` — the `home` page document at `/`, with a neutral holding state until published [`page.tsx:HomePage`].
- `CmsPage` — catch-all for every other published page path, with static params and metadata [`[...segments]/page.tsx:CmsPage`].
- `ServicesIndexPage`, `ServicePage`, `ProductsIndexPage`, `ProductPage`, `PestLibraryPage`, `PostPage`, `LocationsIndexPage`, `CityPage`, `AreaPage` [`services/page.tsx:ServicesIndexPage`] [`services/[slug]/page.tsx:ServicePage`] [`products/page.tsx:ProductsIndexPage`] [`products/[slug]/page.tsx:ProductPage`] [`pest-library/page.tsx:PestLibraryPage`] [`pest-library/[slug]/page.tsx:PostPage`] [`locations/page.tsx:LocationsIndexPage`] [`locations/[city]/page.tsx:CityPage`] [`locations/[city]/[area]/page.tsx:AreaPage`].
- `PreviewPage` — staff-only hero layout preview [`preview/[...segments]/page.tsx:PreviewPage`].
- `EditPage` — draft preview with the inline editing bar [`edit/[...segments]/page.tsx:EditPage`].
- `MediaTestPage` — internal media-delivery evidence page [`media-test/page.tsx:MediaTestPage`].
- `FrontendError`, `NotFound` — public error and 404 views [`error.tsx:FrontendError`] [`not-found.tsx:NotFound`].

## Subdirectories

- [`[...segments]`](<./[...segments]/README.md>) — catch-all CMS pages.
- [`edit`](./edit/README.md) — inline editing prefix.
- [`locations`](./locations/README.md) — index, [`[city]`](<./locations/[city]/README.md>) and [`[city]/[area]`](<./locations/[city]/[area]/README.md>).
- [`media-test`](./media-test/README.md) — media delivery evidence page.
- [`pest-library`](./pest-library/README.md) — index and [`[slug]`](<./pest-library/[slug]/README.md>).
- [`preview`](./preview/README.md) — staff layout preview.
- [`products`](./products/README.md) — index and [`[slug]`](<./products/[slug]/README.md>).
- [`services`](./services/README.md) — index and [`[slug]`](<./services/[slug]/README.md>).

## Invariants

- Every public route sets `revalidate = 300` and reads through the tagged cache, except preview/edit which are `force-dynamic` and `revalidate = 0` [`page.tsx:revalidate`] [`preview/[...segments]/page.tsx:dynamic`].
- Only published content resolves; a missing draft or wrong status calls `notFound()` [`[...segments]/page.tsx:CmsPage`].
- The home route owns `/`; the catch-all excludes `home` so the URL is never duplicated [`[...segments]/page.tsx:generateStaticParams`].
- Edit and preview re-check session, role and two-factor state server-side and redirect unauthorised visitors to `?view=visitor` [`edit/[...segments]/page.tsx:EditPage`] [`preview/[...segments]/page.tsx:PreviewPage`].
- Edit mode loads drafts with `overrideAccess: false` as the staff user and only serves paths backed by a `pages` document; other routes redirect to the public page [`edit/[...segments]/page.tsx:EditPage`].
- Preview and edit pages are always `noindex` [`preview/[...segments]/page.tsx:metadata`] [`edit/[...segments]/page.tsx:metadata`].
- /media-test is not indexable regardless of `SITE_ENV` [`media-test/page.tsx:metadata`].

## Side Effects

- Reads site chrome, published collections and drafts through the Local API.
- `/edit` constructs global region schemas and initial values for the staff bar.

## Verification

- Run: `pnpm test`
