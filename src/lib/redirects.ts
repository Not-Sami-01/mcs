/**
 * Redirect path rules shared by the admin collection, the CSV importer and the
 * request proxy (docs/SEO.md §5). No Payload import here: the proxy bundles it.
 */

export type RedirectType = 301 | 302;

export type RedirectEntry = {
  from: string;
  to: string;
  type: RedirectType;
};

/**
 * Normalise a redirect source path: one leading slash, no query, hash or
 * trailing slash. Returns `null` when the value is not a usable path.
 */
export function normalizeRedirectPath(input: string): string | null {
  const value = input.trim();
  if (!value.startsWith('/')) return null;
  if (/[?#]/.test(value)) return null;

  const collapsed = value.replace(/\/{2,}/g, '/');
  return collapsed.length > 1 ? collapsed.replace(/\/+$/, '') : '/';
}

/** A target may be an absolute http(s) URL or a normalised site path. */
export function normalizeRedirectTarget(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  return normalizeRedirectPath(value);
}

/** The destination for a request path, or `null` when nothing matches. */
export function resolveRedirect(
  entries: Iterable<RedirectEntry>,
  pathname: string,
): RedirectEntry | null {
  const path = normalizeRedirectPath(pathname);
  if (!path) return null;

  for (const entry of entries) {
    const from = normalizeRedirectPath(entry.from);
    if (from !== path) continue;

    const to = normalizeRedirectTarget(entry.to);
    if (!to || to === path) return null;

    return { from: path, to, type: entry.type === 302 ? 302 : 301 };
  }

  return null;
}

/** Follow a destination through other sources to find a loop or a chain. */
export function followsChainOrLoop({
  from,
  to,
  others,
  maxHops = 5,
}: {
  from: string;
  to: string;
  others: Map<string, string>;
  maxHops?: number;
}): 'loop' | 'chain' | null {
  let current = to;
  let hops = 0;

  while (hops <= maxHops) {
    if (current === from) return 'loop';

    const next = others.get(current);
    if (!next) return hops === 0 ? null : 'chain';

    current = next;
    hops += 1;
  }

  return 'chain';
}
