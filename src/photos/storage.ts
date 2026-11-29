import { randomUUID } from 'node:crypto';

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

/**
 * Where ciphertext lives (CP-6.3, docs/STORAGE.md §3 and §5).
 *
 * The bucket is shared with public media, so keys are random and the bytes are
 * always encrypted. Keys sit under the `leads/` prefix, carry no names or
 * contact details, and are never reused: a new key per upload means a cache can
 * never serve the wrong photo.
 */

export type PhotoStore = {
  put(key: string, body: Buffer): Promise<void>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
};

export function newPhotoKey(): string {
  return `leads/${randomUUID()}.bin`;
}

let client: S3Client | null = null;

function s3Client(env: Record<string, string | undefined>): S3Client | null {
  const endpoint = env.SUPABASE_STORAGE_ENDPOINT?.trim();
  const region = env.SUPABASE_STORAGE_REGION?.trim();
  const accessKeyId = env.SUPABASE_STORAGE_ACCESS_KEY_ID?.trim();
  const secretAccessKey = env.SUPABASE_STORAGE_SECRET_ACCESS_KEY?.trim();

  if (!endpoint || !region || !accessKeyId || !secretAccessKey) return null;

  client ??= new S3Client({
    endpoint,
    region,
    // Supabase's S3 endpoint requires path-style addressing.
    forcePathStyle: true,
    maxAttempts: 5,
    credentials: { accessKeyId, secretAccessKey },
  });

  return client;
}

/**
 * The Supabase Storage store, or null when credentials are absent (the upload
 * route then answers 503 instead of pretending a photo was saved).
 */
export function supabasePhotoStore(
  env: Record<string, string | undefined> = process.env,
): PhotoStore | null {
  const s3 = s3Client(env);
  const bucket = env.SUPABASE_STORAGE_BUCKET?.trim();
  if (!s3 || !bucket) return null;

  return {
    async put(key, body) {
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: body,
          ContentType: 'application/octet-stream',
          CacheControl: 'no-store',
        }),
      );
    },
    async get(key) {
      const response = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      if (!response.Body) throw new Error('Empty photo body');
      return Buffer.from(await response.Body.transformToByteArray());
    },
    async delete(key) {
      await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
  };
}
