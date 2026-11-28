import { getSiteEnvironment } from '../config/site-env';

/**
 * Cloudflare Turnstile verification (CP-6.2, ADR-009, docs/SECURITY.md).
 *
 * The secret never reaches the browser. Without a secret the check is skipped
 * in development/staging (so local forms work) and fails closed in production,
 * where `TURNSTILE_SECRET_KEY` is required (docs/OPERATIONS.md §2).
 */

export type TurnstileResult = 'ok' | 'invalid' | 'unavailable';

export async function verifyTurnstile({
  token,
  remoteIp,
  secret = process.env.TURNSTILE_SECRET_KEY,
  environment = getSiteEnvironment(),
  fetcher = fetch,
}: {
  token: string | undefined;
  remoteIp?: string;
  secret?: string;
  environment?: string;
  fetcher?: typeof fetch;
}): Promise<TurnstileResult> {
  if (!secret) return environment === 'production' ? 'unavailable' : 'ok';
  if (!token) return 'invalid';

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (remoteIp) body.set('remoteip', remoteIp);

    const response = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(5_000),
    });

    if (!response.ok) return 'unavailable';

    const result = (await response.json()) as { success?: unknown };
    return result.success === true ? 'ok' : 'invalid';
  } catch {
    return 'unavailable';
  }
}

/** The visitor's address, used only for Turnstile and the salted IP hash. */
export function requestIp(headers: Headers): string | undefined {
  const forwarded = headers.get('x-forwarded-for');
  return forwarded?.split(',')[0]?.trim() || headers.get('x-real-ip')?.trim() || undefined;
}
