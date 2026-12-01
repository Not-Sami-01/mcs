# api/cron/jobs

## Overview

`GET /api/cron/jobs` runs queued Payload jobs (including scheduled publish/unpublish) and the customer-photo retention pass. The host's cron calls it.

## Interface

- `GET(request)` — bearer check, `payload.jobs.run`, then `cleanupLeadPhotos` [`route.ts:GET`].
- `authorized(header, secret)` — constant-time bearer comparison [`route.ts:authorized`].

## Invariants

- Missing `CRON_SECRET` answers 503; a wrong or missing bearer answers 401 [`route.ts:GET`].
- Runs are capped at 100 jobs per call and processed on all queues [`route.ts:GET`].
- A retention failure is logged and does not fail the jobs response [`route.ts:GET`].
- Responses are never cached [`route.ts:GET`].

## Side Effects

- Executes scheduled publish/unpublish and any other queued jobs.
- Deletes expired leads, their photos and orphaned uploads (capped per run).

## Verification

- Run: `pnpm test`
