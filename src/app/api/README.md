# api

## Overview

Server route handlers outside Payload's own data API: operations cron, health, public form intake and staff-only tools.

## Subdirectories & Boundaries

- [`cron`](./cron/README.md) — scheduled jobs and retention, protected by a bearer secret.
- [`health`](./health/README.md) — liveness plus database round trip.
- [`public`](./public/README.md) — unauthenticated lead and photo intake.
- [`staff`](./staff/README.md) — authenticated exports, imports and photo viewing.
