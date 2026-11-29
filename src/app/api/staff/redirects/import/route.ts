import {
  applyRedirectImport,
  planRedirectImport,
  REDIRECT_IMPORT_MAX_BYTES,
} from '@/csv/redirects';
import { CsvError } from '@/csv/csv';
import { jsonResponse, staffAccess } from '@/staff/access';

export const dynamic = 'force-dynamic';

/**
 * `POST /api/staff/redirects/import?mode=dry-run|commit` (docs/API.md §4).
 *
 * Body is a CSV of `from,to[,type]`. `dry-run` (the default) validates and
 * reports row-level results without writing; `commit` applies only when every
 * row is valid, so a half-imported map is impossible. Super Admin only.
 */
export async function POST(request: Request): Promise<Response> {
  const access = await staffAccess(
    request,
    ['super-admin'],
    'Only a Super Admin can import redirects.',
  );
  if (!access.ok) return jsonResponse({ ok: false, error: access.error }, access.status);

  const mode = new URL(request.url).searchParams.get('mode') ?? 'dry-run';
  if (mode !== 'dry-run' && mode !== 'commit') {
    return jsonResponse({ ok: false, error: 'mode must be dry-run or commit.' }, 400);
  }

  const declaredLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > REDIRECT_IMPORT_MAX_BYTES) {
    return jsonResponse({ ok: false, error: 'The file is larger than 1 MB.' }, 413);
  }

  const text = await request.text();
  if (Buffer.byteLength(text, 'utf8') > REDIRECT_IMPORT_MAX_BYTES) {
    return jsonResponse({ ok: false, error: 'The file is larger than 1 MB.' }, 413);
  }

  const { docs } = await access.payload.find({
    collection: 'redirects',
    depth: 0,
    limit: 5000,
    pagination: false,
    overrideAccess: false,
    user: access.user,
  });
  const existing = docs.map((doc) => ({
    from: doc.from,
    to: doc.to,
    type: doc.type === '302' ? (302 as const) : (301 as const),
  }));

  let plan;
  try {
    plan = planRedirectImport(text, existing);
  } catch (error) {
    if (error instanceof CsvError) {
      return jsonResponse({ ok: false, error: error.message }, 422);
    }
    throw error;
  }

  const summary = {
    totalRows: plan.totalRows,
    creates: plan.creates,
    updates: plan.updates,
    rows: plan.rows,
  };

  if (!plan.valid) {
    return jsonResponse({ ok: false, mode, valid: false, ...summary }, 422);
  }

  if (mode === 'dry-run') {
    return jsonResponse({ ok: true, mode, valid: true, ...summary });
  }

  const result = await applyRedirectImport({
    payload: access.payload,
    plan,
    user: access.user,
  });

  return jsonResponse({ ok: true, mode, valid: true, ...summary, ...result });
}
