# (frontend)/pest-library

## Overview

Pest Library index at `/pest-library`, listing every published article.

## Interface

- `generateMetadata` — index metadata from the message catalogue [`page.tsx:generateMetadata`].
- `PestLibraryPage` — loads published posts and renders `PestLibrary` [`page.tsx:PestLibraryPage`].

## Invariants

- Only published articles are listed, newest first [`page.tsx:PestLibraryPage`].
- Index copy comes from `messages.postsPage`, not the CMS [`page.tsx:generateMetadata`].
- The page revalidates every 300 seconds through the posts tag [`page.tsx:revalidate`].

## Side Effects

- Cached posts and site-chrome reads.

## Verification

- Run: `pnpm test`
