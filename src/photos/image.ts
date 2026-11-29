import sharp from 'sharp';

import { PHOTO_LIMITS } from '../cms/limits';

/**
 * Server-side photo checks and re-encoding (CP-6.3, docs/STORAGE.md §5).
 *
 * The browser resizes before upload, but nothing from a browser is trusted:
 * the type is read from the bytes (never the filename or the declared header),
 * the image is decoded and re-encoded, and sharp writes a plain JPEG with no
 * metadata. That re-encode is what removes EXIF and GPS location, and it also
 * neutralises malformed or polyglot files.
 */

export type ImageType = (typeof PHOTO_LIMITS.mimeTypes)[number];

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Identifies an allowed image type from its magic bytes; null for anything else. */
export function sniffImageType(bytes: Buffer): ImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  if (bytes.length >= PNG_SIGNATURE.length && bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return 'image/png';
  }

  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
    bytes.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

export type PreparedPhoto = {
  data: Buffer;
  contentType: 'image/jpeg';
  width: number;
  height: number;
};

export type PreparePhotoResult =
  { ok: true; photo: PreparedPhoto } | { ok: false; message: string };

const UNREADABLE = 'That file could not be read as a photo. Send a JPEG, PNG or WebP image.';

/**
 * Verifies, scales down and re-encodes one upload. Always returns a JPEG no
 * larger than `PHOTO_LIMITS.maxDimension` on its longest side and carries no
 * metadata.
 */
export async function preparePhoto(input: Buffer): Promise<PreparePhotoResult> {
  if (!sniffImageType(input)) {
    return {
      ok: false,
      message: 'Send photos as JPEG, PNG or WebP images.',
    };
  }

  try {
    const { data, info } = await sharp(input, {
      limitInputPixels: PHOTO_LIMITS.maxInputPixels,
      failOn: 'error',
    })
      // Apply the camera's orientation to the pixels before the EXIF block is dropped.
      .rotate()
      .resize({
        width: PHOTO_LIMITS.maxDimension,
        height: PHOTO_LIMITS.maxDimension,
        fit: 'inside',
        withoutEnlargement: true,
      })
      // Photos are opaque; transparent PNGs get a plain white background.
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });

    return {
      ok: true,
      photo: { data, contentType: 'image/jpeg', width: info.width, height: info.height },
    };
  } catch {
    return { ok: false, message: UNREADABLE };
  }
}
