import { Pool } from 'pg';

import { resolveRedirect, type RedirectEntry } from './redirects';

/**
 * Redirect lookup for the request proxy (docs/SEO.md §5).
 *
 * This runs before rendering, so it uses the existing Postgres connection
 * string directly instead of booting Payload. The whole table is cached for a
 * minute; redirects change rarely, and the importer's response is immediate
 * even if another instance takes up to a minute to notice.
 */

const CACHE_MS = 60_000;

type Cache = { entries: RedirectEntry[]; at: number };

let pool: Pool | null = null;
let cache: Cache | null = null;
let pending: Promise<RedirectEntry[]> | null = null;

function getPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) return null;
  pool ??= new Pool({ connectionString, max: 2 });
  return pool;
}

async function loadEntries(): Promise<RedirectEntry[]> {
  const db = getPool();
  if (!db) return [];

  const result = await db.query<{ from: string; to: string; type: string }>(
    'select "from", "to", "type" from "redirects"',
  );

  return result.rows.map((row) => ({
    from: row.from,
    to: row.to,
    type: row.type === '302' ? 302 : 301,
  }));
}

/** The destination for a request path, or `null`. Failures never block a page. */
export async function findRedirect(pathname: string): Promise<RedirectEntry | null> {
  const now = Date.now();

  if (!cache || now - cache.at > CACHE_MS) {
    pending ??= loadEntries()
      .then((entries) => {
        cache = { entries, at: Date.now() };
        return entries;
      })
      .catch(() => {
        // A missing table (before migration) or an unreachable database must
        // not take the public site down.
        cache = { entries: [], at: Date.now() };
        return [];
      })
      .finally(() => {
        pending = null;
      });
  }

  const entries = pending ? await pending : (cache?.entries ?? []);
  return resolveRedirect(entries, pathname);
}
