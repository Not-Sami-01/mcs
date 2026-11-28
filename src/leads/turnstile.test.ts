import { describe, expect, it, vi } from 'vitest';

import { verifyTurnstile } from './turnstile';

function response(body: unknown, ok = true) {
  return {
    ok,
    json: async () => body,
  } as Response;
}

describe('verifyTurnstile', () => {
  it('accepts a passing token from Cloudflare', async () => {
    const fetcher = vi.fn().mockResolvedValue(response({ success: true }));

    const result = await verifyTurnstile({
      token: 'token',
      secret: 'secret',
      fetcher,
    });

    expect(result).toBe('ok');
    expect(fetcher).toHaveBeenCalledWith(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('rejects a failed token', async () => {
    const result = await verifyTurnstile({
      token: 'token',
      secret: 'secret',
      fetcher: vi.fn().mockResolvedValue(response({ success: false })),
    });

    expect(result).toBe('invalid');
  });

  it('rejects a missing token when the check is configured', async () => {
    const result = await verifyTurnstile({ token: undefined, secret: 'secret' });

    expect(result).toBe('invalid');
  });

  it('reports Cloudflare being unreachable instead of accepting', async () => {
    const result = await verifyTurnstile({
      token: 'token',
      secret: 'secret',
      fetcher: vi.fn().mockRejectedValue(new Error('network down')),
    });

    expect(result).toBe('unavailable');
  });

  it('skips the check outside production when no secret is configured', async () => {
    expect(
      await verifyTurnstile({ token: undefined, secret: '', environment: 'development' }),
    ).toBe('ok');
    expect(await verifyTurnstile({ token: undefined, secret: '', environment: 'staging' })).toBe(
      'ok',
    );
  });

  it('fails closed in production when no secret is configured', async () => {
    expect(await verifyTurnstile({ token: undefined, secret: '', environment: 'production' })).toBe(
      'unavailable',
    );
  });
});
