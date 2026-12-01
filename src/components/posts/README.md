# components/posts

## Overview

Pest Library index and article renderers, including Lexical rich text and related links.

## Interface

- `PestLibrary({ posts })` — article cards, newest first, with "no articles" copy [`PestLibrary.tsx:PestLibrary`].
- `PostView({ post, chrome })` — H1, date, excerpt, cover image, rich-text body, related services/locations, back link and CTA [`PostView.tsx:PostView`].

## Invariants

- Dates are formatted in `Asia/Karachi` and invalid dates render nothing [`PestLibrary.tsx:formatDate`] [`PostView.tsx:formatDate`].
- Related links are dropped unless the relationship is populated and published [`PostView.tsx:PostView`].
- Article JSON-LD names the organisation as author and publisher, never staff [`PostView.tsx:PostView`].
- Rich text is rendered only through Payload's `RichText` component [`PostView.tsx:PostView`].

## Side Effects

- Renders JSON-LD scripts and image requests; no writes.

## Verification

- Run: `pnpm test`
