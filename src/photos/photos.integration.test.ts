import { randomBytes } from 'node:crypto';

import { getPayload, type Payload } from 'payload';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { submitLead } from '../leads/submit';
import { decryptPhoto } from './crypto';
import { sniffImageType } from './image';
import type { PhotoStore } from './storage';
import { uploadLeadPhotos } from './upload';

try {
  process.loadEnvFile('.env');
} catch {}
try {
  process.loadEnvFile('.env.local');
} catch {}

const enabled = Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET);
const config = enabled ? (await import('../payload.config')).default : null;

const key = { id: 'integration', key: randomBytes(32) };

function memoryStore() {
  const objects = new Map<string, Buffer>();
  const store: PhotoStore & { objects: Map<string, Buffer> } = {
    objects,
    async put(objectKey, body) {
      objects.set(objectKey, Buffer.from(body));
    },
    async get(objectKey) {
      const value = objects.get(objectKey);
      if (!value) throw new Error('missing object');
      return value;
    },
    async delete(objectKey) {
      objects.delete(objectKey);
    },
  };
  return store;
}

describe.skipIf(!enabled)('customer photo pipeline (CP-6.3)', () => {
  let payload: Payload;
  let photoId: number | undefined;
  let leadId: number | undefined;

  const stamp = Date.now();
  const name = `Photo lead ${stamp}`;
  const headers = new Headers({ 'x-forwarded-for': `203.0.113.${stamp % 200}` });

  beforeAll(async () => {
    if (!config) throw new Error('integration test enabled but config failed to load');
    payload = await getPayload({ config });
  }, 60_000);

  afterAll(async () => {
    if (leadId) {
      await payload
        .delete({ collection: 'leads', id: leadId, overrideAccess: true })
        .catch(() => null);
    }
    if (photoId) {
      await payload
        .delete({ collection: 'lead-photos', id: photoId, overrideAccess: true })
        .catch(() => null);
    }
    await payload
      .delete({
        collection: 'rate-limits',
        where: { key: { like: 'photo-uploads' } },
        overrideAccess: true,
      })
      .catch(() => null);
  }, 60_000);

  it('uploads encrypted photos, attaches them to a lead and removes them with it', async () => {
    const source = await sharp({
      create: { width: 900, height: 600, channels: 3, background: { r: 10, g: 80, b: 40 } },
    })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toBuffer();

    const store = memoryStore();

    const upload = await uploadLeadPhotos({
      payload,
      files: [new File([new Uint8Array(source)], 'inspection.jpg', { type: 'image/jpeg' })],
      headers,
      store,
      key,
      verify: async () => 'ok',
    });

    expect(upload.ok).toBe(true);
    if (!upload.ok) return;

    const created = await payload.find({
      collection: 'lead-photos',
      where: { lead: { exists: false } },
      sort: '-createdAt',
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const photo = created.docs[0];
    photoId = photo.id;

    const [storageKey, ciphertext] = [...store.objects.entries()][0];
    expect(photo.storageKey).toBe(storageKey);
    expect(sniffImageType(ciphertext)).toBeNull();

    const result = await submitLead({
      payload,
      headers,
      input: {
        type: 'inspection',
        name,
        phone: '0300 7654321',
        city: 'Lahore',
        area: 'Gulberg',
        consent: true,
        photoToken: upload.token,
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
    leadId = found.docs[0].id;

    const attached = await payload.findByID({
      collection: 'lead-photos',
      id: photo.id,
      depth: 0,
      overrideAccess: true,
    });
    expect(String(attached.lead)).toBe(String(leadId));

    const decrypted = decryptPhoto({
      ciphertext,
      iv: attached.iv,
      authTag: attached.authTag,
      key: key.key,
    });
    const metadata = await sharp(decrypted).metadata();
    expect(metadata.format).toBe('jpeg');
    expect(metadata.exif).toBeUndefined();
    expect(Math.max(metadata.width ?? 0, metadata.height ?? 0)).toBeLessThanOrEqual(1600);

    // A permanently deleted lead takes its photos with it.
    await payload.delete({ collection: 'leads', id: leadId, overrideAccess: true });
    leadId = undefined;

    const gone = await payload
      .findByID({ collection: 'lead-photos', id: photo.id, depth: 0, overrideAccess: true })
      .catch(() => null);
    expect(gone).toBeNull();
    photoId = undefined;
  }, 60_000);
});
