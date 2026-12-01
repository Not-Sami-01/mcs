# api/public/leads

## Overview

`POST /api/public/leads` accepts the contact, quote and inspection forms as JSON or as a normal form post for browsers without JavaScript.

## Interface

- `POST(request)` — content-type negotiation, 64 KB body cap, parsing, `submitLead`, JSON or HTML response [`route.ts:POST`].
- [`photos`](./photos/README.md) — photo upload companion.

## Invariants

- Request bodies over 64 KB answer 413 [`route.ts:POST`].
- Unsupported content types answer 400; JSON errors use `{ error: { code, message, fields } }` [`route.ts:POST`].
- No-JS form posts receive a small HTML success or failure page instead of JSON [`route.ts:POST`].
- Responses are `no-store` with `nosniff` and never expose the stored lead, stack traces or database errors [`route.ts:POST`].
- The route is dynamic, Node-runtime, and delegates all validation/spam/rate-limit rules to `submitLead` [`route.ts:POST`].

## Side Effects

- Creates a lead, may attach photos and sends staff alerts via the leads hooks.
- Boots Payload for the request.

## Verification

- Run: `pnpm test`
