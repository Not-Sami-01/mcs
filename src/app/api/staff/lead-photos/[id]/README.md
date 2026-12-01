# api/staff/lead-photos/[id]

## Overview

`GET` streams one decrypted customer photo; `DELETE` removes it. This is the only path that ever exposes photo bytes.

## Interface

- `GET(request, context)` — staff guard, photo lookup, key selection, bucket fetch, in-memory decrypt, image response [`route.ts:GET`].
- `DELETE(request, context)` — Super Admin only, deletes object then row, writes an audit entry [`route.ts:DELETE`].

## Invariants

- Viewing requires `super-admin` or `sales-support`; deletion requires `super-admin` [`route.ts:GET`] [`route.ts:DELETE`].
- A photo encrypted under a different key id is refused rather than guessed [`route.ts:GET`].
- Missing storage or encryption configuration answers 503 [`route.ts:GET`].
- Successful images are `private, no-store` with `nosniff` and an inline filename [`route.ts:GET`].
- The route is dynamic and Node-runtime [`route.ts:dynamic`].

## Side Effects

- Reads and deletes Supabase objects and `lead-photos` rows.
- Writes a `delete` audit entry for successful deletions.
- Logs decryption failures without exposing photo data.

## Verification

- Run: `pnpm test`
