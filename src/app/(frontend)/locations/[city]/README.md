# (frontend)/locations/[city]

## Overview

City page at `/locations/<city>`, rendering unique local content plus the published areas inside that city.

## Interface

- `RouteParams` — `{ city: string }` [`page.tsx:RouteParams`].
- `generateStaticParams` — all published city slugs [`page.tsx:generateStaticParams`].
- `generateMetadata` — city SEO with intro fallback [`page.tsx:generateMetadata`].
- `CityPage` — loads the city, its published areas and chrome, then renders `LocationView` [`page.tsx:CityPage`].

## Invariants

- Only a published city document with `type: city` resolves; anything else 404s [`page.tsx:CityPage`].
- Areas are scoped by the city id and only published ones are shown [`page.tsx:CityPage`].

## Side Effects

- Cached city, area and site-chrome reads.

## Verification

- Run: `pnpm test`
