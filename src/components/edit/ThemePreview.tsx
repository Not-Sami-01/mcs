'use client';

import {
  DEFAULT_THEME_VARIABLES,
  isThemePreset,
  readableInk,
  resolveThemeVariables,
  THEME_PRESETS,
} from '@/cms/theme-presets';
import { messages } from '@/messages';

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/**
 * Live sample of a theme inside the content box: the swatches plus a mini page
 * so staff see the palette on real UI (surface, text, accent chip and primary
 * button) before saving. `GlobalEditorButton` also applies these variables to
 * the page behind the box, so the whole site previews at the same time.
 */
export function ThemePreview({ values }: { values: Record<string, unknown> }) {
  const branding = record(values.branding);
  const preset = branding.preset;
  const variables = {
    ...DEFAULT_THEME_VARIABLES,
    ...resolveThemeVariables(preset, branding.colors),
  } as Record<string, string>;

  const surface = variables['--surface'];
  const primary = variables['--brand-primary'];
  const accent = variables['--brand-accent'];
  const ink = variables['--ink'];
  const muted = variables['--ink-muted'];
  const line = variables['--line'];

  const name = isThemePreset(preset)
    ? THEME_PRESETS[preset].label.split(' — ')[0]
    : 'Custom colours';
  const description = isThemePreset(preset)
    ? THEME_PRESETS[preset].description
    : 'Your own colours from the fields below.';

  const swatches = [
    ['Primary', primary],
    ['Deep', variables['--brand-deep']],
    ['Accent', accent],
    ['Surface', surface],
    ['Text', ink],
  ] as const;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-medium text-ink-muted">{messages.edit.livePreview}</p>
        <p className="text-xs font-medium text-ink">{name}</p>
      </div>

      <div
        className="mt-2 overflow-hidden rounded-input border"
        style={{ background: surface, borderColor: line, color: ink }}
      >
        <div
          className="flex items-center justify-between gap-3 border-b px-3 py-2"
          style={{ borderColor: line, background: variables['--surface-alt'] }}
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="grid h-6 w-6 place-items-center rounded-[4px] text-[0.6rem] font-semibold"
              style={{ background: primary, color: readableInk(primary) }}
            >
              M
            </span>
            <span className="h-1.5 w-10 rounded-full" style={{ background: ink, opacity: 0.7 }} />
          </div>
          <span
            className="rounded-[4px] px-2 py-1 text-[0.65rem] font-medium"
            style={{ background: primary, color: readableInk(primary) }}
          >
            {messages.cta.freeInspection}
          </span>
        </div>

        <div className="px-3 py-3">
          <p className="font-display text-base leading-snug">Pest control, done properly</p>
          <p className="mt-1 text-[0.7rem] leading-snug" style={{ color: muted }}>
            A sample headline and paragraph on the theme surface.
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span
              className="rounded-[4px] px-2 py-1 text-[0.65rem] font-medium"
              style={{ background: primary, color: readableInk(primary) }}
            >
              Book a visit
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-[0.65rem] font-medium"
              style={{ background: accent, color: variables['--brand-accent-ink'] }}
            >
              Accent
            </span>
          </div>
        </div>
      </div>

      <ul className="mt-2 flex flex-wrap gap-2">
        {swatches.map(([label, value]) => (
          <li key={label} className="flex items-center gap-1.5 text-[0.7rem] text-ink-muted">
            <span
              aria-hidden="true"
              className="h-4 w-4 rounded-full border border-line"
              style={{ background: value }}
            />
            {label}
          </li>
        ))}
      </ul>

      <p className="mt-2 text-xs text-ink-muted">{description}</p>
      <p className="mt-1 text-xs text-ink-muted">{messages.edit.livePreviewNote}</p>
    </div>
  );
}
