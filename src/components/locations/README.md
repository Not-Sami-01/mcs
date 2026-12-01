# components/locations

## Overview

City and area page renderer. It shows only saved local content and links published areas, services and nearby locations.

## Interface

- `LocationView({ location, city, areas, chrome })` — one H1, intro/local notes, neighbourhoods, pests, areas-in-city, services, FAQs, nearby areas and CTA [`LocationView.tsx:LocationView`].

## Invariants

- Every section is conditional: a missing list renders no heading and no empty block [`LocationView.tsx:LocationView`].
- Services and nearby locations render only populated published relationships; id-only relations are dropped [`LocationView.tsx:publishedServices`].
- Area links are always scoped under the parent city slug [`LocationView.tsx:areaHref`].
- Call/WhatsApp actions come from saved settings through `resolveAction` and disappear when unset [`LocationView.tsx:LocationView`].
- Structured data includes `locationJsonLd` and a breadcrumb appropriate to city or area [`LocationView.tsx:LocationView`].

## Side Effects

- Renders JSON-LD scripts and image requests; no writes.

## Verification

- Run: `pnpm test`
