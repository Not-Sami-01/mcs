import { randomBytes } from 'node:crypto';
import type { Payload } from 'payload';
import sharp from 'sharp';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { PHOTO_LIMITS } from '../cms/limits';
import { decryptPhoto } from './crypto';
import { sniffImageType } from './image';
import type { PhotoStore } from './storage';
import { uploadLeadPhotos } from './upload';
import { verifyPhotoToken } from './token';

type PhotoDoc = Record<string, unknown> & { id: number };

const key = { id: 'test', key: randomBytes(32) };
const secret = 'photo-upload-test-secret';
const headers = new Headers({ 'x-forwarded-for': '198.51.100.44' });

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

function fakePayload() {
  const photos: PhotoDoc[] = [];
  let nextId = 1;

  const payload = {
    logger: { error: vi.fn(), warn: vi.fn() },
    create: vi.fn(async ({ collection, data }: { collection: string; data: PhotoDoc }) => {
      if (collection === 'lead-photos') {
        const document = { ...data, id: nextId++ };
        photos.push(document);
        return document;
      }
      return { id: nextId++ };
    }),
    delete: vi.fn(async ({ collection, id }: { collection: string; id: number }) => {
      if (collection === 'lead-photos') {
        const index = photos.findIndex((photo) => photo.id === id);
        if (index >= 0) photos.splice(index, 1);
      }
      return { id };
    }),
    find: vi.fn(async () => ({ docs: [] })),
    update: vi.fn(async () => ({ docs: [] })),
  };

  return { payload: payload as unknown as Payload, payloadMock: payload, photos };
}

/** `File` in Node rejects a raw Buffer, so hand it a plain byte array. */
function imageFile(buffer: Buffer, name = 'photo.jpg', type = 'image/jpeg'): File {
  return new File([new Uint8Array(buffer)], name, { type });
}

let jpeg: Buffer;

beforeAll(async () => {
  jpeg = await sharp({
    create: { width: 1200, height: 800, channels: 3, background: { r: 30, g: 90, b: 60 } },
  })
    .jpeg()
    .withMetadata({ orientation: 6 })
    .toBuffer();
});

describe('public photo upload (CP-6.3)', () => {
  it('encrypts, stores and records metadata for a valid photo', async () => {
    const { payload, photos } = fakePayload();
    const store = memoryStore();

    const result = await uploadLeadPhotos({
      payload,
      files: [imageFile(jpeg, 'camera.jpg')],
      headers,
      store,
      key,
      secret,
      verify: async () => 'ok',
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.count).toBe(1);
    expect(verifyPhotoToken(result.token, { secret })).toEqual([photos[0].id]);

    const objects = [...store.objects.entries()];
    expect(objects).toHaveLength(1);
    const [storageKey, ciphertext] = objects[0];

    expect(storageKey).toMatch(/^leads\/[0-9a-f-]{36}\.bin$/);
    // The bucket must never hold a readable image.
    expect(sniffImageType(ciphertext)).toBeNull();
    expect(ciphertext.equals(jpeg)).toBe(false);

    const document = photos[0];
    expect(document).toMatchObject({
      storageKey,
      contentType: 'image/jpeg',
      keyId: 'test',
    });
    expect(document.bytes).toBeGreaterThan(0);
    expect(Number(document.width)).toBeLessThanOrEqual(PHOTO_LIMITS.maxDimension);
    expect(document.lead).toBeUndefined();

    const decrypted = decryptPhoto({
      ciphertext,
      iv: String(document.iv),
      authTag: String(document.authTag),
      key: key.key,
    });
    const metadata = await sharp(decrypted).metadata();
    expect(metadata.format).toBe('jpeg');
    expect(metadata.exif).toBeUndefined();
  });

  it('refuses more than three photos', async () => {
    const { payload } = fakePayload();
    const file = imageFile(jpeg);

    const result = await uploadLeadPhotos({
      payload,
      files: [file, file, file, file],
      headers,
      store: memoryStore(),
      key,
      secret,
      verify: async () => 'ok',
    });

    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it('refuses an oversize file before reading it', async () => {
    const { payload } = fakePayload();

    const result = await uploadLeadPhotos({
      payload,
      files: [imageFile(Buffer.alloc(PHOTO_LIMITS.maxBytes + 1), 'big.jpg')],
      headers,
      store: memoryStore(),
      key,
      secret,
      verify: async () => 'ok',
    });

    expect(result).toMatchObject({ ok: false, status: 413, code: 'TOO_LARGE' });
  });

  it('stops a spam submission before touching storage', async () => {
    const { payload } = fakePayload();
    const store = memoryStore();

    const result = await uploadLeadPhotos({
      payload,
      files: [imageFile(jpeg)],
      headers,
      store,
      key,
      secret,
      verify: async () => 'invalid',
    });

    expect(result).toMatchObject({ ok: false, status: 403, code: 'SPAM' });
    expect(store.objects.size).toBe(0);
  });

  it('rolls back everything when one photo in a batch is not an image', async () => {
    const { payload, photos } = fakePayload();
    const store = memoryStore();

    const result = await uploadLeadPhotos({
      payload,
      files: [
        imageFile(jpeg),
        imageFile(Buffer.from('%PDF-1.7 fake'), 'invoice.pdf', 'application/pdf'),
      ],
      headers,
      store,
      key,
      secret,
      verify: async () => 'ok',
    });

    expect(result).toMatchObject({ ok: false, status: 400, code: 'VALIDATION' });
    expect(store.objects.size).toBe(0);
    expect(photos).toHaveLength(0);
  });

  it('answers 503 when no encryption key is configured', async () => {
    const { payload, photos } = fakePayload();

    const result = await uploadLeadPhotos({
      payload,
      files: [imageFile(jpeg)],
      headers,
      store: memoryStore(),
      key: null,
      secret,
      verify: async () => 'ok',
    });

    expect(result).toMatchObject({ ok: false, status: 503, code: 'UNAVAILABLE' });
    expect(photos).toHaveLength(0);
  });
});
