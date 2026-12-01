# (frontend)/locations/[city]/[area]

## Overview

Area page at `/locations/<city>/<area>`, scoped to its parent city.

## Interface

- `RouteParams` — `{ city: string; area: string }` [`page.tsx:RouteParams`].
- `generateStaticParams` — every published city/area slug pair [`page.tsx:generateStaticParams`].
- `generateMetadata` — `"Area, City"` title with area SEO and intro fallback [`page.tsx:generateMetadata`].
- `AreaPage` — renders `LocationView` with the area and its city [`page.tsx:AreaPage`].

## Invariants

- An area slug resolves only under its actual parent city; the lookup filters both slug and parent [`page.tsx:AreaPage`].
- Static params are built from populated parent relations and skip areas with no city slug [`page.tsx:generateStaticParams`].

## Side Effects

- Cached area, city and site-chrome reads.

## Verification

- Run: `pnpm test`
