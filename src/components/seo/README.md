# components/seo

## Overview

Small server component that emits JSON-LD structured data.

## Interface

- `JsonLd({ data })` — one `application/ld+json` script for a value or array [`JsonLd.tsx:JsonLd`].

## Invariants

- Content is serialised through `serializeJsonLd`, so `<`, `>`, `&` and line separators cannot close or break the script element [`JsonLd.tsx:JsonLd`].

## Side Effects

- Renders a script tag into the page.

## Verification

- Run: `pnpm test`
