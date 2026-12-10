import { BLOCK_STYLES } from '@/blocks/styles';
import { blockThumbnailSvg } from '@/blocks/thumbnail';

/**
 * `GET /api/block-thumbnail/[slug]` — the pictures shown in the admin "Add
 * Layout" drawer (docs/BLOCK-STYLES.md).
 *
 * Each SVG is drawn from `src/blocks/styles.ts` at build time, so the drawer
 * always matches the code and no database or session is involved. The proxy
 * skips `/api`, so this stays public like any other static asset.
 */

export const dynamic = 'force-static';

export function generateStaticParams(): { slug: string }[] {
  return Object.keys(BLOCK_STYLES).map((slug) => ({ slug }));
}

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const svg = blockThumbnailSvg(slug);

  if (!svg) return new Response('Not found', { status: 404 });

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
