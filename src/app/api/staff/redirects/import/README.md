# api/staff/redirects/import

## Overview

`POST /api/staff/redirects/import?mode=dry-run|commit` imports a `from,to[,type]` CSV.

## Interface

- `POST(request)` — Super Admin guard, mode validation, 1 MB cap, plan, dry-run or commit [`route.ts:POST`].

## Invariants

- Only a Super Admin may import [`route.ts:POST`].
- `mode` defaults to `dry-run`; commit applies only a fully valid file [`route.ts:POST`].
- Files over 1 MB answer 413; malformed CSV is 422 [`route.ts:POST`].
- The plan rejects duplicate sources, self-targets, chains and loops [`route.ts:POST`].

## Side Effects

- Creates or updates `redirects` rows as the signed-in Super Admin.

## Verification

- Run: `pnpm test`
