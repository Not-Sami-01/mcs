# components/blocks

## Overview

Renderers for the page/service block catalogue, plus shared section, image and action primitives. `BlockRenderer` owns dispatch and edit-mode wrapping.

## Interface

- `BlockRenderer` — renders the layout, skips hidden blocks for visitors, wraps each block in `Editable` with `BlockTools` in edit mode, and appends `AddSection` [`index.tsx:BlockRenderer`].
- `PageBlock`, `BlockOf` — layout union and per-type narrowing [`types.ts:BlockOf`].
- `Section`, `SectionHeading` — shared max-width, tone and heading treatment [`Section.tsx:Section`].
- `SiteImage` — responsive WebP/AVIF `<picture>` from pre-generated variants [`SiteImage.tsx:SiteImage`].
- `PlaceholderImage` — decorative `placehold.co` fallback for an empty image slot [`PlaceholderImage.tsx:PlaceholderImage`].
- `RawAction`, `ResolvedAction`, `resolveAction`, `ActionVariant`, `BlockAction` — resolves call/WhatsApp/inspection/link actions against saved contact settings [`BlockAction.tsx:resolveAction`].
- Block components: `Hero` (`HeroVariant`), `TrustStrip`, `ServicesGrid`, `WhyChoose`, `OurDifference`, `HowItWorks`, `WarrantyPromise`, `WhoWeServe`, `BeforeAfter`, `Reviews`, `Certificates`, `InspectionForm`, `Faq`, `Cta`, `TextBlocks`, `ContactDetails` [`Hero.tsx:Hero`].

## Invariants

- Call and WhatsApp actions disappear when staff have not saved a number; no placeholder number can ship [`BlockAction.tsx:resolveAction`].
- Hidden blocks are omitted for visitors but remain visible (ghosted) in edit mode [`index.tsx:BlockRenderer`].
- Verified-only filters: reviews with `verified !== true` and before/after pairs without `consentConfirmed` never publish [`Reviews.tsx:Reviews`] [`BeforeAfter.tsx:BeforeAfter`].
- Sections with no data render nothing rather than an empty heading [`ServicesGrid.tsx:ServicesGrid`] [`TrustStrip.tsx:TrustStrip`].
- Internal action links use `next/link`; external links get `noopener noreferrer` when http(s) [`BlockAction.tsx:BlockAction`].
- Hero renders at most one secondary action and always the same three visit facts [`Hero.tsx:Hero`].

## Side Effects

- Edit mode calls block actions through `BlockTools` (server actions that write drafts).
- Images and placeholders issue network requests.

## Verification

- Run: `pnpm test`
