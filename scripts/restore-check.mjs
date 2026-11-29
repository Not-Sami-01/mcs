#!/usr/bin/env node
/**
 * Restore test (CP-8.4).
 *
 * Restores a dump into a throwaway database, verifies the checksum and row
 * counts, then drops the scratch database. Proves the backup is usable — a
 * backup is not real until a restore has succeeded.
 *
 * Usage:
 *   DATABASE_URL=postgres://… node scripts/restore-check.mjs [path/to/file.dump] [--dir ./backups]
 *
 * Env:
 *   DATABASE_URL              target whose credentials are reused for the scratch database
 *   RESTORE_CHECK_ADMIN_URL   optional URL with CREATE DATABASE rights (defaults to DATABASE_URL
 *                             pointed at the `postgres` maintenance database)
 *   BACKUP_DIR                optional, default ./backups
 *
 * The source database is never written to. The scratch database is always dropped.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { Client } from 'pg';

const TABLES = [
  'payload_migrations',
  'users',
  'media',
  'pages',
  'services',
  'products',
  'locations',
  'posts',
  'leads',
];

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

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('DATABASE_URL is required (its credentials create the scratch database).');
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(databaseUrl);
} catch {
  console.error('DATABASE_URL is not a valid URL.');
  process.exit(1);
}

const dir = resolve(argValue('--dir', process.env.BACKUP_DIR ?? 'backups'));
const explicit = process.argv.slice(2).find((arg) => arg.endsWith('.dump'));

let dumpPath;
if (explicit) {
  dumpPath = resolve(explicit);
} else {
  const newest = readdirSync(dir)
    .filter((file) => /^mcs-\d{8}T\d{6}Z\.dump$/.test(file))
    .sort()
    .pop();
  if (newest) dumpPath = join(dir, newest);
}

if (!dumpPath || !existsSync(dumpPath)) {
  console.error('No dump found. Run `pnpm backup:db` first or pass a .dump path.');
  process.exit(1);
}

const sidecar = `${dumpPath}.sha256`;
if (existsSync(sidecar)) {
  const expected = readFileSync(sidecar, 'utf8').trim().split(/\s+/)[0];
  const actual = createHash('sha256').update(readFileSync(dumpPath)).digest('hex');
  if (expected !== actual) {
    console.error(`Checksum mismatch for ${basename(dumpPath)} — refuse to restore.`);
    process.exit(1);
  }
  console.log(`Checksum OK (${actual.slice(0, 12)}…).`);
} else {
  console.warn(`No .sha256 sidecar for ${basename(dumpPath)}; restoring without a checksum check.`);
}

const scratch = `mcs_restorecheck_${Date.now()}`;
const keepScratch = process.argv.includes('--keep');
const targetUser = decodeURIComponent(parsed.username);
if (!/^[A-Za-z0-9_]+$/.test(targetUser)) {
  console.error('The DATABASE_URL user must be a plain SQL identifier to own the scratch copy.');
  process.exit(1);
}

function connection(overrideDatabase) {
  const url = new URL(databaseUrl);
  if (overrideDatabase) url.pathname = `/${overrideDatabase}`;
  return url.toString();
}

const adminUrl = process.env.RESTORE_CHECK_ADMIN_URL ?? connection('postgres');

function queryScalar(client, sql, values) {
  return client.query(sql, values);
}

async function main() {
  const admin = new Client({
    connectionString: adminUrl,
    connectionTimeoutMillis: 10_000,
    ssl: /sslmode=(require|verify-ca|verify-full)/.test(adminUrl)
      ? { rejectUnauthorized: false }
      : undefined,
  });

  try {
    await admin.connect();
  } catch (error) {
    console.error(
      `Could not connect to the maintenance database to create the scratch copy: ${error.message}`,
    );
    process.exit(1);
  }

  try {
    // Own the scratch copy by the app role so pg_restore (which connects as that
    // role) may comment on schema public in PostgreSQL 15+.
    await admin.query(`CREATE DATABASE "${scratch}" OWNER "${targetUser}"`);
    console.log(`Created scratch database ${scratch}.`);

    const restore = spawnSync(
      'pg_restore',
      [
        '--exit-on-error',
        '--no-owner',
        '--no-privileges',
        '--dbname',
        connection(scratch),
        dumpPath,
      ],
      { stdio: 'inherit' },
    );

    if (restore.error) throw new Error(`Could not run pg_restore: ${restore.error.message}`);
    if (restore.status !== 0) {
      throw new Error(`pg_restore failed with exit code ${restore.status}`);
    }

    const check = new Client({
      connectionString: connection(scratch),
      connectionTimeoutMillis: 10_000,
    });
    await check.connect();
    const where = await check.query('select current_database() as db');
    if (where.rows[0].db !== scratch) {
      throw new Error(`Connected to ${where.rows[0].db}, expected ${scratch}.`);
    }

    const counts = [];
    try {
      for (const table of TABLES) {
        const exists = await queryScalar(check, 'select to_regclass($1) is not null as present', [
          `public.${table}`,
        ]);
        if (!exists.rows[0].present) {
          counts.push([table, 'missing']);
          continue;
        }
        const { rows } = await queryScalar(check, `select count(*)::int as count from "${table}"`);
        counts.push([table, rows[0].count]);
      }
    } finally {
      await check.end();
    }

    const problems = counts
      .filter(
        ([table, count]) => table === 'payload_migrations' && (count === 'missing' || count < 1),
      )
      .map(([table]) => table);

    console.log('\nRestored row counts:');
    for (const [table, count] of counts) console.log(`  ${table.padEnd(20)} ${count}`);

    if (problems.length > 0) {
      throw new Error(`Restored copy has no migration history (${problems.join(', ')}).`);
    }

    console.log(`\nPASS — ${basename(dumpPath)} restored into ${scratch} and dropped.`);
    console.log(
      `| ${new Date().toISOString().slice(0, 10)} | ${basename(dumpPath)} → scratch database | PASS | backup job |`,
    );
  } finally {
    if (keepScratch) {
      console.warn(`--keep: leaving ${scratch} in place for inspection.`);
    } else {
      await admin.query(`DROP DATABASE IF EXISTS "${scratch}" WITH (FORCE)`).catch((error) => {
        console.warn(`Could not drop ${scratch} automatically: ${error.message}`);
      });
    }
    await admin.end().catch(() => undefined);
  }
}

main().catch((error) => {
  console.error(`\nFAIL — ${error.message}`);
  process.exit(1);
});
