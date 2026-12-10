#!/usr/bin/env node
/**
 * Daily PostgreSQL backup (CP-8.4).
 *
 * Runs `pg_dump` in custom format, writes a SHA-256 sidecar, and prunes old
 * dumps while keeping recent dailies plus one dump per week.
 *
 * Usage:
 *   DATABASE_URL=postgres://… node scripts/backup-db.mjs [--dir ./backups] [--keep-daily 14] [--keep-weekly 8]
 *
 * Env:
 *   DATABASE_URL     required, the database to dump
 *   BACKUP_DIR       optional, default ./backups
 *   BACKUP_KEEP_DAILY   optional, default 14
 *   BACKUP_KEEP_WEEKLY  optional, default 8
 *
 * The password is read from the URL and passed to pg_dump through PGPASSWORD,
 * never on the command line. The URL itself is never printed.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, join, resolve } from 'node:path';

const DUMP_PATTERN = /^mcs-\d{8}T\d{6}Z\.dump$/;

function argValue(flag, fallback) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return fallback;
  const value = process.argv[index + 1];
  if (!value || value.startsWith('--')) {
    console.error(`${flag} needs a value`);
    process.exit(2);
  }
  return value;
}

function positiveInt(raw, name, fallback) {
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    console.error(`${name} must be a non-negative integer`);
    process.exit(2);
  }
  return value;
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('DATABASE_URL is required (never commit it).');
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(databaseUrl);
} catch {
  console.error('DATABASE_URL is not a valid URL.');
  process.exit(1);
}
if (!/^postgres(ql)?:$/.test(parsed.protocol)) {
  console.error('DATABASE_URL must start with postgres:// or postgresql://.');
  process.exit(1);
}

const dir = resolve(argValue('--dir', process.env.BACKUP_DIR ?? 'backups'));
const keepDaily = positiveInt(
  argValue('--keep-daily', process.env.BACKUP_KEEP_DAILY),
  'BACKUP_KEEP_DAILY',
  14,
);
const keepWeekly = positiveInt(
  argValue('--keep-weekly', process.env.BACKUP_KEEP_WEEKLY),
  'BACKUP_KEEP_WEEKLY',
  8,
);

const database = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
if (!database) {
  console.error('DATABASE_URL has no database name.');
  process.exit(1);
}

mkdirSync(dir, { recursive: true });

const stamp = new Date()
  .toISOString()
  .replace(/[-:]/g, '')
  .replace(/\.\d{3}Z$/, 'Z');
const finalPath = join(dir, `mcs-${stamp}.dump`);
const tempPath = `${finalPath}.partial`;

const args = [
  '--format=custom',
  '--compress=9',
  '--no-owner',
  '--no-privileges',
  '--file',
  tempPath,
];
if (parsed.hostname) args.push('--host', parsed.hostname);
if (parsed.port) args.push('--port', parsed.port);
if (parsed.username) args.push('--username', decodeURIComponent(parsed.username));
args.push('--dbname', database);

// libpq settings go through the environment: pg_dump has no --sslmode flag
// (18 rejects it), and PGPASSWORD keeps the secret off the command line.
const env = { ...process.env };
if (parsed.password) env.PGPASSWORD = decodeURIComponent(parsed.password);
const sslmode = parsed.searchParams.get('sslmode');
if (sslmode) env.PGSSLMODE = sslmode;

console.log(`Dumping ${parsed.hostname ?? 'localhost'}/${database} → ${basename(finalPath)}`);
const result = spawnSync('pg_dump', args, { stdio: 'inherit', env });

if (result.error) {
  console.error(`Could not run pg_dump: ${result.error.message}`);
  process.exit(1);
}
if (result.status !== 0) {
  if (existsSync(tempPath)) unlinkSync(tempPath);
  console.error(`pg_dump failed with exit code ${result.status}`);
  process.exit(1);
}

renameSync(tempPath, finalPath);

const bytes = statSync(finalPath).size;
const hash = createHash('sha256').update(readFileSync(finalPath)).digest('hex');
writeFileSync(`${finalPath}.sha256`, `${hash}  ${basename(finalPath)}\n`);

console.log(`Wrote ${finalPath} (${(bytes / 1024 / 1024).toFixed(2)} MB, sha256 ${hash})`);

function weekKey(timestamp) {
  const date = new Date(timestamp);
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utc - yearStart) / 86_400_000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

function timestampOf(file) {
  const match = /^mcs-(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z\.dump$/.exec(file);
  if (!match) return null;
  const [, y, mo, d, h, mi, s] = match;
  return new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +s)).toISOString();
}

const dumps = readdirSync(dir)
  .filter((file) => DUMP_PATTERN.test(file))
  .sort()
  .reverse();

const keep = new Set(dumps.slice(0, keepDaily));

const weeksSeen = new Set();
for (const file of dumps) {
  if (weeksSeen.size >= keepWeekly) break;
  const timestamp = timestampOf(file);
  if (!timestamp) continue;
  const week = weekKey(timestamp);
  if (weeksSeen.has(week)) continue;
  weeksSeen.add(week);
  keep.add(file);
}

let pruned = 0;
for (const file of dumps) {
  if (keep.has(file)) continue;
  unlinkSync(join(dir, file));
  if (existsSync(join(dir, `${file}.sha256`))) unlinkSync(join(dir, `${file}.sha256`));
  pruned += 1;
}

console.log(
  `Retention: kept ${keep.size} dump(s) (${keepDaily} daily, ${keepWeekly} weekly); pruned ${pruned}.`,
);
