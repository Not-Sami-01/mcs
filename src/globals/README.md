# globals

## Overview

The three Payload globals rendered across the site: site settings, navigation and catalogue index copy.

## Interface

- `GLOBALS` — ordered list consumed by `payload.config.ts` [`index.ts:GLOBALS`].
- `SiteSettings` — company, branding (logo/favicon/preset/custom colours), phones, WhatsApp, email, address, hours, timezone, social links, chat, alert recipients, retention [`SiteSettings.ts:SiteSettings`].
- `Navigation` — header items and sub-menus, header CTA buttons, footer columns, legal links [`Navigation.ts:Navigation`].
- `CataloguePages` — heading, intro, header image and extra blocks for `/services` and `/products` [`CataloguePages.ts:CataloguePages`].

## Invariants

- `branding.preset` defaults to `terracotta`; custom colour fields are active only when the preset is `custom` and must match `#rrggbb` [`SiteSettings.ts:SiteSettings`].
- Editors may change contact and navigation fields; chat settings, alert recipients and retention update are Super Admin only, and recipients are readable only by a Super Admin [`SiteSettings.ts:SiteSettings`].
- Catalogue index blocks exclude `hero` and `servicesGrid` to avoid a duplicate heading/grid [`CataloguePages.ts:CATALOGUE_BLOCKS`].
- All three globals are publicly readable and revalidate the site-chrome or pages cache after change [`SiteSettings.ts:hooks`] [`Navigation.ts:hooks`] [`CataloguePages.ts:hooks`].

## Side Effects

- Saving triggers tagged cache invalidation (`site-chrome` for settings/navigation, `pages` for catalogue copy).
- Logos and favicon reference `media` documents.

## Verification

- Run: `pnpm test`
