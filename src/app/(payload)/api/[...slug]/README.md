# (payload)/api/[...slug]

## Overview

Payload REST API catch-all.

## Interface

- `GET`, `POST`, `DELETE`, `PATCH`, `PUT`, `OPTIONS` — handler factories bound to the shared Payload config [`route.ts:GET`].

## Invariants

- All authorization, CSRF/origin and collection access rules are enforced by Payload, not by this file [`route.ts:GET`].
- The config allows only the configured site origin plus development loopback/LAN origins for CORS/CSRF [`src/payload.config.ts:allowedOrigins`](../../../../payload.config.ts).

## Side Effects

- Reads and writes the Postgres database and media storage according to the request.

## Verification

- Run: `pnpm test`
