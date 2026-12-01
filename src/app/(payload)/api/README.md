# (payload)/api

## Overview

Payload's data API mounts. Each child mounts a handler factory from `@payloadcms/next/routes` with the shared config.

## Subdirectories & Boundaries

- [`[...slug]`](./[...slug]/README.md) — REST GET/POST/PATCH/PUT/DELETE/OPTIONS.
- [`graphql`](./graphql/README.md) — GraphQL POST endpoint.
- [`graphql-playground`](./graphql-playground/README.md) — GraphQL playground GET.
