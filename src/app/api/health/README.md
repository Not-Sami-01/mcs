# api/health

## Overview

`GET /api/health` is a liveness check with a real Postgres round trip.

## Interface

- `GET()` — returns `{ ok }` with 200 or 503 [`route.ts:GET`].

## Invariants

- The route is dynamic, Node-runtime and `no-store` [`route.ts:GET`].
- Without `DATABASE_URL` the check reports not-ok rather than throwing [`route.ts:GET`].
- Responses never include connection details, error messages or secrets [`route.ts:GET`].

## Side Effects

- Opens a short-lived `pg` client, runs `select 1`, and closes it.

## Verification

- Run: `pnpm test`
