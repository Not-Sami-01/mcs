import { describe, expect, it } from 'vitest';

import { PAGE_BLOCKS } from './allowed';
import {
  BLOCK_STYLES,
  IMAGE_STYLE_BLOCKS,
  SAMPLE_COPY,
  defaultStyle,
  resolveStyle,
  styleValues,
} from './styles';

const slugs = PAGE_BLOCKS.map((block) => block.slug);

describe('block styles', () => {
  it('gives every implemented block two or three styles plus a hero carousel', () => {
    for (const slug of slugs) {
      const styles = BLOCK_STYLES[slug];
      expect(styles, `${slug} has styles`).toBeDefined();
      expect(styles.length, `${slug} has 2–3 styles`).toBeGreaterThanOrEqual(2);
      expect(styles.length, `${slug} has 2–3 styles`).toBeLessThanOrEqual(4);
      const values = styles.map((style) => style.value);
      expect(new Set(values).size, `${slug} style values are unique`).toBe(values.length);
    }

    expect(styleValues('hero')).toContain('carousel');
    expect(styleValues('cta')).toEqual(expect.arrayContaining(['band', 'light']));
  });

  it('ships sample copy for every block so previews are never blank', () => {
    for (const slug of slugs) {
      const sample = SAMPLE_COPY[slug];
      expect(sample, `${slug} sample copy`).toBeDefined();
      expect(sample.headline.length).toBeGreaterThan(0);
      expect(sample.body.length).toBeGreaterThan(0);
    }
  });

  it('only advertises an image style on blocks with an upload field', () => {
    for (const slug of slugs) {
      const hasImageStyle = BLOCK_STYLES[slug].some((style) => style.image === 'side');
      if (slug === 'hero') continue;
      expect(hasImageStyle, `${slug} image style`).toBe(IMAGE_STYLE_BLOCKS.has(slug));
    }
  });

  it('falls back to the first style for unknown or missing values', () => {
    expect(defaultStyle('cta')).toBe('band');
    expect(resolveStyle('cta', 'nope')?.value).toBe('band');
    expect(resolveStyle('cta', 'light')?.value).toBe('light');
    expect(resolveStyle('unknown', 'band')).toBeUndefined();
  });
});
