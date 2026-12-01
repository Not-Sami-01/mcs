# components/quote

## Overview

Client-side quote basket UI: add button, basket panel and the hook that keeps `localStorage`, tabs and components in sync.

## Interface

- `AddToQuoteButton({ item, href, className, children })` — adds the product/pack then navigates to the quote page [`AddToQuoteButton.tsx:AddToQuoteButton`].
- `QuoteBasketPanel` — editable quantities, remove and clear [`QuoteBasketPanel.tsx:QuoteBasketPanel`].
- `basketStorage`, `useQuoteBasket` — guarded localStorage access and basket state/add/remove/quantity/clear [`useQuoteBasket.ts:useQuoteBasket`].

## Invariants

- Storage failures (private mode, blocked policy) degrade to an in-memory empty basket, not an error [`useQuoteBasket.ts:basketStorage`].
- State starts empty so server and client markup match, then loads after mount [`useQuoteBasket.ts:useQuoteBasket`].
- `?product=&title=&pack=` is folded in once on `/get-a-quote` and then removed from the URL [`useQuoteBasket.ts:useQuoteBasket`].
- Same-tab changes emit `mcs:quote-basket`; other tabs sync through `storage` [`useQuoteBasket.ts:useQuoteBasket`].
- Modified clicks (new tab, etc.) keep the normal link behaviour [`AddToQuoteButton.tsx:AddToQuoteButton`].
- Quantities are clamped to 1–999 and items to the lead item cap [`lib/quote-basket.ts:parseBasketItems`].

## Side Effects

- Reads/writes `window.localStorage` and dispatches a custom window event.
- `AddToQuoteButton` emits `add_to_quote` analytics and calls `router.push`.

## Verification

- Run: `pnpm test`
