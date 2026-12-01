# tests

## Overview

Repository tests. Unit and integration suites are colocated with source as `*.test.ts`; this folder holds browser end-to-end coverage.

## Interface

- [`e2e/`](./e2e/README.md) — Playwright specs against a running site.
- Colocated suites elsewhere (for example `src/**/*.test.ts`, `src/edit/publish.test.ts`) cover domain logic and run under Vitest.

## Invariants

- `pnpm test` runs Vitest, not Playwright; e2e needs the Playwright runner and a running server.
- E2E specs assume seeded content and a non-production environment [`e2e/security.spec.ts:security`].

## Side Effects

- E2E runs browse the app, which may create leads or drafts depending on the spec; they do not migrate or seed.

## Verification

- Run: `pnpm test`
