'use client';

import type { EditOption } from '@/edit/registry';
import { messages } from '@/messages';

/**
 * Visual previews for layout-style select fields in the content box. A plain
 * dropdown tells an editor the name of a layout but not what it looks like;
 * these cards show placeholder text and image blocks in the position the
 * public page will use, so the choice is obvious before saving.
 *
 * Only fields listed here get cards. Every other select keeps the normal
 * dropdown.
 */
type PreviewKind = 'split' | 'centered' | 'banner';

type OptionPreview = { kind: PreviewKind; description: string };

const FIELD_PREVIEWS: Record<string, Record<string, OptionPreview>> = {
  variant: {
    split: { kind: 'split', description: messages.edit.layoutPreviewSplit },
    centered: { kind: 'centered', description: messages.edit.layoutPreviewCentered },
    banner: { kind: 'banner', description: messages.edit.layoutPreviewBanner },
  },
};

export function previewsFor(fieldName: string): Record<string, OptionPreview> | undefined {
  return FIELD_PREVIEWS[fieldName];
}

/** A neutral wireframe: bars stand in for copy, a panel for the image. */
function Wireframe({ kind }: { kind: PreviewKind }) {
  if (kind === 'banner') {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-line bg-ink/15">
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-3">
          <span className="block h-1.5 w-2/3 rounded-full bg-surface/80" />
          <span className="block h-1 w-1/2 rounded-full bg-surface/60" />
          <span className="mt-1 block h-2 w-1/3 rounded-full bg-surface/90" />
        </div>
      </div>
    );
  }

  if (kind === 'centered') {
    return (
      <div className="flex aspect-[16/10] flex-col items-center gap-2 overflow-hidden rounded-sm border border-line bg-surface-alt p-2">
        <span className="mt-1 block h-1.5 w-2/3 rounded-full bg-ink/25" />
        <span className="block h-1 w-1/2 rounded-full bg-ink/15" />
        <span className="mb-1 block h-2 w-1/3 rounded-full bg-brand-primary/40" />
        <span className="block w-full flex-1 rounded-sm bg-ink/15" />
      </div>
    );
  }

  return (
    <div className="flex aspect-[16/10] items-center gap-2 overflow-hidden rounded-sm border border-line bg-surface-alt p-2">
      <div className="flex flex-1 flex-col gap-1.5">
        <span className="block h-1.5 w-full rounded-full bg-ink/25" />
        <span className="block h-1.5 w-4/5 rounded-full bg-ink/25" />
        <span className="block h-1 w-3/5 rounded-full bg-ink/15" />
        <span className="mt-1 block h-2 w-2/3 rounded-full bg-brand-primary/40" />
      </div>
      <span className="block h-full w-2/5 rounded-sm bg-ink/15" />
    </div>
  );
}

export function LayoutPreviewCards({
  id,
  label,
  required,
  options,
  previews,
  value,
  describedBy,
  onChange,
}: {
  id: string;
  label: string;
  required?: boolean;
  options: EditOption[];
  previews: Record<string, OptionPreview>;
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

      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        className="mt-2 grid grid-cols-3 gap-2"
      >
        {options.map((option) => {
          const preview = previews[option.value];
          if (!preview) return null;
          const checked = value === option.value;
          const optionLabel = option.label.split(':')[0]?.trim() || option.label;

          return (
            <label
              key={option.value}
              className={`flex cursor-pointer flex-col gap-1 rounded-input border p-1.5 text-start transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ${
                checked
                  ? 'border-brand-primary bg-brand-primary/5 ring-1 ring-brand-primary'
                  : 'border-line hover:border-brand-primary/60'
              }`}
            >
              <input
                type="radio"
                name={id}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <Wireframe kind={preview.kind} />
              <span className="px-0.5 text-xs font-medium text-ink">{optionLabel}</span>
              <span className="px-0.5 text-[0.7rem] leading-snug text-ink-muted">
                {preview.description}
              </span>
            </label>
          );
        })}
      </div>

      <p className="mt-2 text-xs text-ink-muted">{messages.edit.layoutPreviewNote}</p>
    </div>
  );
}
