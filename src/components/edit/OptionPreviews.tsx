'use client';

import {
  BLOCK_STYLES,
  SAMPLE_COPY,
  type BlockSample,
  type BlockStyle,
  type StyleTone,
} from '@/blocks/styles';
import type { EditOption } from '@/edit/registry';
import { messages } from '@/messages';

/**
 * Style previews for the content box and the add-section picker
 * (docs/BLOCK-STYLES.md). Each card draws the real structure of the style —
 * tone, image position, copy order — with the sample copy from
 * `src/blocks/styles.ts`, so an editor can judge the shape before choosing.
 */

export type StylePreview = { style: BlockStyle; sample: BlockSample };

/** Style cards for one block, keyed by value; empty when a block has no styles. */
export function previewsFor(
  blockType: string | undefined,
  fieldName: string,
): Record<string, StylePreview> | undefined {
  // Hero kept its original `variant` field name; every other block uses `style`.
  if (fieldName !== 'style' && fieldName !== 'variant') return undefined;
  const styles = blockType ? BLOCK_STYLES[blockType] : undefined;
  if (!styles) return undefined;
  const sample = (blockType && SAMPLE_COPY[blockType]) || {
    headline: 'Section headline',
    body: 'Sample copy shows where the text sits.',
    items: [],
  };
  return Object.fromEntries(styles.map((style) => [style.value, { style, sample }]));
}

const toneClass: Record<StyleTone, string> = {
  surface: 'bg-surface text-ink',
  alt: 'bg-surface-alt text-ink',
  brand: 'bg-brand-deep text-brand-primary-contrast',
  panel: 'bg-surface text-ink',
};

function ImageBlock({ dark = false }: { dark?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid place-items-center rounded-[2px] ${dark ? 'bg-ink/25' : 'bg-ink/10'}`}
    >
      <span
        className={`h-3 w-3 rounded-full border ${dark ? 'border-surface/50' : 'border-ink/25'}`}
      />
    </span>
  );
}

function MiniCopy({ sample, dark }: { sample: BlockSample; dark: boolean }) {
  return (
    <span className="flex min-w-0 flex-col gap-[2px]">
      {sample.eyebrow ? (
        <span
          className={`text-[0.4rem] font-medium leading-none ${dark ? 'text-brand-accent' : 'text-ink-muted'}`}
        >
          {sample.eyebrow}
        </span>
      ) : null}
      <span
        className={`content-text line-clamp-2 text-[0.55rem] font-medium leading-[1.15] ${
          dark ? 'text-brand-primary-contrast' : 'text-ink'
        }`}
      >
        {sample.headline}
      </span>
      <span
        className={`line-clamp-1 text-[0.4rem] leading-tight ${
          dark ? 'text-brand-primary-contrast/75' : 'text-ink-muted'
        }`}
      >
        {sample.body}
      </span>
      {sample.items.length > 0 ? (
        <span className="mt-[2px] flex gap-[3px]">
          {sample.items.slice(0, 2).map((item, index) => (
            <span
              key={index}
              className={`rounded-[2px] px-[3px] py-[1px] text-[0.35rem] leading-none ${
                dark ? 'bg-brand-primary-contrast/15' : 'bg-surface-alt'
              }`}
            >
              {item.length > 16 ? `${item.slice(0, 14)}…` : item}
            </span>
          ))}
        </span>
      ) : null}
    </span>
  );
}

/** The style's structure at a glance. */
function StylePreview({ preview }: { preview: StylePreview }) {
  const { style, sample } = preview;
  const dark = style.tone === 'brand';

  if (style.image === 'background') {
    return (
      <span
        className={`relative isolate flex aspect-[16/10] flex-col justify-end overflow-hidden p-2 ${toneClass[style.tone]}`}
      >
        <span className="absolute inset-0 -z-10 bg-ink/20" aria-hidden="true" />
        <MiniCopy sample={sample} dark />
      </span>
    );
  }

  if (style.image === 'side') {
    return (
      <span
        className={`grid aspect-[16/10] grid-cols-[1.15fr_0.85fr] items-center gap-2 p-2 ${toneClass[style.tone]}`}
      >
        <MiniCopy sample={sample} dark={dark} />
        <ImageBlock dark={dark} />
      </span>
    );
  }

  return (
    <span
      className={`flex aspect-[16/10] flex-col justify-center gap-1 overflow-hidden p-2 ${toneClass[style.tone]}`}
    >
      <MiniCopy sample={sample} dark={dark} />
    </span>
  );
}

export function StyleCards({
  id,
  previews,
  value,
  onChange,
  describedBy,
  columns = 2,
}: {
  id: string;
  previews: Record<string, StylePreview>;
  value: string;
  onChange: (value: string) => void;
  describedBy?: string;
  columns?: 2 | 3;
}) {
  return (
    <div
      role="radiogroup"
      aria-describedby={describedBy}
      className={`grid gap-2 ${columns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}
    >
      {Object.entries(previews).map(([optionValue, preview]) => {
        const checked = value === optionValue;
        return (
          <label
            key={optionValue}
            className={`flex min-w-0 cursor-pointer flex-col gap-1 rounded-input border p-1.5 text-start transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ${
              checked
                ? 'border-brand-primary bg-brand-primary/5 ring-1 ring-brand-primary'
                : 'border-line hover:border-brand-primary/60'
            }`}
          >
            <input
              type="radio"
              name={id}
              value={optionValue}
              checked={checked}
              onChange={() => onChange(optionValue)}
              className="sr-only"
            />
            <StylePreview preview={preview} />
            <span className="px-0.5 text-xs font-medium text-ink">{preview.style.label}</span>
            <span className="px-0.5 text-[0.7rem] leading-snug text-ink-muted">
              {preview.style.description}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export function LayoutPreviewCards({
  id,
  label,
  required,
  previews,
  value,
  describedBy,
  onChange,
}: {
  id: string;
  label: string;
  required?: boolean;
  /** Kept for the caller's shape; the cards come from `previews`. */
  options?: EditOption[];
  previews: Record<string, StylePreview>;
  value: string;
  describedBy: string;
  onChange: (value: string) => void;
}) {
  const labelId = `${id}-label`;

  return (
    <div>
      <p id={labelId} className="text-sm font-medium text-ink">
        {label}
        {required ? <span className="text-ink-muted"> *</span> : null}
      </p>

      <div className="mt-2">
        <StyleCards
          id={id}
          previews={previews}
          value={value}
          onChange={onChange}
          describedBy={describedBy}
        />
      </div>

      <p className="mt-2 text-xs text-ink-muted">{messages.edit.layoutPreviewNote}</p>
    </div>
  );
}
