# api/public/leads/photos

## Overview

`POST /api/public/leads/photos` accepts up to three photos, encrypts and stores them, and returns a short-lived token for the lead submission.

## Interface

- `POST(request)` — multipart-only parsing, 8 MB body cap, file extraction from `photos`/`photo`, `uploadLeadPhotos` [`route.ts:POST`].

## Invariants

- Only multipart requests are accepted; anything else is 400 [`route.ts:POST`].
- Bodies over 8 MB answer 413 before parsing [`route.ts:POST`].
- Success returns `{ ok, photoToken, count }`; errors use `{ error: { code, message } }` [`route.ts:POST`].
- The response is JSON, `no-store` and never reveals a storage key or encryption detail [`route.ts:POST`].
- The route is always JSON because the photo step requires JavaScript [`route.ts:POST`].

## Side Effects

- Writes encrypted objects and `lead-photos` rows; failures roll back the whole set.
- Runs Turnstile and the shared rate limiter.

## Verification

- Run: `pnpm test`
