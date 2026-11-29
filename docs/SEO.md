# SEO — Metadata, Sitemap, Schema, Redirects, Analytics

> **Status:** Phase 7 in progress — CP-7.1 (metadata, sitemap, robots, JSON-LD) is implemented; CP-7.2 (redirects, indexing gate) and CP-7.3 (analytics setup) remain. Update with any change to metadata, routes, redirects or tracking.
> No ranking is promised. The goal is a technically clean site with useful, unique local content.

---

## 1. Per-page metadata

Every public page has, and cannot be published without:

| Item                   | Rule                                                                        |
| ---------------------- | --------------------------------------------------------------------------- |
| Title                  | Unique, within `metaTitle` (60 characters), main keyword first, brand last  |
| Description            | Unique, within `metaDescription` (160 characters), value plus action        |
| Canonical              | Absolute URL, one per page, no trailing slash, no tracking parameters       |
| Open Graph and Twitter | Title, description, image (1200 × 630), site name                           |
| `robots`               | Index and follow in production; `noindex` where chosen or in non-production |
| `lang`                 | From locale (`en` now)                                                      |
| Breadcrumbs            | On service, product, location, post pages                                   |

Generated with the framework's metadata API from the document's `seo` group, with sensible fallbacks (page title, excerpt). The Payload SEO plugin can provide the admin fields and previews; check that it supports the limits in `limits.ts`.

Implementation (CP-7.1, 2026-11-29): `src/cms/seo.ts` formats the title, description, absolute canonical (no trailing slash), Open Graph and Twitter tags; every route calls `buildDocumentMetadata`, and Open Graph images come from the document's populated hero/cover/first product image when one exists. `uniqueSeoHook` in `src/cms/seo-unique.ts` rejects publishing a `pages`, `services`, `products`, `locations` or `posts` document whose effective meta title or description (saved SEO value, otherwise the document title) matches another published document in that collection. The inline publish gate names the field in the content box; the collection hook catches admin publishes too. Index titles come from the message catalogue and are unique by route.

---

## 2. Sitemap and robots

- `/sitemap.xml` is generated from **published** documents only (pages, services, locations, products, posts, categories that have content), with `lastmod` from the document's update time. Excludes `noindex` pages, drafts, trash, `/admin`, `/edit`, `/api`.
- `/robots.txt`:
  - **Production:** allow all; disallow `/admin`, `/api`, `/edit`; include the sitemap URL.
  - **Staging and development:** `Disallow: /` and every response also sends `X-Robots-Tag: noindex, nofollow`.
- The switch is `SITE_ENV` (`docs/OPERATIONS.md`).
- Next.js generates metadata and `robots.txt` from the build environment: set `SITE_ENV` correctly at build time and runtime. Missing or invalid values use non-indexable development behaviour.

Implementation (CP-7.1, 2026-11-29): `src/app/sitemap.ts` builds the list through `src/cms/sitemap.ts` from published documents only — root and `pages` (skipping `pages.noindex`), `/services` and each service, `/products` and each product, `/locations`, cities and their areas, `/pest-library` and each article — with the document's `updatedAt` as `lastmod`. `robots.txt` gains `Sitemap` and `Host` only in production, using `NEXT_PUBLIC_SITE_URL`; non-production keeps `Disallow: /`, and `next.config.mjs` still sends `X-Robots-Tag: noindex, nofollow` on every response.

Automated gate (CP-7.2, 2026-11-29): `src/config/indexing.test.ts` imports the real `next.config.mjs` under each `SITE_ENV` and asserts the staging header/meta/robots noindex and the production allow rules plus sitemap URL; admin and edit previews stay `noindex, nofollow` in both. The manual live-domain check below remains a launch gate.

### Indexing gate (launch gate)

Automated test and manual check, both required at launch:

- [ ] Staging: `noindex` in meta and header, robots disallows all
- [ ] Production: no `noindex`, robots allows crawling, sitemap reachable and valid
- [ ] Search Console shows production property verified and sitemap submitted

A common launch accident is shipping the staging noindex to production, or leaving production blocked. Check on the live domain after DNS changes.

---

## 3. Structured data (JSON-LD)

Built from structured fields. Serialise safely (escape `<`). Validate with Google's Rich Results Test and the Schema.org validator.

| Page      | Types                                                                                                                                                                                                                                      |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Site-wide | `Organization` and `LocalBusiness` (use the most specific valid type that fits; verify in the validator) with name, URL, logo, phone, address, opening hours, `areaServed`, `sameAs` from settings. Only include facts present in settings |
| Service   | `Service` with provider and `areaServed`; `BreadcrumbList`                                                                                                                                                                                 |
| Product   | `Product` with `Offer` (`priceCurrency: PKR`, price, availability from stock status). Include discount price only while the discount is active                                                                                             |
| Location  | `LocalBusiness` or `Service` with `areaServed` for that place; `BreadcrumbList`                                                                                                                                                            |
| Post      | `Article` with author, dates, image                                                                                                                                                                                                        |
| FAQ       | `FAQPage` is optional. Google limits FAQ rich results to a narrow set of sites, so do not count on a visual benefit                                                                                                                        |
| Reviews   | Only mark up real, verified, visible reviews. Do not self-serve review markup that Google disallows for the business's own site; check current Google guidelines before adding `AggregateRating`                                           |

Never mark up content that is not visible on the page.

Implementation (CP-7.1, 2026-11-29): `src/components/seo/JsonLd.tsx` renders one script per page with `<`, `>` and `&` escaped. The public layout injects site-wide `Organization` + `LocalBusiness` from settings (name, URL, phone, email, address, hours, social `sameAs`). `ServiceView` adds `Service` (provider, served areas, starting-price offer) plus `BreadcrumbList`; `ProductView` adds `Product` with one PKR `Offer` per pack, priced through `src/lib/pricing.ts`, plus breadcrumbs; `LocationView` adds a `Service` with the city/area as `areaServed` plus breadcrumbs; `PostView` adds `Article` (author is the organisation) plus breadcrumbs. Only saved facts are included, and no review or FAQ markup is emitted.

---

## 4. URLs and internal linking

- Clean, lowercase, hyphenated. Structure in `docs/CONTENT.md` section 3.
- A slug or category change creates a 301 automatically (`afterChange` hook writes a `redirects` entry).

Implementation (CP-7.2, 2026-11-29): `src/cms/auto-redirects.ts` compares the previous and saved path of a **published** page (slug or category), service, product, Pest Library article or location and writes one `redirects` row with `source: auto`. A manual or imported entry for the same old path is left untouched. `src/lib/redirect-store.ts` serves the table to `src/proxy.ts` from a one-minute cache, so requests return a real 301/302 without a rebuild.
- Every service links to relevant locations and products; every location links to services and nearby areas; every post links to a service and a location. Footer and menu carry the main hubs.
- Anchor text is descriptive. No "click here".
- Thin or near-duplicate pages are not published (location gate, `docs/CONTENT.md` section 7.4).

---

## 5. Redirects from the old WordPress site

The old site is down. **Start recovering the URL list now**, before launch work depends on it.

### Sources, in order of reliability

1. **Google Search Console** (Pages and Performance reports, export). Best for pages that earned impressions.
2. **Hosting backup** or database dump of the old site: published posts and pages with their slugs.
3. **Internet Archive:** list captured URLs with the CDX API, for example:
   `https://web.archive.org/cdx/search/cdx?url=<old-domain>/*&output=json&fl=original,statuscode&collapse=urlkey`
4. Backlink tools or old sitemaps if available.

### Process

1. Collect and de-duplicate URLs. Normalise (lowercase, strip tracking parameters, trailing slashes).
2. Drop junk: `wp-admin`, `wp-json`, feeds, attachments, search pages, and 404s.
3. Map each old URL to the **closest** new page. Home is a last resort, not a default. Pages with no equivalent get a sensible parent (for example the services index) or a 410 if truly gone.
4. Import into `redirects` (`/api/staff/redirects/import`): `from,to,type`. The importer checks for loops and chains.
5. Test: a script requests every `from` URL on staging and asserts a single 301 hop to the intended `to`, which returns 200.
6. After launch, watch Search Console for 404 spikes and add missing redirects.

Keep redirects permanently (at least 12 months, ideally longer).

Implementation (CP-7.2, 2026-11-29): the `redirects` collection, request-time 301/302 resolution and `POST /api/staff/redirects/import` (Super Admin, dry-run then commit) are built and tested. **The old URL list itself is still missing:** no old WordPress domain, hosting backup or Search Console export is recorded in this repository, and a public search did not identify the site. Step 1 (recover URLs) stays blocked until the client supplies the old domain or an export; steps 4–5 run unchanged once a `from,to` CSV exists. Never invent old URLs.

---

## 6. Analytics and tracking

### Tools

- **Google Analytics 4** with a Measurement ID in `NEXT_PUBLIC_GA4_ID`. Loaded with `next/script` after interaction or idle so it does not harm LCP.
- **Google Search Console:** verify the production property (DNS verification preferred); submit the sitemap.
- **Google Business Profile:** claim and verify for MCS, categories, services, hours, phone, photos, link to the site. Keep name, address, phone identical to the site (consistency matters for local search).

### Events (all required)

| Event            | When                                     | Parameters                                                  |
| ---------------- | ---------------------------------------- | ----------------------------------------------------------- |
| `call_click`     | Any `tel:` link clicked                  | `page_path`, `location` (header, hero, sticky bar, footer)  |
| `whatsapp_click` | Any WhatsApp link clicked                | `page_path`, `location`, `product` (if any)                 |
| `form_submit`    | Successful lead creation                 | `form_type` (`contact`, `quote`, `inspection`), `page_path` |
| `add_to_quote`   | Product added to quote basket            | `product`, `pack`                                           |
| `chat_open`      | Live chat opened                         | `provider`                                                  |
| `generate_lead`  | Alias of `form_submit` for GA4 key event |                                                             |

Implementation (CP-6.4, 2026-11-29): `src/components/analytics/Analytics.tsx` loads gtag.js with `lazyOnload` only when `NEXT_PUBLIC_GA4_ID` is set and installs one delegated click listener. It recognises `tel:` and `wa.me`/`api.whatsapp.com` links and reads `data-track-location` (header, footer, sticky_bar, floating, product, contact_block, block) and `data-track-product`. `form_submit`/`generate_lead` fire in the lead form's success handler, `add_to_quote` in Add to Quote and `chat_open` when the provider widget opens; `src/lib/analytics.ts` sends through `gtag` or queues on `dataLayer`. Mark `form_submit`, `call_click`, `whatsapp_click` as key events in GA4.

Privacy: no names, phones, emails or free text in event parameters. The Privacy Policy describes analytics use. Lead records store UTM values and the source path for attribution inside the inbox.

Setup (CP-7.3, 2026-11-29): the GA4 loader and all six events exist from CP-6.4; production only needs `NEXT_PUBLIC_GA4_ID` and the key events marked in GA4. Search Console can verify by DNS (preferred) or by the HTML tag: set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to the token and the root layout emits `google-site-verification` on every public page. Submit `https://<production-domain>/sitemap.xml`, then export the old WordPress URLs from Pages/Performance once the old property or domain is available. These console steps and the Business Profile below are external launch tasks, not code.

---

## 7. Launch content for local SEO

10 to 15 Lahore area pages and 6 blog articles (candidates in `docs/CONTENT.md` section 11). Each has unique, useful content and internal links.

### Google Business Profile launch checklist

- [ ] Claim and verify the MCS listing at the real office address; never invent a location.
- [ ] Primary category pest control; add only categories the services actually cover.
- [ ] Name, address and phone exactly match the site and `site-settings`.
- [ ] Hours match `site-settings`, including any emergency availability.
- [ ] Service list mirrors the published services, with a link to each page.
- [ ] Add real office, team and job photos (no stock or another company's work).
- [ ] Link the profile to the production home page and the quote page.
- [ ] Publish launch posts for the services that are actually live.
- [ ] Seed Q&A only with real questions the client has answered.
- [ ] Ask real customers for reviews; never write or incentivise fake ones.
- [ ] Keep the profile's phone and site URL identical to the site after launch.

---

## 8. Technical SEO checklist

- [ ] Server-rendered content, no content hidden behind client-only rendering
- [ ] One H1 per page, logical headings
- [ ] Images with alt, dimensions, modern formats
- [ ] Core Web Vitals pass (`docs/QUALITY.md`)
- [ ] Mobile-friendly, no horizontal scroll
- [ ] 404 page helpful, returns a real 404
- [ ] Unpublished or trashed pages return 404 (or 410) and leave the sitemap
- [ ] `hreflang` added when Urdu launches (not before)
- [ ] Redirect map tested; no chains or loops
- [ ] Sitemap submitted; production indexable; staging noindex
