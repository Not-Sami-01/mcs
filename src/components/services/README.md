# components/services

## Overview

Service card and the service detail page composition.

## Interface

- `ServiceCard({ service })` — shared card for the index and services-grid block, with placeholder when no hero image [`ServiceCard.tsx:ServiceCard`].
- `ServiceView({ service, chrome })` — H1, short description, optional starting price, gallery, signs, steps, products used, areas served, FAQs, optional blocks and CTA [`ServiceView.tsx:ServiceView`].

## Invariants

- Prices render only when `startingPrice` is a number; the unit is optional [`ServiceView.tsx:ServiceView`].
- Every list section is conditional and renders nothing when empty [`ServiceView.tsx:ServiceView`].
- Areas link to `/locations/[city]/[area]` for areas and `/locations/[slug]` for cities [`ServiceView.tsx:ServiceView`].
- The service page never renders a second hero or services grid, because `SERVICE_BLOCKS` excludes them [`ServiceView.tsx:ServiceView`].
- Call and WhatsApp actions come from saved settings and disappear when unset [`ServiceView.tsx:ServiceView`].
- Structured data includes `Service` and breadcrumb JSON-LD [`ServiceView.tsx:ServiceView`].

## Side Effects

- Renders JSON-LD scripts and image requests; no writes.

## Verification

- Run: `pnpm test`
