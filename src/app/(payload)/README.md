# (payload)

## Overview

Payload's Next.js route group: admin panel layout, admin pages and the REST/GraphQL data APIs.

## Interface

- `Layout` — Payload `RootLayout` with the TOTP guard/gate, import map and custom styles [`layout.tsx:Layout`].
- [`./admin/README.md`](./admin/README.md) — the admin panel catch-all and its 404.
- [`./api/README.md`](./api/README.md) — REST, GraphQL and playground endpoints.

## Invariants

- The admin layout wraps every panel page in `TOTPGuard`/`TOTPGate` with optional enrolment, so enrolled accounts must verify [`layout.tsx:Layout`].
- Server functions use the generated import map; regenerate it after adding admin components [`layout.tsx:Layout`].

## Side Effects

- Boots Payload on every admin request and imports admin CSS/SCSS.

## Verification

- Run: `pnpm test`
