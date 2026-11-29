import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { PHOTO_LIMITS } from '../cms/limits';
import { preparePhoto, sniffImageType } from './image';

function solid(width: number, height: number) {
  return sharp({
    create: { width, height, channels: 3, background: { r: 120, g: 160, b: 90 } },
  });
}

describe('customer photo checks and re-encoding (docs/STORAGE.md §5)', () => {
  it('identifies real images from their bytes', async () => {
    expect(sniffImageType(await solid(20, 20).jpeg().toBuffer())).toBe('image/jpeg');
    expect(sniffImageType(await solid(20, 20).png().toBuffer())).toBe('image/png');
    expect(sniffImageType(await solid(20, 20).webp().toBuffer())).toBe('image/webp');
    expect(sniffImageType(Buffer.from('%PDF-1.7 fake'))).toBeNull();
    expect(sniffImageType(Buffer.from('hello world'))).toBeNull();
  });

  it('re-encodes a large photo down to the stored size as JPEG', async () => {
    const source = await solid(3000, 2000).jpeg().toBuffer();
    const result = await preparePhoto(source);

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.photo.contentType).toBe('image/jpeg');
    expect(Math.max(result.photo.width, result.photo.height)).toBeLessThanOrEqual(
      PHOTO_LIMITS.maxDimension,
    );
    expect(sniffImageType(result.photo.data)).toBe('image/jpeg');
  });

  it('never enlarges a small photo', async () => {
    const result = await preparePhoto(await solid(320, 200).png().toBuffer());

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.photo.width).toBe(320);
    expect(result.photo.height).toBe(200);
  });

  it('drops EXIF metadata, including location and orientation', async () => {
    const withMetadata = await solid(400, 300)
      .jpeg()
      .withMetadata({
        orientation: 6,
        exif: { IFD0: { Copyright: 'MCS test' } },
      })
      .toBuffer();

    const before = await sharp(withMetadata).metadata();
    expect(before.exif).toBeDefined();

    const result = await preparePhoto(withMetadata);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const after = await sharp(result.photo.data).metadata();
    expect(after.exif).toBeUndefined();
    expect(after.orientation).toBeUndefined();
  });

  it('rejects anything that is not a JPEG, PNG or WebP', async () => {
    const result = await preparePhoto(Buffer.from('%PDF-1.7\n%not an image'));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.message).toMatch(/JPEG, PNG or WebP/);
  });

  it('rejects a file whose header looks right but which cannot be decoded', async () => {
    const broken = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 0x41)]);

    expect(sniffImageType(broken)).toBe('image/jpeg');

    const result = await preparePhoto(broken);
    expect(result.ok).toBe(false);
  });
});
