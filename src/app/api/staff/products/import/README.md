# api/staff/products/import

## Overview

`POST /api/staff/products/import?mode=dry-run|commit` applies a product CSV price list.

## Interface

- `POST(request)` — role guard, mode validation, 1 MB cap, plan, dry-run response or commit [`route.ts:POST`].

## Invariants

- Only `super-admin` and `product-manager` may import [`route.ts:POST`].
- `mode` defaults to `dry-run`; commit happens only when the whole file is valid [`route.ts:POST`].
- Bodies over 1 MB or more than 500 rows answer 413 [`route.ts:POST`].
- A CSV parsing failure is 422; row-level results are returned for both valid and invalid plans [`route.ts:POST`].
- Commit applies the plan as the signed-in user; the products hook then writes price history and audit entries [`route.ts:POST`].

## Side Effects

- Creates/updates products and, on commit, generates price-history and audit rows.
- Reads all existing product slugs to classify creates vs updates.

## Verification

- Run: `pnpm test`
