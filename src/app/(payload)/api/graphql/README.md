# (payload)/api/graphql

## Overview

Payload GraphQL POST endpoint.

## Interface

- `POST`, `OPTIONS` — `GRAPHQL_POST` and `REST_OPTIONS` bound to the shared config [`route.ts:POST`].

## Invariants

- Access control and authentication are Payload's; enrolled accounts must have completed two-factor at the plugin layer [`route.ts:POST`].

## Side Effects

- Executes GraphQL operations against the configured database.

## Verification

- Run: `pnpm test`
