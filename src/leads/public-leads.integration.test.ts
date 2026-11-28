import { getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { hashIp } from '../audit/log';
import { checkRateLimit } from './rate-limit';
import { submitLead } from './submit';

try {
  process.loadEnvFile('.env');
} catch {}
try {
  process.loadEnvFile('.env.local');
} catch {}

const enabled = Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET);
const config = enabled ? (await import('../payload.config')).default : null;

describe.skipIf(!enabled)('public lead route (CP-6.2)', () => {
  let payload: Payload;
  let leadId: number | undefined;

  const stamp = Date.now();
  const name = `Public lead ${stamp}`;
  const headers = new Headers({ 'x-forwarded-for': `198.51.100.${stamp % 200}` });
  const rateLimitKey = `leads:${hashIp(headers, 'cp62-test-salt')}`;

  beforeAll(async () => {
    if (!config) throw new Error('integration test enabled but config failed to load');
    process.env.IP_HASH_SALT = 'cp62-test-salt';
    payload = await getPayload({ config });
  }, 60_000);

  afterAll(async () => {
    if (leadId) {
      await payload
        .delete({ collection: 'leads', id: leadId, overrideAccess: true })
        .catch(() => null);
    }
    await payload
      .delete({
        collection: 'rate-limits',
        where: { key: { equals: rateLimitKey } },
        overrideAccess: true,
      })
      .catch(() => null);
  }, 60_000);

  it('saves a validated public submission with consent and retention stamps', async () => {
    const result = await submitLead({
      payload,
      headers,
      input: {
        type: 'inspection',
        name,
        phone: '0300 1234567',
        city: 'Lahore',
        area: 'DHA Phase 5',
        pestType: 'Termites',
        preferredTime: 'Saturday morning',
        consent: true,
        sourcePath: '/free-inspection',
      },
      verify: async () => 'ok',
    });

    expect(result).toEqual({ ok: true });

    const found = await payload.find({
      collection: 'leads',
      where: { name: { equals: name } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });

    expect(found.docs).toHaveLength(1);
    const lead = found.docs[0];
    leadId = lead.id;

    expect(lead).toMatchObject({
      type: 'inspection',
      phone: '+923001234567',
      city: 'Lahore',
      area: 'DHA Phase 5',
      consent: true,
      leadStatus: 'new',
      sourcePath: '/free-inspection',
    });
    expect(lead.consentAt).toBeTruthy();
    expect(lead.retainUntil).toBeTruthy();
    expect(lead.ipHash).toMatch(/^[a-f0-9]{64}$/);
  }, 60_000);

  it('counts requests across calls and refuses past the limit', async () => {
    const key = `leads:cp62-test-${stamp}`;

    expect((await checkRateLimit({ payload, key, limit: 2, windowMs: 60_000 })).allowed).toBe(true);
    expect((await checkRateLimit({ payload, key, limit: 2, windowMs: 60_000 })).allowed).toBe(true);
    expect((await checkRateLimit({ payload, key, limit: 2, windowMs: 60_000 })).allowed).toBe(
      false,
    );

    await payload.delete({
      collection: 'rate-limits',
      where: { key: { equals: key } },
      overrideAccess: true,
    });
  }, 60_000);

  it('silently drops a honeypot submission', async () => {
    const spamName = `${name} spam`;

    const result = await submitLead({
      payload,
      headers,
      input: {
        type: 'contact',
        name: spamName,
        phone: '0300 1234567',
        message: 'Buy cheap links',
        consent: true,
        website: 'https://spam.example',
      },
      verify: async () => 'ok',
    });

    expect(result).toEqual({ ok: true });

    const found = await payload.find({
      collection: 'leads',
      where: { name: { equals: spamName } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    expect(found.docs).toHaveLength(0);
  }, 60_000);
});
