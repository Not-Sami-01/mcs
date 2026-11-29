import { getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { FIRST_USER_BOOTSTRAP_CONTEXT } from '../access/first-user';

try {
  process.loadEnvFile('.env');
} catch {}
try {
  process.loadEnvFile('.env.local');
} catch {}

const enabled = Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET);
const config = enabled ? (await import('../payload.config')).default : null;

describe.skipIf(!enabled)('automatic redirects (CP-7.2)', () => {
  let payload: Payload;
  let superAdmin: { id: number | string };
  let serviceId: number | string | null = null;
  let redirectId: number | string | null = null;

  const stamp = Date.now();
  const oldSlug = `cp72-old-${stamp}`;
  const newSlug = `cp72-new-${stamp}`;
  const manualSlug = `cp72-manual-${stamp}`;

  beforeAll(async () => {
    if (!config) throw new Error('integration test enabled but config failed to load');
    payload = await getPayload({ config });

    superAdmin = await payload.create({
      collection: 'users',
      data: {
        email: `cp72-admin-${stamp}@example.com`,
        password: `cp72-admin-${stamp}-password`,
        roles: ['super-admin'],
      },
      overrideAccess: true,
      context: { [FIRST_USER_BOOTSTRAP_CONTEXT]: true },
    });

    const service = await payload.create({
      collection: 'services',
      data: {
        title: `CP-7.2 service ${stamp}`,
        slug: oldSlug,
        shortDescription: 'Redirect fixture.',
        _status: 'published',
        seo: {
          metaTitle: `CP-7.2 service ${stamp}`,
          metaDescription: `CP-7.2 service description ${stamp}.`,
        },
      },
      user: superAdmin,
      overrideAccess: false,
    });
    serviceId = service.id;
  }, 120_000);

  afterAll(async () => {
    if (!payload) return;
    if (redirectId) {
      await payload.delete({ collection: 'redirects', id: redirectId, overrideAccess: true });
    }
    if (serviceId) {
      await payload.delete({ collection: 'services', id: serviceId, overrideAccess: true });
    }
    if (superAdmin) {
      await payload
        .delete({ collection: 'users', id: superAdmin.id, overrideAccess: true })
        .catch(() => {});
    }
  });

  it('writes a 301 when a published slug changes', async () => {
    await payload.update({
      collection: 'services',
      id: serviceId!,
      data: { slug: newSlug },
      user: superAdmin,
      overrideAccess: false,
    });

    const { docs } = await payload.find({
      collection: 'redirects',
      where: { from: { equals: `/services/${oldSlug}` } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });

    expect(docs[0]).toMatchObject({
      from: `/services/${oldSlug}`,
      to: `/services/${newSlug}`,
      type: '301',
      source: 'auto',
    });
    redirectId = docs[0]?.id ?? null;
  });

  it('does not overwrite a manual redirect with an automatic one', async () => {
    const manual = await payload.create({
      collection: 'redirects',
      data: {
        from: `/services/${newSlug}`,
        to: '/services',
        type: '301',
        source: 'manual',
      },
      user: superAdmin,
      overrideAccess: false,
    });

    await payload.update({
      collection: 'services',
      id: serviceId!,
      data: { slug: manualSlug },
      user: superAdmin,
      overrideAccess: false,
    });

    const kept = await payload.findByID({
      collection: 'redirects',
      id: manual.id,
      depth: 0,
      overrideAccess: true,
    });
    expect(kept).toMatchObject({ to: '/services', source: 'manual' });

    await payload.delete({ collection: 'redirects', id: manual.id, overrideAccess: true });
  });
});
