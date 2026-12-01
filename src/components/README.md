# components

## Overview

React presentation layer for the public site, the inline editor and the admin panel. `PageView` is the single entry point that turns a CMS page document into blocks.

## Interface

- `PageView` — renders a page's layout, adds a hidden H1 when no hero exists, and loads services once for any services grid [`PageView.tsx:PageView`].
- `admin/` — custom dashboard, brand graphics, two-factor link and the lead photo viewer ([`./admin/README.md`](./admin/README.md)).
- `analytics/` — GA4 loader and delegated call/WhatsApp click tracking ([`./analytics/README.md`](./analytics/README.md)).
- `blocks/` — concrete block renderers and their shared primitives ([`./blocks/README.md`](./blocks/README.md)).
- `chat/` — lazy live-chat launcher with a WhatsApp fallback ([`./chat/README.md`](./chat/README.md)).
- `edit/` — inline content box, block tools and staff bar ([`./edit/README.md`](./edit/README.md)).
- `forms/` — public lead form ([`./forms/README.md`](./forms/README.md)).
- `layout/` — header, footer, mobile menu, sticky bar, WhatsApp button and icons ([`./layout/README.md`](./layout/README.md)).
- `locations/`, `posts/`, `products/`, `services/` — detail and index views ([`./locations/README.md`](./locations/README.md)) ([`./posts/README.md`](./posts/README.md)) ([`./products/README.md`](./products/README.md)) ([`./services/README.md`](./services/README.md)).
- `quote/` — Add to Quote and basket UI ([`./quote/README.md`](./quote/README.md)).
- `seo/` — JSON-LD script helper ([`./seo/README.md`](./seo/README.md)).

## Invariants

- Public components never read CMS data directly; data arrives as props from server routes or `PageView` [`PageView.tsx:PageView`].
- Edit affordances are only rendered when an `edit` prop is passed by `/edit/*`, so public HTML contains none [`PageView.tsx:PageView`].
- Every page has exactly one top-level H1: a hero supplies it, otherwise `PageView` adds a screen-reader-only one [`PageView.tsx:PageView`].

## Side Effects

- `PageView` triggers a cached published-services query when a services grid is present.

## Verification

- Run: `pnpm test`
