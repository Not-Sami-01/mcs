/**
 * Thumbnails for the admin "Add Layout" drawer (docs/BLOCK-STYLES.md).
 *
 * Payload renders each block's thumbnail as an `<img>`, so the preview has to
 * be a picture rather than a React component. This module draws a 600×400 SVG
 * of the block's default style using the same sample copy as the edit-mode
 * style cards, which replaces the identical grey placeholder every block used
 * to share.
 */

import { BLOCK_STYLES, SAMPLE_COPY, type BlockSample, type StyleTone } from './styles';

const WIDTH = 600;
const HEIGHT = 400;
const PAD = 32;

const SANS = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const SERIF = "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif";

type Palette = {
  bg: string;
  ink: string;
  muted: string;
  line: string;
  chip: string;
  photo: string;
  photoInk: string;
};

const SURFACE: Palette = {
  bg: '#fdf9f3',
  ink: '#241611',
  muted: '#6b5a50',
  line: '#e3d6c6',
  chip: '#f0e3d0',
  photo: '#e8dccb',
  photoInk: '#a8907a',
};

const PALETTES: Record<StyleTone, Palette> = {
  surface: SURFACE,
  panel: SURFACE,
  alt: { ...SURFACE, bg: '#f5ecdf', chip: '#eadbc6' },
  brand: {
    bg: '#4a1d0d',
    ink: '#fdf9f3',
    muted: '#d9bcae',
    line: '#7a4128',
    chip: '#5d2a17',
    photo: '#5d2a17',
    photoInk: '#c79a80',
  },
};

type Shape =
  | 'hero'
  | 'text'
  | 'cards'
  | 'list'
  | 'figures'
  | 'steps'
  | 'form'
  | 'quotes'
  | 'pairs'
  | 'cta'
  | 'contact';

/** The structure each block draws, whatever its copy says. */
const SHAPES: Record<string, Shape> = {
  hero: 'hero',
  trustStrip: 'figures',
  servicesGrid: 'cards',
  whyChoose: 'cards',
  ourDifference: 'list',
  howItWorks: 'steps',
  warrantyPromise: 'list',
  whoWeServe: 'cards',
  beforeAfter: 'pairs',
  reviews: 'quotes',
  certificates: 'cards',
  inspectionForm: 'form',
  faq: 'list',
  cta: 'cta',
  textBlocks: 'text',
  contactDetails: 'contact',
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Greedy wrap by estimated advance width; long copy ends in an ellipsis. */
function wrap(text: string, width: number, fontSize: number, maxLines: number): string[] {
  const maxChars = Math.max(6, Math.floor(width / (fontSize * 0.53)));
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
      continue;
    }
    if (current) lines.push(current);
    current = word;
    if (lines.length === maxLines) break;
  }
  if (current && lines.length < maxLines) lines.push(current);

  const shown = lines.join(' ');
  if (shown.length < text.trim().length && lines.length > 0) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = `${last.length > maxChars - 1 ? last.slice(0, maxChars - 1) : last}…`;
  }

  return lines;
}

function linesSvg(
  lines: string[],
  options: {
    x: number;
    y: number;
    size: number;
    lineHeight: number;
    fill: string;
    family?: string;
    weight?: number;
    anchor?: 'start' | 'middle';
    opacity?: number;
  },
): string {
  return lines
    .map(
      (line, index) =>
        `<text x="${options.x}" y="${options.y + index * options.lineHeight}" font-family="${
          options.family ?? SANS
        }" font-size="${options.size}" font-weight="${options.weight ?? 400}" fill="${
          options.fill
        }"${options.opacity ? ` opacity="${options.opacity}"` : ''}${
          options.anchor ? ` text-anchor="${options.anchor}"` : ''
        }>${escapeXml(line)}</text>`,
    )
    .join('');
}

/** A framed photo, labelled with its size so it reads as a placeholder. */
function photoSvg(x: number, y: number, w: number, h: number, palette: Palette): string {
  const sun = Math.min(w, h) * 0.14;
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${palette.photo}"/>
    <circle cx="${x + w * 0.78}" cy="${y + h * 0.24}" r="${sun}" fill="${palette.photoInk}" opacity="0.55"/>
    <path d="M${x} ${y + h} L${x + w * 0.36} ${y + h * 0.5} L${x + w * 0.62} ${y + h * 0.78} L${
      x + w * 0.78
    } ${y + h * 0.6} L${x + w} ${y + h} Z" fill="${palette.photoInk}" opacity="0.4"/>
    <text x="${x + w / 2}" y="${y + h - 8}" font-family="${SANS}" font-size="10" fill="${
      palette.photoInk
    }" text-anchor="middle">1200 × 800</text>
  </g>`;
}

function eyebrowSvg(sample: BlockSample, x: number, y: number, palette: Palette): string {
  if (!sample.eyebrow) return '';
  return `<text x="${x}" y="${y}" font-family="${SANS}" font-size="10" letter-spacing="1.4" font-weight="600" fill="${
    palette.photoInk
  }">${escapeXml(sample.eyebrow.toUpperCase())}</text>`;
}

function chipsSvg(items: string[], x: number, y: number, width: number, palette: Palette): string {
  let cursor = x;
  let row = y;
  let svg = '';
  for (const item of items.slice(0, 3)) {
    const label = item.length > 18 ? `${item.slice(0, 17)}…` : item;
    const w = Math.min(label.length * 6 + 20, width);
    if (cursor + w > x + width) {
      cursor = x;
      row += 30;
    }
    svg += `<rect x="${cursor}" y="${row}" width="${w}" height="24" rx="12" fill="${palette.chip}"/>
      <text x="${cursor + w / 2}" y="${row + 16}" font-family="${SANS}" font-size="10.5" fill="${
        palette.ink
      }" text-anchor="middle">${escapeXml(label)}</text>`;
    cursor += w + 8;
  }
  return svg;
}

/** Heading plus intro, shared by the shapes that start with copy. */
function headingSvg(
  sample: BlockSample,
  x: number,
  y: number,
  width: number,
  palette: Palette,
  options: { size?: number; bodyLines?: number; eyebrow?: boolean } = {},
): { svg: string; bottom: number } {
  const size = options.size ?? 24;
  let svg = '';
  let cursor = y;
  if (options.eyebrow) {
    svg += eyebrowSvg(sample, x, cursor, palette);
    if (sample.eyebrow) cursor += 14;
  }
  const heading = wrap(sample.headline, width, size, 2);
  svg += linesSvg(heading, {
    x,
    y: cursor + size,
    size,
    lineHeight: size * 1.16,
    fill: palette.ink,
    family: SERIF,
    weight: 600,
  });
  cursor += size + heading.length * size * 1.16;
  const body = wrap(sample.body, width, 12.5, options.bodyLines ?? 2);
  svg += linesSvg(body, {
    x,
    y: cursor + 12,
    size: 12.5,
    lineHeight: 18,
    fill: palette.muted,
  });
  cursor += 10 + body.length * 18;
  return { svg, bottom: cursor };
}

function shapeSvg(
  shape: Shape,
  sample: BlockSample,
  x: number,
  y: number,
  width: number,
  height: number,
  palette: Palette,
): string {
  switch (shape) {
    case 'hero':
    case 'text': {
      const heading = headingSvg(sample, x, y, width, palette, { size: 28, eyebrow: true });
      return heading.svg + chipsSvg(sample.items, x, heading.bottom + 14, width, palette);
    }
    case 'cta': {
      const heading = headingSvg(sample, x, y, width, palette, { size: 26 });
      const cursor = heading.bottom + 18;
      let buttons = '';
      sample.items.slice(0, 2).forEach((item, index) => {
        const w = Math.min(item.length * 7 + 34, width / 2 - 6);
        buttons += `<rect x="${x + (index === 0 ? 0 : w + 12)}" y="${cursor}" width="${w}" height="32" rx="6" fill="${
          index === 0 ? '#f2c14e' : palette.chip
        }"/>
          <text x="${x + (index === 0 ? 0 : w + 12) + w / 2}" y="${cursor + 21}" font-family="${SANS}" font-size="11" font-weight="600" fill="${
            index === 0 ? '#3a2504' : palette.ink
          }" text-anchor="middle">${escapeXml(item)}</text>`;
      });
      return heading.svg + buttons;
    }
    case 'cards': {
      const heading = headingSvg(sample, x, y, width, palette, { size: 24, bodyLines: 1 });
      const gap = 14;
      const columns = width > 320 ? 3 : 2;
      const cardWidth = (width - gap * (columns - 1)) / columns;
      const top = heading.bottom + 16;
      const cardHeight = Math.min(150, y + height - top);
      let cards = '';
      for (let index = 0; index < columns; index += 1) {
        const item = sample.items[index] ?? sample.items[0] ?? 'Section';
        const cx = x + index * (cardWidth + gap);
        cards += `<rect x="${cx}" y="${top}" width="${cardWidth}" height="${cardHeight}" rx="6" fill="${palette.bg}" stroke="${palette.line}"/>
          <rect x="${cx + 8}" y="${top + 8}" width="${cardWidth - 16}" height="${Math.max(
            34,
            cardHeight * 0.46,
          )}" rx="3" fill="${palette.photo}"/>
          <circle cx="${cx + cardWidth * 0.72}" cy="${top + 8 + cardHeight * 0.16}" r="8" fill="${
            palette.photoInk
          }" opacity="0.5"/>
          <path d="M${cx + 8} ${top + 8 + Math.max(34, cardHeight * 0.46)} L${cx + 8 + cardWidth * 0.24} ${
            top + 8 + cardHeight * 0.24
          } L${cx + 8 + cardWidth * 0.46} ${top + 8 + cardHeight * 0.38} Z" fill="${
            palette.photoInk
          }" opacity="0.35"/>`;
        const label = wrap(item, cardWidth - 20, 11.5, 2);
        cards += linesSvg(label, {
          x: cx + 10,
          y: top + Math.max(34, cardHeight * 0.46) + 26,
          size: 11.5,
          lineHeight: 15,
          fill: palette.ink,
          weight: 600,
        });
        cards += linesSvg(wrap(sample.body, cardWidth - 20, 9.5, 2), {
          x: cx + 10,
          y: top + Math.max(34, cardHeight * 0.46) + 26 + label.length * 15,
          size: 9.5,
          lineHeight: 12,
          fill: palette.muted,
        });
      }
      return heading.svg + cards;
    }
    case 'list': {
      const heading = headingSvg(sample, x, y, width, palette, { size: 24, bodyLines: 1 });
      const top = heading.bottom + 14;
      const rowHeight = Math.min(46, (y + height - top) / Math.max(1, sample.items.length));
      return (
        heading.svg +
        sample.items
          .slice(0, 4)
          .map((item, index) => {
            const rowY = top + index * rowHeight;
            return `<line x1="${x}" y1="${rowY}" x2="${x + width}" y2="${rowY}" stroke="${
              palette.line
            }"/>
            <circle cx="${x + 7}" cy="${rowY + rowHeight / 2}" r="3" fill="${palette.photoInk}"/>
            ${linesSvg(wrap(item, width - 32, 11.5, 1), {
              x: x + 20,
              y: rowY + rowHeight / 2 + 4,
              size: 11.5,
              lineHeight: 14,
              fill: palette.ink,
            })}`;
          })
          .join('')
      );
    }
    case 'figures': {
      const heading = headingSvg(sample, x, y, width, palette, { size: 22, bodyLines: 1 });
      const top = heading.bottom + 26;
      const column = width / 3;
      return (
        heading.svg +
        sample.items
          .slice(0, 3)
          .map((item, index) =>
            linesSvg(wrap(item, column - 12, 20, 1), {
              x: x + column * index + column / 2,
              y: top,
              size: 20,
              lineHeight: 24,
              fill: palette.ink,
              family: SERIF,
              weight: 700,
              anchor: 'middle',
            }),
          )
          .join('') +
        [0, 1, 2]
          .map((index) =>
            linesSvg(['Sample figure'], {
              x: x + column * index + column / 2,
              y: top + 20,
              size: 9.5,
              lineHeight: 12,
              fill: palette.muted,
              anchor: 'middle',
            }),
          )
          .join('')
      );
    }
    case 'steps': {
      const heading = headingSvg(sample, x, y, width, palette, { size: 22, bodyLines: 1 });
      const top = heading.bottom + 18;
      return (
        heading.svg +
        sample.items
          .slice(0, 4)
          .map((item, index) => {
            const rowY = top + index * 34;
            return `<circle cx="${x + 10}" cy="${rowY}" r="9" fill="${palette.chip}"/>
            <text x="${x + 10}" y="${rowY + 3.5}" font-family="${SANS}" font-size="9" font-weight="700" fill="${
              palette.ink
            }" text-anchor="middle">${index + 1}</text>
            ${linesSvg(wrap(item, width - 34, 11.5, 1), {
              x: x + 28,
              y: rowY + 4,
              size: 11.5,
              lineHeight: 14,
              fill: palette.ink,
            })}`;
          })
          .join('')
      );
    }
    case 'form': {
      const heading = headingSvg(sample, x, y, width, palette, { size: 22, bodyLines: 1 });
      const top = heading.bottom + 14;
      let fields = '';
      sample.items.slice(0, 3).forEach((item, index) => {
        const fieldY = top + index * 40;
        fields += `<text x="${x}" y="${fieldY}" font-family="${SANS}" font-size="9.5" fill="${
          palette.muted
        }">${escapeXml(item)}</text>
        <rect x="${x}" y="${fieldY + 5}" width="${width}" height="24" rx="4" fill="${
          palette.bg
        }" stroke="${palette.line}"/>`;
      });
      const buttonY = top + 3 * 40 + 6;
      return (
        heading.svg +
        fields +
        `<rect x="${x}" y="${buttonY}" width="132" height="30" rx="5" fill="#8a3b1e"/>
        <text x="${x + 66}" y="${buttonY + 19.5}" font-family="${SANS}" font-size="11" font-weight="600" fill="#fdf9f3" text-anchor="middle">Send request</text>`
      );
    }
    case 'quotes': {
      const heading = headingSvg(sample, x, y, width, palette, { size: 24, bodyLines: 1 });
      const top = heading.bottom + 14;
      const gap = 12;
      const cardWidth = (width - gap) / 2;
      return (
        heading.svg +
        sample.items
          .slice(0, 2)
          .map((item, index) => {
            const cx = x + index * (cardWidth + gap);
            return `<rect x="${cx}" y="${top}" width="${cardWidth}" height="118" rx="6" fill="${
              palette.bg
            }" stroke="${palette.line}"/>
            <text x="${cx + 12}" y="${top + 30}" font-family="${SERIF}" font-size="26" fill="${
              palette.photoInk
            }">“</text>
            ${linesSvg(wrap(item, cardWidth - 24, 10.5, 3), {
              x: cx + 12,
              y: top + 46,
              size: 10.5,
              lineHeight: 14,
              fill: palette.ink,
            })}`;
          })
          .join('')
      );
    }
    case 'pairs': {
      const gap = 14;
      const pairWidth = (width - gap) / 2;
      const pairHeight = Math.min(height - 6, 168);
      return (
        photoSvg(x, y, pairWidth, pairHeight, palette) +
        photoSvg(x + pairWidth + gap, y, pairWidth, pairHeight, palette) +
        linesSvg(['Before', 'After'], {
          x: x + pairWidth / 2,
          y: y + pairHeight + 18,
          size: 10.5,
          lineHeight: 14,
          fill: palette.muted,
          anchor: 'middle',
        }) +
        linesSvg(['After'], {
          x: x + pairWidth + gap + pairWidth / 2,
          y: y + pairHeight + 18,
          size: 10.5,
          lineHeight: 14,
          fill: palette.muted,
          anchor: 'middle',
        })
      );
    }
    case 'contact': {
      const heading = headingSvg(sample, x, y, width, palette, { size: 24, bodyLines: 1 });
      const top = heading.bottom + 18;
      return (
        heading.svg +
        sample.items
          .slice(0, 3)
          .map((item, index) => {
            const rowY = top + index * 34;
            return `<text x="${x}" y="${rowY}" font-family="${SANS}" font-size="9.5" letter-spacing="0.6" fill="${
              palette.muted
            }">${escapeXml(item.toUpperCase())}</text>
            <line x1="${x}" y1="${rowY + 14}" x2="${x + width * 0.62}" y2="${
              rowY + 14
            }" stroke="${palette.line}"/>`;
          })
          .join('')
      );
    }
  }
}

/** The SVG for one block's default style, or `null` for an unknown block. */
export function blockThumbnailSvg(slug: string): string | null {
  const style = BLOCK_STYLES[slug]?.[0];
  const sample = SAMPLE_COPY[slug];
  const shape = SHAPES[slug];
  if (!style || !sample || !shape) return null;

  const palette = PALETTES[style.tone];
  let body = '';
  let photo = '';

  if (style.image === 'background') {
    photo = `<rect width="${WIDTH}" height="${HEIGHT}" fill="${palette.photo}"/>
      <circle cx="${WIDTH * 0.8}" cy="${HEIGHT * 0.22}" r="46" fill="${palette.photoInk}" opacity="0.5"/>
      <path d="M0 ${HEIGHT} L${WIDTH * 0.36} ${HEIGHT * 0.52} L${WIDTH * 0.62} ${
        HEIGHT * 0.78
      } L${WIDTH * 0.8} ${HEIGHT * 0.62} L${WIDTH} ${HEIGHT} Z" fill="${
        palette.photoInk
      }" opacity="0.35"/>
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#241611" opacity="0.45"/>`;
    body = headingSvg(sample, PAD, HEIGHT - 170, WIDTH - PAD * 2, palette, {
      size: 30,
      eyebrow: true,
    }).svg;
  } else if (style.image === 'side') {
    const photoWidth = 224;
    const photoX = WIDTH - PAD - photoWidth;
    photo = photoSvg(photoX, PAD, photoWidth, HEIGHT - PAD * 2, palette);
    body = shapeSvg(
      shape,
      sample,
      PAD,
      PAD + 20,
      photoX - PAD - 26,
      HEIGHT - PAD * 2 - 20,
      palette,
    );
  } else {
    body = shapeSvg(shape, sample, PAD, PAD + 14, WIDTH - PAD * 2, HEIGHT - PAD * 2 - 14, palette);
  }

  const border =
    style.tone === 'panel'
      ? `<rect x="1" y="1" width="${WIDTH - 2}" height="${HEIGHT - 2}" fill="none" stroke="${palette.line}"/>`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" aria-label="${escapeXml(
    sample.headline,
  )}">
    <rect width="${WIDTH}" height="${HEIGHT}" fill="${palette.bg}"/>
    ${photo}
    ${body}
    ${border}
  </svg>`;
}

/** Public path the admin thumbnail points at. */
export function blockThumbnailPath(slug: string): string {
  return `/api/block-thumbnail/${slug}`;
}
