# components/products

## Overview

Product index card, gallery, purchase panel, lazy video embed and the full product detail composition.

## Interface

- `ProductCard({ product })` — card with cheapest discounted "from" price [`ProductCard.tsx:ProductCard`].
- `ProductGallery({ images })` — thumbnail rail with keyboard-operable buttons [`ProductGallery.tsx:ProductGallery`].
- `ProductPurchase` — `StockStatus`, `PackOption`, pack selector, price block and order/quote actions [`ProductPurchase.tsx:ProductPurchase`].
- `ProductVideo({ url, title })` — host-restricted lazy YouTube/Vimeo iframe [`ProductVideo.tsx:ProductVideo`].
- `ProductView({ product, chrome })` — detail page with JSON-LD, images, purchase panel, descriptions, safety info/documents [`ProductView.tsx:ProductView`].

## Invariants

- All prices come from `priceFor`; components never re-implement discount arithmetic [`ProductCard.tsx:ProductCard`] [`ProductView.tsx:ProductView`].
- Only an active, valid discount is displayed; otherwise the stored rate is used [`ProductView.tsx:ProductView`].
- The initially selected pack is the first in-stock pack, falling back to the first pack [`ProductPurchase.tsx:ProductPurchase`].
- Order-on-WhatsApp appears only when a saved WhatsApp number exists [`ProductView.tsx:ProductView`].
- A product with a single pack hides the pack selector [`ProductPurchase.tsx:ProductPurchase`].
- Video iframes can only point at YouTube-nocookie or Vimeo, as resolved by `videoEmbed` [`ProductVideo.tsx:ProductVideo`].

## Side Effects

- Add to Quote writes `localStorage` and navigates to `/get-a-quote`.
- WhatsApp opens a prefilled chat; quote links carry product id, title and pack.

## Verification

- Run: `pnpm test`
