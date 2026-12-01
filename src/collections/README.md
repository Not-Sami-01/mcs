# collections

## Overview

Payload collection definitions and their lifecycle hooks. `COLLECTIONS` is the one ordered list used by `payload.config.ts` and configuration tests.

## Interface

- `COLLECTIONS` — Users, Media, Categories, Pages, Services, Locations, Products, Posts, Reviews, Leads, LeadPhotos, RateLimits, Redirects, PriceHistory, AuditLogs [`index.ts:COLLECTIONS`].
- `Users` — roles, 2-hour sessions, five-attempt lockout, invite-only creation, TOTP reset endpoint and audit hooks [`Users.ts:Users`].
- `Pages` — drafts, scheduled publish, trash, computed unique `path`, block layout, legal publish gate, SEO uniqueness, auto redirects [`Pages.ts:Pages`].
- `Services` — typed service content with gallery, signs, steps, FAQs, areas/products relations and optional extra blocks [`Services.ts:Services`].
- `Locations` — city/area hierarchy, publish-time unique-content gate and near-duplicate refusal [`Locations.ts:Locations`].
- `Products` — per-pack PKR rates and stock, one date-windowed discount, video, price history [`Products.ts:Products`].
- `Posts`, `Categories`, `Reviews` — Pest Library articles, nested category tree, verified reviews; `richTextLength` counts Lexical body text [`Posts.ts:richTextLength`].
- `Leads`, `LeadPhotos`, `RateLimits`, `PriceHistory`, `AuditLogs`, `Redirects`, `Media` — operational records with deny-by-default HTTP writes where applicable [`Leads.ts:Leads`] [`LeadPhotos.ts:LeadPhotos`] [`AuditLogs.ts:AuditLogs`] [`Media.ts:Media`].

## Invariants

- `Users` has no `access.admin`, so every staff role can sign in; per-collection rules control actions [`Users.ts:Users`].
- Registration is invite-only: unauthenticated creates throw unless the bootstrap context flag is present; new invited accounts get a random password [`Users.ts:hooks`].
- Legal pages (`isLegal`) may only be published by a Super Admin, at the collection level and in the editor [`Pages.ts:guardLegalPublish`].
- Page and category `path` is computed on every save; page paths are unique [`Pages.ts:computePath`] [`Categories.ts:computePath`].
- A category cannot be its own parent and parent chains cannot cycle [`Categories.ts:computePath`].
- Locations publish only with ≥400 characters of local notes, ≥3 neighbourhoods, ≥2 pests, ≥1 service and ≥3 FAQs; 80%+ similarity to a sibling is refused and 60%+ sets a warning [`Locations.ts:guardUniqueContentPublish`] [`Locations.ts:checkSimilarity`].
- Cities have no parent; areas must have an existing city parent [`Locations.ts:validateHierarchy`].
- Product discounts must be 1–90% or a positive fixed amount below the cheapest pack rate, with end date not before start [`Products.ts:validateDiscount`].
- Reviews are publicly readable only when `verified` is true [`Reviews.ts:Reviews`].
- `LeadPhotos`, `RateLimits`, `PriceHistory` and `AuditLogs` refuse all HTTP create/update/delete; server code writes with `overrideAccess: true` [`LeadPhotos.ts:LeadPhotos`] [`RateLimits.ts:RateLimits`] [`PriceHistory.ts:PriceHistory`] [`AuditLogs.ts:AuditLogs`].
- Media uploads accept JPEG/PNG/WebP/AVIF/PDF only, cap images at 8 MB and PDFs at 10 MB, require alt text, and generate thumb/card/hero WebP and AVIF variants [`Media.ts:Media`].
- Deleting a lead cascades to its encrypted photos before the row disappears [`Leads.ts:Leads`].

## Side Effects

- Hooks send invitation and lead-alert emails, write audit and price-history rows, create auto redirects, invalidate caches and update `redirects`.
- Media writes S3 objects under `media/` and sets long-lived cache headers.
- `payload-types.ts` is generated from these definitions; regenerate it after schema changes.

## Verification

- Run: `pnpm test`
