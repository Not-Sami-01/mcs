# api/staff/leads/export

## Overview

`GET /api/staff/leads/export` exports leads as a formula-safe CSV, filtered by `leadStatus` and/or `assignedTo`.

## Interface

- `GET(request)` — role guard, filter validation, Local API find, audit entry, CSV response [`route.ts:GET`].

## Invariants

- Only `super-admin` and `sales-support` may export [`route.ts:GET`].
- Unknown statuses and invalid assignee ids answer 400 [`route.ts:GET`].
- At most 5000 leads are exported, newest first [`route.ts:GET`].
- Every export is audited and always `private, no-store` with `nosniff` [`route.ts:GET`].
- CSV cells are formula-injection safe through the shared serialiser [`route.ts:GET`].

## Side Effects

- Reads `leads` with user-scoped access and writes an `export` audit entry.

## Verification

- Run: `pnpm test`
