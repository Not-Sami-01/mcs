import { messages } from '@/messages';

/**
 * Neutral placeholder for an empty image slot. Content is still being
 * photographed, and a blank box reads as a broken page, so the slot shows a
 * `placehold.co` image instead. It is decorative: `alt=""` plus
 * `aria-hidden` keeps it out of the accessibility tree, and the surrounding
 * card already names the item.
 */
export function PlaceholderImage({
  label,
  width = 800,
  height = 600,
  className = '',
}: {
  label?: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const text = encodeURIComponent(label?.trim() || messages.common.placeholder);
  const src = `https://placehold.co/${width}x${height}/e8ecdd/59655c/png?text=${text}`;

  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote placeholder, not a CMS asset
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}
