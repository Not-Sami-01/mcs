# api/staff/products/export

## Overview

`GET /api/staff/products/export` writes every product as a formula-safe CSV, one row per pack.

## Interface

- `GET(request)` — product-manager guard, full product read, audit entry, CSV response [`route.ts:GET`].

## Invariants

- Only `super-admin` and `product-manager` may export [`route.ts:GET`].
- Products are read as the user with `overrideAccess: false` and up to 5000 documents [`route.ts:GET`].
- Exports are audited and `private, no-store`; every cell is formula-injection safe [`route.ts:GET`].

## Side Effects

- Reads `products` and writes an `export` audit entry.

## Verification

- Run: `pnpm test`
