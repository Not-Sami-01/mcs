'use client';

import { useFormFields } from '@payloadcms/ui';

type PhotoRef = number | string | { id?: number | string } | null | undefined;

function photoId(value: PhotoRef): number | string | null {
  if (typeof value === 'number' || typeof value === 'string') return value;
  if (value && typeof value === 'object' && value.id !== undefined) return value.id;
  return null;
}

/**
 * Staff-only photo viewer in the lead panel (CP-6.3).
 *
 * The bucket only holds ciphertext, so a photo cannot be linked directly. Each
 * thumbnail points at `/api/staff/lead-photos/[id]`, which checks the session,
 * the role and the second factor, decrypts in memory and streams the image.
 */
export default function LeadPhotoViewer() {
  const photos = useFormFields(([fields]) => fields?.photos?.value) as PhotoRef[] | undefined;
  const ids = (Array.isArray(photos) ? photos : []).map(photoId).filter(Boolean) as (
    number | string
  )[];

  if (ids.length === 0) return null;

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <p style={{ margin: '0 0 0.5rem', fontSize: '0.8125rem', opacity: 0.7 }}>
        Customer photos (decrypted for staff only)
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        {ids.map((id) => (
          <a
            key={String(id)}
            href={`/api/staff/lead-photos/${id}`}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'block' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- authenticated route, not optimisable */}
            <img
              src={`/api/staff/lead-photos/${id}`}
              alt="Customer photo"
              style={{
                width: 180,
                height: 135,
                objectFit: 'cover',
                borderRadius: 6,
                border: '1px solid rgba(0,0,0,0.15)',
              }}
            />
          </a>
        ))}
      </div>
    </div>
  );
}
