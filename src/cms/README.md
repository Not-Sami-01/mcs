# cms

## Overview

The content layer: published-data queries, tagged caches, theme presets, field/limit registries, slugs, SEO metadata and JSON-LD, redirect generation, price history and cache revalidation.

## Interface

- Limits and fields: `TEXT_LIMITS`, `COUNT_LIMITS`, `MEDIA_LIMITS`, `PHOTO_LIMITS`, `textField`, `textareaField`, `emailField`, `rows`, `seoGroup`, `slugField`, `actionFields` [`limits.ts:TEXT_LIMITS`] [`fields.ts:textField`].
- Slugs: `RESERVED_SLUGS`, `normalizeSlug`, `slugError`, `validateSlug`, `joinPath` [`slugs.ts:slugError`].
- Published reads: pages (`HOME_PATH`, `findPublishedPage`, `listPublishedPagePaths`), services, products, posts, locations (`listPublishedCities`, `findPublishedCityBySlug`, `listPublishedAreasInCity`, `findPublishedArea`, slug/param lists) [`pages.ts:findPublishedPage`] [`services.ts:listPublishedServices`] [`products.ts:listPublishedProducts`] [`posts.ts:listPublishedPosts`] [`locations.ts:findPublishedArea`].
- Catalogue indexes: `CatalogueIndex`, `CataloguePages`, `loadCataloguePages` with message-catalogue fallbacks [`catalogue-pages.ts:loadCataloguePages`].
- Chrome: `NavLink`, `FooterColumn`, `SiteChrome`, `loadSiteChrome` — nav, contact facts, logos, theme variables and safe fallbacks [`site-chrome.ts:loadSiteChrome`].
- Caching: `PAGES_TAG`, `SERVICES_TAG`, `LOCATIONS_TAG`, `PRODUCTS_TAG`, `POSTS_TAG`, `SITE_CHROME_TAG`, `CACHE_SECONDS`, and `getCached*` wrappers [`cache-tags.ts:PAGES_TAG`] [`cache.ts:getCachedPageByPath`].
- Revalidation: `revalidatePages`, `revalidateServices`, `revalidateLocations`, `revalidateProducts`, `revalidatePosts`, `revalidateSiteChrome` and their hook wrappers [`revalidate.ts:revalidatePages`] [`revalidate-hooks.ts:revalidatePagesAfterChange`].
- SEO: `SEO_LOCALE`, `absoluteUrl`, `pagePath`, `formatDocumentTitle`, `seoImage`, `buildDocumentMetadata`, `serializeJsonLd`, `organizationJsonLd`, `breadcrumbJsonLd`, `serviceJsonLd`, `productJsonLd`, `articleJsonLd`, `locationJsonLd` [`seo.ts:buildDocumentMetadata`].
- Metadata helpers: `buildPageMetadata` [`page-meta.ts:buildPageMetadata`], `imageSize`, `IMAGE_SIZE_HINTS` [`image-guidance.ts:IMAGE_SIZE_HINTS`], `publicFileUrl` [`media-urls.ts:publicFileUrl`].
- SEO uniqueness: `duplicateSeoProblems`, `findDuplicateSeoProblems`, `uniqueSeoHook` — publish-only duplicate checks [`seo-unique.ts:uniqueSeoHook`].
- Redirects: `autoRedirectAfterChange(collection)` — 301 on a published URL change; manual/imported entries win [`auto-redirects.ts:autoRedirectAfterChange`].
- Price history: `PriceHistoryProduct`, `recordPriceChanges` — published pack/discount changes only, best-effort [`price-history.ts:recordPriceChanges`].
- Similarity: `SIMILARITY_WARN`, `SIMILARITY_BLOCK`, `notesWords`, `notesShingles`, `similarityScore`, `mostSimilarLocation`, `similarityPercent` — three-word shingle Jaccard [`similarity.ts:similarityScore`].
- Themes: `THEME_PRESETS`, `ThemePresetKey`, `CUSTOM_THEME`, `DEFAULT_THEME_VARIABLES`, `CUSTOM_COLOR_VARIABLES`, `isThemePreset`, `resolveThemeVariables`, `readableInk` [`theme-presets.ts:resolveThemeVariables`].
- Sitemap: `buildSitemapEntries` — published, non-noindex documents only [`sitemap.ts:buildSitemapEntries`].

## Invariants

- Public reads always filter `_status: published` and use `overrideAccess: false` [`pages.ts:findPublishedPage`].
- Limits come only from `limits.ts`; collection fields, block fields, the editor and tests must not hard-code caps [`limits.ts:TEXT_LIMITS`].
- Slugs are lowercase ASCII with single hyphens, at most 80 characters, and never a reserved framework route [`slugs.ts:slugError`].
- The theme resolver returns a full palette for a preset and only valid `#rrggbb` overrides for custom colours, so empty custom fields keep stylesheet defaults [`theme-presets.ts:resolveThemeVariables`].
- SEO duplicate checks compare against published siblings only; drafts may repeat [`seo-unique.ts:uniqueSeoHook`].
- Auto redirects run only on update, only when the new document is published, and never overwrite a manual/imported row [`auto-redirects.ts:autoRedirectAfterChange`].
- Price history records only published saves and never blocks the product save on failure [`price-history.ts:recordPriceChanges`].
- Revalidation is best-effort and imports `next/cache` lazily so CLI, seeds and tests do not fail [`revalidate.ts:revalidatePages`].
- Catalogue copy falls back to `messages` when the global field is empty [`catalogue-pages.ts:normalise`].
- `serializeJsonLd` escapes `<`, `>`, `&` and line separators so CMS text cannot close the script tag [`seo.ts:serializeJsonLd`].

## Side Effects

- `unstable_cache` entries tagged per collection, revalidated by hooks; 300-second backstop.
- `recordPriceChanges` creates `price-history` rows and one `price_change` audit entry per save.
- `autoRedirectAfterChange` creates/updates `redirects` rows with server access; failures are swallowed.
- `loadSiteChrome` reads the `navigation` and `site-settings` globals.
- `buildSitemapEntries` reads every published collection through the Local API.

## Verification

- Run: `pnpm test`
