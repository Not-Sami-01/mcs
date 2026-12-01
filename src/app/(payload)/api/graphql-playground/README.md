# (payload)/api/graphql-playground

## Overview

Payload's GraphQL playground UI.

## Interface

- `GET` — `GRAPHQL_PLAYGROUND_GET` bound to the shared config [`route.ts:GET`].

## Invariants

- The playground does not bypass access control; queries run with the requester's credentials and collection rules [`route.ts:GET`].

## Side Effects

- Serves an HTML playground page.

## Verification

- Run: `pnpm test`
