/**
 * Video embeds for product pages.
 *
 * Only YouTube and Vimeo links are accepted: the iframe then points at the
 * privacy-friendly YouTube host (`youtube-nocookie.com`) or Vimeo's player,
 * never at a host supplied by CMS text. Anything else is ignored, so a typo or
 * a pasted page URL cannot inject an arbitrary frame.
 */

export type VideoEmbed = {
  provider: 'youtube' | 'vimeo';
  src: string;
};

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']);
const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);

export function videoEmbed(raw: string | null | undefined): VideoEmbed | null {
  const value = raw?.trim();
  if (!value) return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

  const host = url.hostname.toLowerCase();

  if (YOUTUBE_HOSTS.has(host)) {
    const id =
      host === 'youtu.be' ? url.pathname.slice(1).split('/')[0] : url.searchParams.get('v');
    if (!id || !/^[A-Za-z0-9_-]{6,}$/.test(id)) return null;
    return { provider: 'youtube', src: `https://www.youtube-nocookie.com/embed/${id}` };
  }

  if (VIMEO_HOSTS.has(host)) {
    const id = url.pathname.match(/(\d{5,})/)?.[1];
    if (!id) return null;
    return { provider: 'vimeo', src: `https://player.vimeo.com/video/${id}` };
  }

  return null;
}
