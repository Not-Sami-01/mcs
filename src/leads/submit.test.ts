import { describe, expect, it, vi } from 'vitest';

import { submitLead } from './submit';

const input = {
  type: 'contact',
  name: 'Ayesha Khan',
  phone: '0300 1234567',
  message: 'Termites near the kitchen door.',
  consent: true,
  sourcePath: '/contact-us',
};

function fakePayload({ rateCount = 0 } = {}) {
  return {
    find: vi.fn().mockResolvedValue({
      docs: rateCount > 0 ? [{ id: 1, key: 'leads:test', count: rateCount }] : [],
    }),
    create: vi.fn().mockResolvedValue({ id: 99 }),
    update: vi.fn().mockResolvedValue({}),
    delete: vi.fn().mockResolvedValue({}),
    logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() },
  };
}

const okVerify = async () => 'ok' as const;

describe('submitLead', () => {
  it('passes quote basket items through to the lead', async () => {
    vi.stubEnv('IP_HASH_SALT', 'test-salt');
    const payload = fakePayload();

    const result = await submitLead({
      payload: payload as never,
      input: {
        ...input,
        type: 'quote',
        city: 'Lahore',
        propertyType: 'house',
        message: 'Please quote for two rooms.',
        items: [{ product: 7, packLabel: '250 g', quantity: 2 }],
      },
      headers: new Headers({ 'x-forwarded-for': '203.0.113.5' }),
      verify: okVerify,
    });

    expect(result).toEqual({ ok: true });
    const leadCreate = payload.create.mock.calls.find(
      ([options]) => options.collection === 'leads',
    );
    expect(leadCreate?.[0].data).toEqual(
      expect.objectContaining({
        items: [{ product: 7, packLabel: '250 g', quantity: 2 }],
      }),
    );
    vi.unstubAllEnvs();
  });

  it('stores a valid lead with overrideAccess and the IP hash, never the document', async () => {
    vi.stubEnv('IP_HASH_SALT', 'test-salt');
    const payload = fakePayload();
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.5' });

    const result = await submitLead({
      payload: payload as never,
      input,
      headers,
      verify: okVerify,
    });

    expect(result).toEqual({ ok: true });
    const leadCreate = payload.create.mock.calls.find(
      ([options]) => options.collection === 'leads',
    );
    expect(leadCreate?.[0]).toEqual(
      expect.objectContaining({
        collection: 'leads',
        overrideAccess: true,
        data: expect.objectContaining({
          name: 'Ayesha Khan',
          phone: '+923001234567',
          consent: true,
          sourcePath: '/contact-us',
          ipHash: expect.any(String),
        }),
      }),
    );
    expect(leadCreate?.[0].data).not.toHaveProperty('website');
    expect(leadCreate?.[0].data).not.toHaveProperty('turnstileToken');
    vi.unstubAllEnvs();
  });

  it('answers like a success but stores nothing when the honeypot is filled', async () => {
    const payload = fakePayload();
    const verify = vi.fn(okVerify);

    const result = await submitLead({
      payload: payload as never,
      input: { ...input, website: 'https://spam.example' },
      headers: new Headers(),
      verify,
    });

    expect(result).toEqual({ ok: true });
    expect(verify).not.toHaveBeenCalled();
    expect(payload.create).not.toHaveBeenCalled();
  });

  it('rejects a failed spam check', async () => {
    const payload = fakePayload();

    const result = await submitLead({
      payload: payload as never,
      input,
      headers: new Headers(),
      verify: async () => 'invalid',
    });

    expect(result).toMatchObject({ ok: false, status: 403, code: 'SPAM' });
    expect(payload.create).not.toHaveBeenCalled();
  });

  it('fails closed when the spam check is unavailable', async () => {
    const result = await submitLead({
      payload: fakePayload() as never,
      input,
      headers: new Headers(),
      verify: async () => 'unavailable',
    });

    expect(result).toMatchObject({ ok: false, status: 503, code: 'UNAVAILABLE' });
  });

  it('returns field errors for invalid input and writes nothing', async () => {
    const payload = fakePayload();

    const result = await submitLead({
      payload: payload as never,
      input: { ...input, consent: false, phone: 'nope' },
      headers: new Headers(),
      verify: okVerify,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.fields?.consent).toBeTruthy();
      expect(result.fields?.phone).toBeTruthy();
    }
    expect(payload.create).not.toHaveBeenCalled();
  });

  it('rate limits after the spam check and writes nothing', async () => {
    const payload = fakePayload({ rateCount: 5 });

    const result = await submitLead({
      payload: payload as never,
      input,
      headers: new Headers({ 'x-forwarded-for': '203.0.113.7' }),
      verify: okVerify,
    });

    expect(result).toMatchObject({ ok: false, status: 429, code: 'RATE_LIMITED' });
    expect(payload.create).not.toHaveBeenCalled();
  });

  it('reports a save failure without exposing the error', async () => {
    const payload = fakePayload();
    payload.create.mockImplementation(async ({ collection }) => {
      if (collection === 'rate-limits') return {};
      throw new Error('relation "leads" has no column');
    });

    const result = await submitLead({
      payload: payload as never,
      input,
      headers: new Headers(),
      verify: okVerify,
    });

    expect(result).toMatchObject({ ok: false, status: 503, code: 'UNAVAILABLE' });
    expect(JSON.stringify(result)).not.toContain('relation');
    expect(payload.logger.error).toHaveBeenCalled();
  });
});
