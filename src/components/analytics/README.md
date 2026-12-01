# components/analytics

## Overview

GA4 loader plus one delegated click listener so call and WhatsApp links are tracked without instrumenting every component.

## Interface

- `Analytics({ ga4Id })` — loads gtag.js lazily, initialises GA4 and attaches the click listener; renders nothing without an ID [`Analytics.tsx:Analytics`].

## Invariants

- Scripts load with `strategy="lazyOnload"` and analytics never blocks rendering [`Analytics.tsx:Analytics`].
- With no `ga4Id`, no script and no listener are added [`Analytics.tsx:Analytics`].
- Only anchors resolve events through `anchorClickEvent`; tracked parameters are page context only [`Analytics.tsx:Analytics`].

## Side Effects

- Adds a document-level click listener and loads `googletagmanager.com` scripts.
- Sends `call_click` / `whatsapp_click` events through `trackEvent`.

## Verification

- Run: `pnpm test`
