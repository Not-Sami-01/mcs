# lib

## Overview

Framework-free helpers used by both server and client code: pricing, quote basket, link safety, redirect resolution, video embeds, analytics events and chat hours.

## Interface

- `PRICING_TIME_ZONE`, `todayInKarachi`, `isDiscountActive`, `priceFor`, `lowestRate`, `discountProblem`, `DISCOUNT_PROBLEMS`, `discountSnapshot` — the only permitted price arithmetic [`pricing.ts:priceFor`].
- `QuoteBasketItem`, `QUOTE_BASKET_STORAGE_KEY`, `QUOTE_BASKET_EVENT`, `MAX_QUOTE_BASKET_ITEMS`, `basketKey`, `parseBasketItems`, `addBasketItem`, `removeBasketItem`, `setBasketQuantity`, `readBasket`, `writeBasket`, `parseAddParams`, `basketLeadItems` — browser basket state and its lead payload [`quote-basket.ts:parseBasketItems`].
- `safeHref`, `telHref`, `whatsappHref` — allow-listed link targets [`links.ts:safeHref`].
- `pageLabel`, `pageWhatsAppMessage` — page-aware WhatsApp greeting [`page-whatsapp.ts:pageWhatsAppMessage`].
- `RedirectType`, `RedirectEntry`, `normalizeRedirectPath`, `normalizeRedirectTarget`, `resolveRedirect`, `followsChainOrLoop` — redirect path rules and loop detection [`redirects.ts:resolveRedirect`].
- `findRedirect` — proxy-time redirect lookup with a 60-second in-process cache over a direct `pg` pool [`redirect-store.ts:findRedirect`].
- `videoEmbed` — YouTube/Vimeo-only embed resolution using the nocookie YouTube host [`video.ts:videoEmbed`].
- `trackEvent`, `anchorClickEvent` — GA4 events for forms, call and WhatsApp clicks [`analytics.ts:trackEvent`].
- `parseChatHours`, `zonedMinutes`, `isChatOpen`, `chatProvider`, `chatWidgetId` — chat availability in the configured timezone [`chat.ts:isChatOpen`].

## Invariants

- Money is integer PKR; date windows are evaluated in `Asia/Karachi` and are inclusive [`pricing.ts:isDiscountActive`].
- A fixed discount can never take a pack below zero, and percent discounts stop at 90% [`pricing.ts:priceFor`] [`pricing.ts:discountProblem`].
- Only `http:`, `https:`, `mailto:`, `tel:` and single-slash site paths are valid links; `//host` and `javascript:` are rejected [`links.ts:safeHref`].
- Redirect sources are normalised (no query, hash or trailing slash) and a path is never redirected to itself [`redirects.ts:resolveRedirect`].
- Redirect-table failures return no redirect instead of failing the request [`redirect-store.ts:findRedirect`].
- Only YouTube/Vimeo hosts produce an embed; the iframe source is always built here, never taken from CMS text [`video.ts:videoEmbed`].
- An unreadable chat-hours range is treated as open, and overnight ranges are supported [`chat.ts:isChatOpen`].
- Analytics parameters never include names, phone numbers, emails or free text [`analytics.ts:trackEvent`].

## Side Effects

- `readBasket`/`writeBasket` touch injected `Storage`; failures are swallowed.
- `findRedirect` opens a cached Postgres pool (`max: 2`) and queries the `redirects` table.
- `trackEvent` appends to `window.dataLayer` or calls `window.gtag`.

## Verification

- Run: `pnpm test`
