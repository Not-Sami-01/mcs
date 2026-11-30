import { describe, expect, it } from 'vitest';

import { videoEmbed } from './video';

describe('videoEmbed', () => {
  it('accepts YouTube watch, short and nocookie links through the same host', () => {
    expect(videoEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toEqual({
      provider: 'youtube',
      src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    });
    expect(videoEmbed('https://youtu.be/dQw4w9WgXcQ?t=3')?.src).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    );
  });

  it('accepts Vimeo video links', () => {
    expect(videoEmbed('https://vimeo.com/123456789')).toEqual({
      provider: 'vimeo',
      src: 'https://player.vimeo.com/video/123456789',
    });
  });

  it('rejects other hosts, empty values and non-http schemes', () => {
    expect(videoEmbed('')).toBeNull();
    expect(videoEmbed(null)).toBeNull();
    expect(videoEmbed('https://example.com/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(videoEmbed('javascript:alert(1)')).toBeNull();
    expect(videoEmbed('https://www.youtube.com/feed/subscriptions')).toBeNull();
    expect(videoEmbed('https://vimeo.com/channels/staffpicks')).toBeNull();
  });
});
