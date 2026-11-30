import { messages } from '@/messages';

import { videoEmbed } from '@/lib/video';

/**
 * Lazy YouTube/Vimeo embed. `videoEmbed` has already restricted the host, so
 * the iframe cannot be pointed anywhere else, and `loading="lazy"` keeps the
 * player off the critical path.
 */
export function ProductVideo({ url, title }: { url?: string | null; title?: string | null }) {
  const embed = videoEmbed(url);
  if (!embed) return null;

  return (
    <div className="mt-6 overflow-hidden rounded-panel border border-line bg-surface-alt">
      <div className="relative aspect-video">
        <iframe
          src={embed.src}
          title={title?.trim() || messages.productsPage.video}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full"
        />
      </div>
    </div>
  );
}
