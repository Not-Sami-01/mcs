import type { Payload } from 'payload';

import type { User } from '@/payload-types';

import {
  followsChainOrLoop,
  normalizeRedirectPath,
  normalizeRedirectTarget,
  type RedirectEntry,
  type RedirectType,
} from '@/lib/redirects';

import { CsvError, parseCsvRecords } from './csv';

/** CSV import caps for old-URL lists (docs/API.md §4). */
export const REDIRECT_IMPORT_MAX_ROWS = 2000;
export const REDIRECT_IMPORT_MAX_BYTES = 1024 * 1024;

export type RedirectImportRow = {
  row: number;
  from: string;
  to: string;
  type: RedirectType;
  action: 'create' | 'update';
  errors: string[];
};

export type RedirectImportPlan = {
  rows: RedirectImportRow[];
  totalRows: number;
  creates: number;
  updates: number;
  valid: boolean;
};

function typeFrom(value: string): RedirectType | null {
  if (!value) return 301;
  if (value === '301') return 301;
  if (value === '302') return 302;
  return null;
}

/**
 * Validate `from,to[,type]` rows against the existing redirects. The plan fails
 * as a whole if any row is invalid; it also rejects chains and loops, because
 * one old URL should reach its final page in a single 301 hop.
 */
export function planRedirectImport(
  input: string,
  existing: readonly RedirectEntry[],
): RedirectImportPlan {
  const records = parseCsvRecords(input, ['from', 'to']);
  if (records.length > REDIRECT_IMPORT_MAX_ROWS) {
    throw new CsvError(`At most ${REDIRECT_IMPORT_MAX_ROWS} rows per file.`);
  }

  const existingByFrom = new Map<string, string>();
  for (const entry of existing) {
    const from = normalizeRedirectPath(entry.from);
    const to = normalizeRedirectTarget(entry.to);
    if (from && to) existingByFrom.set(from, to);
  }

  const parsed = records.map((record): RedirectImportRow => {
    const from = normalizeRedirectPath(record.values.from ?? '');
    const to = normalizeRedirectTarget(record.values.to ?? '');
    const type = typeFrom(record.values.type ?? '');
    const errors: string[] = [];

    if (!from) errors.push('Old path must be a site path starting with /, without ? or #.');
    if (!to) errors.push('New target must be a path starting with / or an absolute http(s) URL.');
    if (!type) errors.push('Type must be 301 or 302.');
    if (from && to && from === to) errors.push('Old and new paths are the same.');

    return {
      row: record.rowNumber,
      from: from ?? record.values.from ?? '',
      to: to ?? record.values.to ?? '',
      type: type ?? 301,
      action: from && existingByFrom.has(from) ? 'update' : 'create',
      errors,
    };
  });

  const seen = new Set<string>();
  for (const row of parsed) {
    if (!row.from || row.errors.length > 0) continue;
    if (seen.has(row.from)) {
      row.errors.push('This old path appears more than once in the file.');
      continue;
    }
    seen.add(row.from);
  }

  const finalMap = new Map(existingByFrom);
  for (const row of parsed) {
    if (row.from && row.to && row.errors.length === 0) finalMap.set(row.from, row.to);
  }

  for (const row of parsed) {
    if (row.errors.length > 0 || !row.from || !row.to) continue;
    if (/^https?:\/\//i.test(row.to)) continue;

    const verdict = followsChainOrLoop({ from: row.from, to: row.to, others: finalMap });
    if (verdict === 'loop') {
      row.errors.push('This redirect loops back to its own old path.');
    } else if (verdict === 'chain') {
      row.errors.push('This target is redirected again. Point straight at the final page.');
    }
  }

  return {
    rows: parsed,
    totalRows: parsed.length,
    creates: parsed.filter((row) => row.action === 'create').length,
    updates: parsed.filter((row) => row.action === 'update').length,
    valid: parsed.every((row) => row.errors.length === 0),
  };
}

/** Write a fully valid plan. Existing `from` rows are updated in place. */
export async function applyRedirectImport({
  payload,
  plan,
  user,
}: {
  payload: Payload;
  plan: RedirectImportPlan;
  user: User;
}): Promise<{ created: number; updated: number }> {
  let created = 0;
  let updated = 0;

  for (const row of plan.rows) {
    const existing = await payload.find({
      collection: 'redirects',
      where: { from: { equals: row.from } },
      depth: 0,
      limit: 1,
      pagination: false,
      overrideAccess: false,
      user,
    });

    if (existing.docs[0]) {
      await payload.update({
        collection: 'redirects',
        id: existing.docs[0].id,
        data: { to: row.to, type: row.type === 302 ? '302' : '301', source: 'import' },
        overrideAccess: false,
        user,
      });
      updated += 1;
    } else {
      await payload.create({
        collection: 'redirects',
        data: {
          from: row.from,
          to: row.to,
          type: row.type === 302 ? '302' : '301',
          source: 'import',
        },
        overrideAccess: false,
        user,
      });
      created += 1;
    }
  }

  return { created, updated };
}
