'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';

import { saveGlobalAction } from '@/app/(edit)/actions/save-global';
import { DEFAULT_THEME_VARIABLES, resolveThemeVariables } from '@/cms/theme-presets';
import type { GlobalRegionKey } from '@/edit/global-regions';
import type { EditNode } from '@/edit/registry';
import { messages } from '@/messages';

import { ContentBox } from './ContentBox';
import { ThemePreview } from './ThemePreview';

const THEME_VARIABLE_NAMES = Object.keys(DEFAULT_THEME_VARIABLES);

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/**
 * Staff-bar entry point for a global region (menu/footer, contact details or
 * theme). Globals have no drafts, so this box saves the live values.
 *
 * The Theme region also previews live: every change rewrites the brand CSS
 * variables on `<body>`, so the page behind the box recolours immediately.
 * Because the box saves before it closes, what is left on screen matches what
 * was saved.
 */
export function GlobalEditorButton({
  region,
  label,
  schema,
  initialValues,
}: {
  region: GlobalRegionKey;
  label: string;
  schema: EditNode[];
  initialValues: Record<string, unknown>;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const baseline = useRef<Record<string, string> | null>(null);
  const isTheme = region === 'theme';

  const previewTheme = useCallback(
    (values: Record<string, unknown>) => {
      if (!isTheme || typeof document === 'undefined') return;

      const body = document.body;
      if (!baseline.current) {
        const captured: Record<string, string> = {};
        for (const name of THEME_VARIABLE_NAMES) {
          captured[name] = body.style.getPropertyValue(name);
        }
        baseline.current = captured;
      }

      // Reset to the page's own theme first, then paint the draft on top. This
      // keeps a previous preset's supporting shades from leaking into a custom
      // palette that only names a few colours.
      for (const [name, value] of Object.entries(baseline.current)) {
        body.style.setProperty(name, value);
      }

      const branding = asRecord(values.branding);
      for (const [name, value] of Object.entries(
        resolveThemeVariables(branding.preset, branding.colors),
      )) {
        body.style.setProperty(name, value);
      }
    },
    [isTheme],
  );

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex min-h-11 items-center rounded-input border border-brand-primary-contrast/40 px-3 text-xs font-medium hover:bg-brand-primary hover:text-brand-primary-contrast"
      >
        {label}
      </button>

      {open ? (
        <>
          <div aria-hidden="true" className="fixed inset-0 z-40 bg-ink/40" />
          <ContentBox
            schema={schema}
            initialValues={initialValues}
            label={label}
            saveLabel={messages.edit.saveChanges}
            savedLabel={messages.edit.savedSettings}
            onSave={async (values) => {
              const result = await saveGlobalAction({ region, values });
              // Globals have no drafts: pull the saved values back so the next
              // open of this box starts from what was actually stored.
              if (result?.ok) router.refresh();
              return result;
            }}
            onClose={close}
            renderPreview={isTheme ? (values) => <ThemePreview values={values} /> : undefined}
            onPreviewChange={isTheme ? previewTheme : undefined}
          />
        </>
      ) : null}
    </>
  );
}
