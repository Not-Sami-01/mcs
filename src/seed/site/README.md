# seed/site

## Overview

Destructive demo-site seed: truncates content tables (never users or audit logs), uploads generated placeholder images and rebuilds products, services, locations, pages, posts and globals.

## Interface

- `seedSite` — truncate, then create globals, media, products, services, locations, pages and articles as published content [`index.ts:seedSite`].
- `siteSettings`, `navigation` — demo globals with obvious placeholder contact details [`chrome.ts:siteSettings`].
- `lexicalDoc` — minimal Lexical JSON builder for headings, paragraphs and bullet lists [`lexical.ts:lexicalDoc`].
- Content data modules: `homeTop`, `homeBottom`, `pageGroupA`, `pageGroupB`, `services`, `moreServices`, `locations`, `moreLocations`, `products`, `postsA`, `postsB` [`home-a.ts:homeTop`] [`pages-a.ts:pageGroupA`] [`services.ts:services`] [`locations.ts:locations`] [`products.ts:products`] [`posts-a.ts:postsA`].

## Invariants

- Production is refused through `validateSeedEnvironment` before any truncate [`index.ts:seedSite`].
- Users and audit logs are never truncated; the SQL truncates content tables with `RESTART IDENTITY CASCADE` [`index.ts:CONTENT_TABLES`].
- Content is written as a synthetic Super Admin user with `overrideAccess: true` and `disableTransaction: true`, so best-effort audit/price inserts cannot roll back documents [`index.ts:seedUser`].
- Placeholder images are generated locally with sharp and carry explicit alt text; failures skip the image instead of aborting the seed [`index.ts:uploadPlaceholder`].
- Areas are linked to the first city and every service receives all location ids [`index.ts:seedSite`].

## Side Effects

- Truncates and recreates rows in pages, services, locations, products, posts, categories, media, price history, site settings and navigation.
- Uploads generated PNGs to the configured media storage.
- Writes audit-log entries as a side effect of published saves.

## Verification

- Run: `pnpm test`
