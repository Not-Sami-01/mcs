#!/usr/bin/env node
/**
 * Storage recovery copy (CP-8.4).
 *
 * Copies every object from the live Supabase Storage bucket to a second
 * archive bucket, preserving keys. Supabase has no object versioning, so this
 * is the independent copy the recovery plan relies on.
 *
 * Usage:
 *   node scripts/mirror-bucket.mjs [--dry-run] [--force]
 *
 * Env (same S3 credentials as the app — docs/STORAGE.md):
 *   SUPABASE_STORAGE_ENDPOINT, SUPABASE_STORAGE_REGION,
 *   SUPABASE_STORAGE_ACCESS_KEY_ID, SUPABASE_STORAGE_SECRET_ACCESS_KEY,
 *   SUPABASE_STORAGE_BUCKET,
 *   SUPABASE_STORAGE_ARCHIVE_BUCKET  default: <bucket>-archive (must exist)
 *
 * Nothing is ever deleted from either bucket. Existing archive objects are
 * skipped unless --force is passed. Customer photos are already ciphertext.
 */
import {
  CopyObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  S3Client,
} from '@aws-sdk/client-s3';

const required = [
  'SUPABASE_STORAGE_ENDPOINT',
  'SUPABASE_STORAGE_REGION',
  'SUPABASE_STORAGE_ACCESS_KEY_ID',
  'SUPABASE_STORAGE_SECRET_ACCESS_KEY',
  'SUPABASE_STORAGE_BUCKET',
];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error(`Missing env: ${missing.join(', ')} (see docs/STORAGE.md §6).`);
  process.exit(1);
}

const bucket = process.env.SUPABASE_STORAGE_BUCKET;
const archive = process.env.SUPABASE_STORAGE_ARCHIVE_BUCKET || `${bucket}-archive`;

if (archive === bucket) {
  console.error('SUPABASE_STORAGE_ARCHIVE_BUCKET must differ from the live bucket.');
  process.exit(1);
}

const dryRun = process.argv.includes('--dry-run');
const force = process.argv.includes('--force');

const client = new S3Client({
  endpoint: process.env.SUPABASE_STORAGE_ENDPOINT,
  region: process.env.SUPABASE_STORAGE_REGION,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.SUPABASE_STORAGE_ACCESS_KEY_ID,
    secretAccessKey: process.env.SUPABASE_STORAGE_SECRET_ACCESS_KEY,
  },
});

function copySource(key) {
  return `${bucket}/${key.split('/').map(encodeURIComponent).join('/')}`;
}

async function main() {
  console.log(
    `${dryRun ? 'DRY RUN — ' : ''}mirroring s3://${bucket} → s3://${archive} (nothing is deleted)`,
  );

  let continuationToken;
  let copied = 0;
  let skipped = 0;
  let failed = 0;
  let seen = 0;

  do {
    const page = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        ContinuationToken: continuationToken,
        MaxKeys: 1000,
      }),
    );

    for (const object of page.Contents ?? []) {
      if (!object.Key) continue;
      seen += 1;

      if (!force) {
        try {
          await client.send(new HeadObjectCommand({ Bucket: archive, Key: object.Key }));
          skipped += 1;
          continue;
        } catch (error) {
          const status = error?.$metadata?.httpStatusCode;
          if (status && status !== 404) {
            failed += 1;
            console.error(`HEAD failed for ${object.Key}: ${error.message}`);
            continue;
          }
        }
      }

      if (dryRun) {
        console.log(`would copy ${object.Key}`);
        copied += 1;
        continue;
      }

      try {
        await client.send(
          new CopyObjectCommand({
            Bucket: archive,
            Key: object.Key,
            CopySource: copySource(object.Key),
            MetadataDirective: 'COPY',
          }),
        );
        copied += 1;
        if (copied % 100 === 0) console.log(`copied ${copied}…`);
      } catch (error) {
        failed += 1;
        console.error(`Copy failed for ${object.Key}: ${error.message}`);
      }
    }

    continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (continuationToken);

  console.log(
    `\n${seen} object(s): ${copied} ${dryRun ? 'to copy' : 'copied'}, ${skipped} already present, ${failed} failed.`,
  );
  if (failed > 0) process.exit(1);
}

main().catch((error) => {
  console.error(`Mirror failed: ${error.message}`);
  process.exit(1);
});
