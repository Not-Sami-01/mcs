# messages

## Overview

UI string catalogue. Components read copy from here instead of hard-coding English, with an Urdu catalogue planned.

## Interface

- `messages` — the English catalogue object [`index.ts:messages`].
- `Messages` — the catalogue's type, so a future locale must match its shape [`index.ts:Messages`].

## Invariants

- English (`en.json`) is the only locale currently loaded [`index.ts:messages`].
- Keys are referenced by components; removing or renaming one breaks rendering, so additions are preferred over renames.

## Side Effects

- None.

## Verification

- Run: `pnpm test`
