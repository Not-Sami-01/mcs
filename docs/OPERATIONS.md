# OPERATIONS — Environments, Deploy, Backups, Monitoring

> **Status:** planned for execution. Hosting is decided — Vercel (ADR-012) — so sections below reflect Vercel constraints. Update whenever an env var, job or procedure changes.

---

## 1. Environments

| Environment   | URL                           | Database                                                                           | Buckets            | Indexing      | Purpose                                                         |
| ------------- | ----------------------------- | ---------------------------------------------------------------------------------- | ------------------ | ------------- | --------------------------------------------------------------- |
| `development` | `http://localhost:3000`       | podman PostgreSQL (`mcs-db` on 5432; `docker-compose.yml` is the canonical config) | dev buckets        | noindex       | Local work. Sample seed allowed                                 |
| `staging`     | `TODO(client)` staging domain | Separate database                                                                  | `-staging` buckets | **noindex**   | UAT, redirect tests. Sample or copied non-personal content only |
| `production`  | `TODO(client)` main domain    | Production database                                                                | production buckets | **indexable** | Live                                                            |

`SITE_ENV` (`development`, `staging`, `production`) drives noindex, robots, seed permission and emails (non-production never emails real customers). Missing or invalid values fail closed to `development` indexing behaviour. Since Next.js emits metadata and `robots.txt` from the build, set `SITE_ENV` correctly during the build as well as at runtime; build production with `SITE_ENV=production`, and staging with `SITE_ENV=staging`. Secrets differ per environment. Production data (leads, photos) never goes to development or staging.

---

## 2. Environment variables (names only)

Copy `.env.example` to `.env`. Never commit `.env`. The app validates required variables at startup and fails with a message that does not print values. The scaffold's `.env.example` intentionally contains names only; set local `DATABASE_URL` and `PAYLOAD_SECRET` values in ignored `.env` before starting the app. Docker Compose currently configures PostgreSQL as `postgres:16-alpine` with local-only development credentials; do not reuse those credentials outside development.

### Core

| Name                   | Purpose                                                                   |
| ---------------------- | ------------------------------------------------------------------------- |
| `SITE_ENV`             | `development`, `staging` or `production`                                  |
| `NEXT_PUBLIC_SITE_URL` | Public base URL (canonical, sitemap, emails)                              |
| `DATABASE_URL`         | PostgreSQL connection string (pooled on Vercel)                           |
| `PAYLOAD_SECRET`       | Payload signing secret (long random value)                                |
| `CRON_SECRET`          | Protects the jobs endpoint if used with cron                              |
| `SEED_ADMIN_EMAIL`     | First Super Admin address for `pnpm seed:admin` (optional; asks on a TTY) |

### Storage (see `docs/STORAGE.md`)

`SUPABASE_STORAGE_ENDPOINT`, `SUPABASE_STORAGE_REGION`, `SUPABASE_STORAGE_ACCESS_KEY_ID`, `SUPABASE_STORAGE_SECRET_ACCESS_KEY`, `SUPABASE_STORAGE_BUCKET`, `SUPABASE_STORAGE_PUBLIC_BASE_URL`, `UPLOAD_ENCRYPTION_KEY`, `UPLOAD_ENCRYPTION_KEY_ID` — one line each in `.env.example` with plain-language comments explaining what they do.

### Security

| Name                             | Purpose                                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `TOTP_ENCRYPTION_KEY`            | Encrypts staff two-factor secrets at rest. Exactly 64 hex characters; changing it invalidates every enrolment (re-enrol staff first) |
| `IP_HASH_SALT`                   | Salt for hashing IPs (abuse checks)                                                                                                  |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key (public)                                                                                                          |
| `TURNSTILE_SECRET_KEY`           | Turnstile secret (server)                                                                                                            |

### Email

| Name             | Purpose                                                   |
| ---------------- | --------------------------------------------------------- |
| `EMAIL_PROVIDER` | `resend`, `postmark` or `ses`                             |
| `EMAIL_API_KEY`  | Provider credential (SES uses its own credential set)     |
| `EMAIL_FROM`     | Sender address on the authenticated MCS domain            |
| `LEADS_ALERT_TO` | Fallback recipients (settings global holds the live list) |

Lead alerts (CP-6.1) use Payload's email adapter. With no adapter configured the message is written to the console, so a real `EMAIL_PROVIDER`/`EMAIL_API_KEY`/`EMAIL_FROM` set is required before launch or nobody is emailed. Recipients come from Site Settings → Lead alert recipients; `LEADS_ALERT_TO` is read only when that list is empty. A failed send never loses the lead — the inbox shows it under `alertError`.

### Analytics and chat

| Name                        | Purpose                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_GA4_ID`        | GA4 measurement ID (`G-…`, public). Empty = no analytics script and no click tracking |
| `NEXT_PUBLIC_CHAT_PROVIDER` | `tawk` or `crisp`. Empty = no chat launcher (the WhatsApp buttons remain)             |
| `NEXT_PUBLIC_CHAT_ID`       | The provider's public site/widget id for the property above                           |

CP-6.4: gtag.js and the chat script load lazily (analytics on `lazyOnload`, chat only on the first click). Chat hours used to be the free-text `Site Settings → Live chat → Support chat hours` field; that group was removed on 2026-12-09 (migration `20261209_120000_remove_site_settings_chat`) because nothing read it, and `src/cms/site-chrome.ts` now passes `chatHours: null`, which `isChatOpen()` treats as always open. The WhatsApp fallback therefore triggers only when the provider reports offline or its script fails within 8 seconds. Chatwoot needs a base URL before it can be enabled, so it currently falls back to WhatsApp.

### Monitoring (optional)

`SENTRY_DSN` (or the chosen provider's equivalent)

**Not env vars:** phone numbers, WhatsApp number, address and hours. They live in the `site-settings` global so staff can edit them.

---

## 3. Deploy

### Common to both hosts

- Build from a clean install with the frozen lockfile. Run migrations (`payload migrate`) as a deploy step **before** serving new code. Never rely on schema push outside development.
- No writes to the local filesystem at runtime (uploads go to Supabase Storage).
- Health check: `GET /api/health`.
- After deploy: smoke test home, a service page, `/admin` login, a form submission on staging, and the edit route as staff.
- **Scheduled publishing and retention** need a cron that calls `GET /api/cron/jobs` with `Authorization: Bearer $CRON_SECRET`. Every call runs up to 100 queued Payload jobs, including scheduled publish and unpublish, then the customer photo retention pass: unclaimed photo uploads older than an hour and leads past `retainUntil` (with their photos) are deleted, capped per run. Run it every minute on staging and production; a missing or wrong `CRON_SECRET` makes the endpoint answer `503`/`401` without running anything.

### Vercel

- Use a pooled PostgreSQL URL (serverless connection limits).
- Request bodies are limited (about 4.5 MB): resize photos in the browser, keep imports small or direct-upload.
- Scheduled publish and cleanup jobs need Vercel Cron calling the jobs endpoint with `CRON_SECRET`.
- Image optimization usage is metered; watch it or use the Cloudflare caching plan (`docs/STORAGE.md`).

### VPS

- Run behind a reverse proxy (Caddy or nginx) with automatic TLS, Cloudflare in front.
- Process manager (systemd, PM2, or Docker) with restart on failure.
- Add the same minute-ly cron entry (systemd timer or crontab) for `GET /api/cron/jobs` with `Authorization: Bearer $CRON_SECRET`; do not rely on in-process `autoRun`. It also runs the lead/photo retention pass, so without it expired customer photos stay in the bucket.
- You own OS patches, firewall (only 80/443 and SSH from known IPs), SSH keys only, unattended security updates, disk monitoring.
- Zero-downtime deploy via two instances or a brief rolling restart.

---

## 4. Backups and recovery

| What                | How                                                                      | Frequency                              | Retention                              | Test                                                                           |
| ------------------- | ------------------------------------------------------------------------ | -------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------ |
| PostgreSQL          | Provider automated backups or `pg_dump` to a separate encrypted location | **Daily**, plus before every migration | At least 14 daily, 8 weekly (proposed) | **Restore into a scratch database monthly**, verify counts and a few documents |
| Public media bucket | Periodic sync to a second provider or archive                            | Weekly                                 | Latest plus one prior                  | Spot restore of a few files                                                    |
| Private uploads     | Follow retention (Q12). Do not copy to weaker places                     | n/a                                    | Per policy                             | Decrypt test with the active key                                               |
| Secrets             | Stored in the hosting secret store and a password manager owned by MCS   | On change                              | n/a                                    | Recovery steps written down                                                    |
| Code                | Git remote owned by MCS                                                  | Continuous                             | n/a                                    | Fresh clone builds                                                             |

Recovery objectives (proposed, confirm with management): lose at most 24 hours of data; restore service within 4 hours.

**A backup is not real until a restore has been done and recorded here.**

| Date       | Restore test                                                  | Result                                                                                                                                   | By         |
| ---------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 2026-11-29 | `mcs-20261129T225028Z.dump` → throwaway scratch database      | PASS — checksum verified; 15 migrations, 1 user, 22 media, 8 pages, 8 services, 19 products, 5 locations, 6 posts restored, then dropped | backup job |
| 2026-11-30 | Repeat after the Supabase cut-over and on the hosted database | Pending — local database only; the hosted database restore and a post-cut-over dump still need running                                                |            |

### Backup commands (CP-8.4)

All three scripts read the same environment as the app; none writes to the source bucket or database. Run them from the repo root.

```bash
# 1. Daily database dump → ./backups/mcs-<UTC>.dump + .sha256, with retention.
#    Keeps the newest 14 dumps and one dump per week for 8 weeks (override with flags).
DATABASE_URL=… pnpm backup:db

# 2. Restore test: verifies the checksum, restores the newest dump into a
#    throwaway database, checks row counts, prints a log row and drops the copy.
#    Use a URL with CREATE DATABASE rights in RESTORE_CHECK_ADMIN_URL when the app
#    role cannot create databases. Pass a .dump path to test a specific file.
DATABASE_URL=… RESTORE_CHECK_ADMIN_URL=… pnpm restore:check

# 3. Copy every object to the archive bucket, preserving keys (no deletes).
#    Dry run first, then run for real. Requires SUPABASE_STORAGE_ARCHIVE_BUCKET.
pnpm backup:bucket -- --dry-run
pnpm backup:bucket
```

`./backups/` and `*.dump` are git-ignored. Keep the dump directory on encrypted storage with restricted access — it contains the database, including leads. Store it somewhere other than the host that runs the app, per the table above.

**Bucket archive (2026-11-30):** the `vaultifier-archive` bucket was created through the S3 API and the first real mirror copied **132 objects / 1.73 MB** from `vaultifier`. Re-running the script skipped all 132, and a SHA-256 comparison of every object matched 132/132, so the copy step and its idempotence are verified. `SUPABASE_STORAGE_ARCHIVE_BUCKET=vaultifier-archive` is in `.env.local`.

Schedule `pnpm backup:db` daily and `pnpm backup:bucket` weekly on the host or a CI cron; alert when either exits non-zero. Run `pnpm restore:check` after every schema migration and at least monthly, and add the printed row to the table above. The scratch copy is dropped automatically; `--keep` leaves it for debugging a bad dump.

### Monitoring setup

`GET /api/health` is the liveness + database round-trip endpoint (200/503, `no-store`, no details). Point the uptime monitor at `/` and `/api/health`, and route error tracking to `SENTRY_DSN` or the chosen provider. These are dashboard/account steps, not code: no monitor, error account, Cloudflare zone or alert recipient exists yet.

---

## 5. Monitoring and alerts

| Signal                               | Tool (choose)                        | Alert to                   |
| ------------------------------------ | ------------------------------------ | -------------------------- |
| Uptime of `/` and `/api/health`      | Better Stack, UptimeRobot or similar | Named person, SMS or email |
| Server and client errors             | Sentry or similar                    | Developer on call          |
| Core Web Vitals                      | Search Console, Lighthouse CI        | Monthly review             |
| Failed logins, 5xx rate, form spikes | Logs and Cloudflare analytics        | Named person               |
| Certificate and domain expiry        | Registrar and monitor                | Owner                      |
| Storage usage and bandwidth          | Supabase dashboard                   | Owner                      |
| Email delivery failures and bounces  | Provider dashboard                   | Owner                      |

Alerts go to a human who can act. Test an alert once before launch.

---

## 6. Monthly maintenance routine (after launch)

1. Review dependency updates and changelogs (Next.js, Payload, security advisories). Update intentionally, run the full check suite, deploy to staging, then production.
2. Run the dependency audit; fix or document.
3. Review **Admin → Security → Audit log** (login/failed login, 2FA, user, publish and delete events), failed logins, and the user list (remove people who left, reduce roles).
4. Restore test of the latest backup (rotate through quarterly full test).
5. Review Search Console (errors, 404s, coverage) and add redirects.
6. Check uptime and error reports; clear alert noise.
7. Check Supabase Storage and hosting usage against budget.
8. Record the date and findings in `docs/PROGRESS.md`.

---

## 7. Ownership checklist (from day one)

MCS owns these accounts, with two-factor on each. The developer gets delegated access, not ownership.

- [ ] Domain registrar
- [ ] Cloudflare
- [ ] Hosting (Vercel or VPS provider)
- [ ] PostgreSQL provider
- [ ] Supabase
- [ ] Git repository (GitHub or similar)
- [ ] Email sending provider and DNS records (SPF, DKIM, DMARC)
- [ ] Google Analytics, Search Console, Google Business Profile
- [ ] Cloudflare Turnstile
- [ ] Live chat provider
- [ ] Monitoring tools
- [ ] Password manager with shared recovery

Record who the owner is and where recovery codes are kept (never in the repo).

---

## 8. Runbook: common tasks

| Task                         | Steps                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Invite a staff member        | Super Admin → Users → create with role (the typed password is discarded) → they receive a 24-hour one-time set-password link → they set a password. TOTP setup at `/admin/setup-totp` is offered but **optional** (2026-11-24); if they enrol, they must keep the 10 recovery codes and will need a code at every login. Without an email provider, development logs the link (`EMAIL_PROVIDER=console`) |
| Create the first Super Admin | `SEED_ADMIN_EMAIL=<address> pnpm seed:admin` with env loaded (gotcha 17) → follow the printed invite link. Refuses if a Super Admin already exists                                                                                                                                                                                                                                                       |
| Remove a staff member        | Disable user, revoke sessions, review audit log, rotate shared secrets if they had access                                                                                                                                                                                                                                                                                                                |
| Reset someone's two-factor   | As a Super Admin (with your own second factor verified if you have enrolled), `POST /api/users/totp/reenroll` with the target email (UI form pending, CP-2.3); the user can re-enrol at `/admin/setup-totp`. Never change `TOTP_ENCRYPTION_KEY` to "reset" an account — it invalidates everyone                                                                                                          |
| Rotate a secret              | Create the new value, deploy, verify, revoke the old one, record the date                                                                                                                                                                                                                                                                                                                                |
| Roll back a bad deploy       | Redeploy the previous build; if a migration ran, follow its rollback note in `docs/DATABASE.md` section 5                                                                                                                                                                                                                                                                                                |
| Restore a bad content change | Page version history (restore) or trash (restore)                                                                                                                                                                                                                                                                                                                                                        |
| Take the site down briefly   | Maintenance page at Cloudflare level, not by deleting content                                                                                                                                                                                                                                                                                                                                            |
