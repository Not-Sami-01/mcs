# config

## Overview

Environment classification and the robots/verification values derived from it. One place decides whether the deployment is development, staging or production.

## Interface

- `SiteEnvironment`, `getSiteEnvironment` — validates `SITE_ENV`, defaulting to `development` [`site-env.ts:getSiteEnvironment`].
- `getRobotsDirectives` — index/follow only in production [`site-env.ts:getRobotsDirectives`].
- `getSiteVerification` — Google site-verification metadata when the token is set [`site-env.ts:getSiteVerification`].
- `getRobotsFile` — robots.txt rules and sitemap host; production allows the site and blocks `/admin`, `/api`, `/edit`, non-production blocks everything [`site-env.ts:getRobotsFile`].

## Invariants

- Any unknown `SITE_ENV` value is treated as `development`, which blocks indexing [`site-env.ts:getSiteEnvironment`].
- Only production advertises `sitemap.xml` and the host [`site-env.ts:getRobotsFile`].

## Side Effects

- None beyond reading `process.env`.

## Verification

- Run: `pnpm test`
