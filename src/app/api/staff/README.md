# api/staff

## Overview

Staff-only route handlers for customer photos and bulk product/lead/redirect operations. Every child uses the shared staff guard.

## Subdirectories & Boundaries

- [`lead-photos`](./lead-photos/README.md) — authenticated photo viewing/deletion.
- [`leads`](./leads/README.md) — lead CSV export.
- [`products`](./products/README.md) — product CSV export and import.
- [`redirects`](./redirects/README.md) — redirect CSV import.
