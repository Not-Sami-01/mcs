/**
 * Recommended upload sizes, shown next to every image field in the admin panel
 * and in the inline content box. Sizes are guidance for framing and sharpness,
 * not server limits — the real limit is the 8 MB file cap in `Media.ts`.
 */
export function imageSize(width: number, height: number, note?: string): string {
  const landscape = width > height ? 'landscape' : width < height ? 'portrait' : 'square';
  return `Recommended ${width}×${height} px ${landscape}${note ? ` — ${note}` : ''}.`;
}

export const IMAGE_SIZE_HINTS = {
  hero: imageSize(1600, 900, '16:9, keep the subject away from the edges'),
  beforeAfter: imageSize(1200, 900, 'use the same framing for both photos'),
  certificate: imageSize(800, 600, 'straight-on photo, text readable'),
  serviceHero: imageSize(1600, 900, '16:9, shows the work or the pest'),
  serviceGallery: imageSize(1200, 900, '4:3, add alt text for each photo'),
  productImage: imageSize(1200, 1200, 'square, product centred on a plain background'),
  postCover: imageSize(1200, 630, 'also used as the social sharing image'),
  catalogueHeader: imageSize(1600, 600, 'wide banner under the heading'),
  logo: 'Recommended at least 400×120 px, transparent PNG or WebP.',
  favicon: 'Recommended 512×512 px square. Shown in browser tabs and bookmarks.',
} as const;
