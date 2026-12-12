'use client';

import { useEffect, useId, useState } from 'react';

import { listMediaAction, type MediaOption } from '@/app/(edit)/actions/media';
import { MEDIA_LIMITS } from '@/cms/limits';
import type { EditArray, EditGroup, EditNode, EditScalar } from '@/edit/registry';
import { messages } from '@/messages';

import { LayoutPreviewCards, previewsFor } from './OptionPreviews';
import { getAtPath } from './paths';

type Change = (path: string, value: unknown) => void;

function pathFor(prefix: string, name: string): string {
  return prefix ? `${prefix}.${name}` : name;
}

function defaultsFor(fields: EditNode[]): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  for (const field of fields) {
    if (field.type === 'array') row[field.name] = [];
    else if (field.type === 'group') row[field.name] = defaultsFor(field.fields);
    else if (field.type === 'boolean') row[field.name] = false;
    else if (field.type === 'upload') row[field.name] = null;
    else row[field.name] = '';
  }
  return row;
}

/** Shared counter/help line for a field. */
function Help({ id, error, help }: { id: string; error?: string; help: string }) {
  return (
    <p id={id} className="mt-1 text-xs text-ink-muted">
      {error ? <span className="text-red-700">{error}</span> : help}
    </p>
  );
}

function ScalarControl({
  node,
  path,
  value,
  error,
  onChange,
  idBase,
  blockType,
}: {
  node: EditScalar;
  path: string;
  value: unknown;
  error?: string;
  onChange: Change;
  idBase: string;
  blockType?: string;
}) {
  const id = `${idBase}-${path}`;
  const helpId = `${id}-help`;
  const countId = `${id}-count`;
  const describedBy =
    node.type === 'text' || node.type === 'textarea' ? `${helpId} ${countId}` : helpId;
  const previews = node.type === 'select' ? previewsFor(blockType, node.name) : undefined;

  if (node.type === 'select' && previews) {
    return (
      <div>
        <LayoutPreviewCards
          id={id}
          label={node.label}
          required={node.required}
          options={node.options ?? []}
          previews={previews}
          value={typeof value === 'string' ? value : ''}
          describedBy={helpId}
          onChange={(next) => onChange(path, next)}
        />
        {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null}
      </div>
    );
  }

  if (node.type === 'boolean') {
    return (
      <div>
        <label
          htmlFor={id}
          className="flex min-h-11 items-center gap-3 text-sm font-medium text-ink"
        >
          <input
            id={id}
            type="checkbox"
            checked={value === true}
            onChange={(event) => onChange(path, event.target.checked)}
            aria-describedby={helpId}
            aria-invalid={Boolean(error)}
            className="h-5 w-5 rounded border-line text-brand-primary"
          />
          {node.label}
        </label>
        <Help id={helpId} error={error} help="Tick when confirmed." />
      </div>
    );
  }

  if (node.type === 'upload') {
    return (
      <ImageControl
        node={node}
        path={path}
        value={value}
        error={error}
        onChange={onChange}
        idBase={idBase}
      />
    );
  }

  const text = typeof value === 'string' || typeof value === 'number' ? String(value) : '';

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {node.label}
          {node.required ? <span className="text-ink-muted"> *</span> : null}
        </label>
        {node.type === 'text' || node.type === 'textarea' ? (
          <span id={countId} className="text-xs tabular-nums text-ink-muted" aria-live="polite">
            {text.length} / {node.maxLength ?? 0}
          </span>
        ) : null}
      </div>

      {node.type === 'textarea' ? (
        <textarea
          id={id}
          value={text}
          maxLength={node.maxLength}
          rows={4}
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(path, event.target.value)}
          className="mt-2 w-full rounded-input border border-line bg-surface px-3 py-2 text-sm text-ink"
        />
      ) : node.type === 'select' ? (
        <select
          id={id}
          value={text}
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(path, event.target.value)}
          className="mt-2 min-h-11 w-full rounded-input border border-line bg-surface px-3 text-sm text-ink"
        >
          {!node.required ? <option value="">—</option> : null}
          {(node.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={node.type === 'number' ? 'number' : 'text'}
          inputMode={node.type === 'number' ? 'numeric' : undefined}
          min={node.min}
          max={node.max}
          step={node.type === 'number' ? 1 : undefined}
          value={text}
          maxLength={node.type === 'number' ? undefined : node.maxLength}
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(path, event.target.value)}
          className="mt-2 min-h-11 w-full rounded-input border border-line bg-surface px-3 text-sm text-ink"
        />
      )}

      <Help
        id={helpId}
        error={error}
        help={
          node.help ??
          (node.type === 'number'
            ? `Whole number${node.min !== undefined ? `, minimum ${node.min}` : ''}${
                node.max !== undefined ? `, maximum ${node.max}` : ''
              }.`
            : `Max ${node.maxLength ?? '—'} characters.`)
        }
      />
    </div>
  );
}

let mediaCache: Promise<MediaOption[]> | null = null;

function loadMedia(): Promise<MediaOption[]> {
  mediaCache ??= listMediaAction().catch(() => {
    mediaCache = null;
    return [];
  });
  return mediaCache;
}

function ImageControl({
  node,
  path,
  value,
  error,
  onChange,
  idBase,
}: {
  node: EditScalar;
  path: string;
  value: unknown;
  error?: string;
  onChange: Change;
  idBase: string;
}) {
  const id = `${idBase}-${path}`;
  const helpId = `${id}-help`;
  const [media, setMedia] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [alt, setAlt] = useState('');

  useEffect(() => {
    let cancelled = false;
    void loadMedia().then((items) => {
      if (!cancelled) {
        setMedia(items);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const selected = media.find((item) => String(item.id) === String(value));
  const selectedId = selected ? String(selected.id) : '';

  async function upload(file: File) {
    if (!alt.trim()) {
      setUploadError(messages.edit.altRequired);
      return;
    }

    setUploading(true);
    setUploadError(null);
    const body = new FormData();
    body.set('file', file);
    body.set('alt', alt.trim());

    try {
      // The editor's own endpoint, not Payload's CSRF-guarded REST route.
      const response = await fetch('/api/edit-media', { method: 'POST', body });
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        item?: MediaOption;
        message?: string;
      } | null;
      if (!response.ok || !result?.ok || !result.item) {
        setUploadError(result?.message ?? messages.edit.uploadFailed);
        return;
      }

      mediaCache = null;
      const items = await loadMedia();
      // Fall back to the created document when the refreshed list lags behind.
      setMedia(
        items.some((item) => String(item.id) === String(result.item?.id))
          ? items
          : [result.item, ...items],
      );
      onChange(path, String(result.item.id));
      setAlt('');
    } catch {
      setUploadError(messages.edit.uploadFailed);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p id={`${id}-label`} className="text-sm font-medium text-ink">
          {node.label}
          {node.required ? <span className="text-ink-muted"> *</span> : null}
        </p>
        <p className="min-w-0 truncate text-xs text-ink-muted">
          {selected ? selected.alt || `#${selected.id}` : messages.edit.noImage}
        </p>
      </div>

      {/* Thumbnail grid: the editor sees every image while choosing, not just
          the selected one. Radio inputs keep it keyboard accessible. */}
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={helpId}
        aria-invalid={Boolean(error)}
        className="mt-2 max-h-72 min-w-0 overflow-x-hidden overflow-y-auto rounded-input border border-line p-2"
      >
        {loading ? (
          <p className="p-2 text-xs text-ink-muted">{messages.edit.loadingImages}</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            <label
              className={`flex min-w-0 cursor-pointer flex-col gap-1 rounded-input border p-1 text-center text-xs text-ink-muted transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ${
                selectedId === ''
                  ? 'border-brand-primary ring-1 ring-brand-primary'
                  : 'border-line hover:border-brand-primary/60'
              }`}
            >
              <input
                type="radio"
                name={`${id}-image`}
                value=""
                checked={selectedId === ''}
                onChange={() => onChange(path, null)}
                className="sr-only"
              />
              <span className="grid aspect-[4/3] place-items-center rounded-[2px] bg-surface-alt px-1">
                {messages.edit.noImage}
              </span>
            </label>

            {media.map((item) => {
              const checked = selectedId === String(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex min-w-0 cursor-pointer flex-col gap-1 rounded-input border p-1 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus ${
                    checked
                      ? 'border-brand-primary bg-brand-primary/5 ring-1 ring-brand-primary'
                      : 'border-line hover:border-brand-primary/60'
                  }`}
                  title={item.alt || `#${item.id}`}
                >
                  <input
                    type="radio"
                    name={`${id}-image`}
                    value={String(item.id)}
                    checked={checked}
                    onChange={() => onChange(path, String(item.id))}
                    className="sr-only"
                  />
                  {item.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element -- media URLs come from the CMS
                    <img
                      src={item.thumb}
                      alt={item.alt}
                      loading="lazy"
                      className="aspect-[4/3] w-full rounded-[2px] bg-surface-alt object-cover"
                    />
                  ) : (
                    <span className="grid aspect-[4/3] place-items-center rounded-[2px] bg-surface-alt px-1 text-[0.65rem] text-ink-muted">
                      {item.alt || `#${item.id}`}
                    </span>
                  )}
                  <span className="line-clamp-2 min-w-0 px-0.5 text-[0.65rem] leading-tight text-ink-muted">
                    {item.alt || `#${item.id}`}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-3 rounded-input border border-dashed border-line p-3">
        <label htmlFor={`${id}-alt`} className="text-xs font-medium text-ink">
          {messages.edit.altText}
        </label>
        <input
          id={`${id}-alt`}
          value={alt}
          maxLength={MEDIA_LIMITS.altMaxLength}
          onChange={(event) => setAlt(event.target.value)}
          className="mt-1 min-h-11 w-full rounded-input border border-line bg-surface px-3 text-sm text-ink"
        />
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          disabled={uploading}
          aria-label={messages.edit.uploadImage}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = '';
          }}
          className="mt-2 block w-full min-w-0 max-w-full text-xs text-ink-muted"
        />
        <p className="mt-1 text-xs text-ink-muted">
          {uploading ? messages.edit.uploading : messages.edit.uploadHint}
        </p>
      </div>

      <Help
        id={helpId}
        error={error ?? uploadError ?? undefined}
        help={node.help ?? messages.edit.imageHelp}
      />
    </div>
  );
}

function GroupControl({
  node,
  path,
  value,
  errors,
  onChange,
  idBase,
  blockType,
}: {
  node: EditGroup;
  path: string;
  value: unknown;
  errors: Record<string, string>;
  onChange: Change;
  idBase: string;
  blockType?: string;
}) {
  const groupValue =
    value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};

  return (
    <fieldset className="rounded-input border border-line p-3">
      <legend className="px-1 text-sm font-medium text-ink">
        {node.label}
        {node.required ? <span className="text-ink-muted"> *</span> : null}
      </legend>
      <div className="space-y-4">
        <FieldList
          nodes={node.fields}
          values={groupValue}
          errors={errors}
          path={path}
          onChange={onChange}
          idBase={idBase}
          blockType={blockType}
        />
      </div>
    </fieldset>
  );
}

function ArrayControl({
  node,
  path,
  value,
  errors,
  onChange,
  idBase,
  blockType,
}: {
  node: EditArray;
  path: string;
  value: unknown;
  errors: Record<string, string>;
  onChange: Change;
  idBase: string;
  blockType?: string;
}) {
  const items = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
  const atMax = items.length >= node.maxRows;
  const atMin = items.length <= node.minRows;

  function replace(next: Record<string, unknown>[]) {
    onChange(path, next);
  }

  return (
    <div className="rounded-input border border-line p-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium text-ink">{node.label}</p>
        <p className="text-xs tabular-nums text-ink-muted">
          {items.length} / {node.maxRows}
        </p>
      </div>
      {errors[path] ? <p className="mt-1 text-xs text-red-700">{errors[path]}</p> : null}

      <div className="mt-3 space-y-3">
        {items.map((item, index) => {
          const rowPath = `${path}.${index}`;
          return (
            <fieldset
              key={typeof item.id === 'string' ? item.id : rowPath}
              className="rounded-input border border-line p-3"
            >
              <legend className="px-1 text-xs font-medium text-ink-muted">
                {node.label} {index + 1}
              </legend>
              <div className="space-y-4">
                <FieldList
                  nodes={node.fields}
                  values={item}
                  errors={errors}
                  path={rowPath}
                  onChange={onChange}
                  idBase={idBase}
                  blockType={blockType}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => {
                    const next = [...items];
                    [next[index - 1], next[index]] = [next[index], next[index - 1]];
                    replace(next);
                  }}
                  className="inline-flex min-h-11 items-center rounded-input border border-line px-3 text-xs font-medium text-ink hover:border-brand-primary disabled:opacity-40"
                >
                  {messages.edit.moveUp}
                </button>
                <button
                  type="button"
                  disabled={index === items.length - 1}
                  onClick={() => {
                    const next = [...items];
                    [next[index], next[index + 1]] = [next[index + 1], next[index]];
                    replace(next);
                  }}
                  className="inline-flex min-h-11 items-center rounded-input border border-line px-3 text-xs font-medium text-ink hover:border-brand-primary disabled:opacity-40"
                >
                  {messages.edit.moveDown}
                </button>
                <button
                  type="button"
                  disabled={atMin}
                  title={atMin ? messages.edit.minimumReached : undefined}
                  onClick={() => replace(items.filter((_, position) => position !== index))}
                  className="inline-flex min-h-11 items-center rounded-input border border-line px-3 text-xs font-medium text-red-700 hover:border-red-700 disabled:opacity-40"
                >
                  {messages.edit.remove}
                </button>
              </div>
            </fieldset>
          );
        })}
      </div>

      <button
        type="button"
        disabled={atMax}
        title={atMax ? messages.edit.limitReached : undefined}
        onClick={() => replace([...items, defaultsFor(node.fields)])}
        className="mt-3 inline-flex min-h-11 items-center rounded-input border border-line px-3 text-sm font-medium text-ink hover:border-brand-primary disabled:opacity-40"
      >
        {atMax ? messages.edit.limitReached : `${messages.edit.add} ${node.label}`}
      </button>
      <p className="mt-1 text-xs text-ink-muted">
        {messages.edit.itemsBetween
          .replace('{min}', String(node.minRows))
          .replace('{max}', String(node.maxRows))}
      </p>
    </div>
  );
}

export function FieldList({
  nodes,
  values,
  errors,
  path,
  onChange,
  idBase,
  blockType,
}: {
  nodes: EditNode[];
  values: Record<string, unknown>;
  errors: Record<string, string>;
  path: string;
  onChange: Change;
  idBase: string;
  blockType?: string;
}) {
  return (
    <>
      {nodes.map((node) => {
        const nodePath = pathFor(path, node.name);
        const value = values[node.name] ?? getAtPath(values, node.name);

        if (node.type === 'array') {
          return (
            <ArrayControl
              key={nodePath}
              node={node}
              path={nodePath}
              value={value}
              errors={errors}
              onChange={onChange}
              idBase={idBase}
              blockType={blockType}
            />
          );
        }

        if (node.type === 'group') {
          return (
            <GroupControl
              key={nodePath}
              node={node}
              path={nodePath}
              value={value}
              errors={errors}
              onChange={onChange}
              idBase={idBase}
              blockType={blockType}
            />
          );
        }

        return (
          <ScalarControl
            key={nodePath}
            node={node}
            path={nodePath}
            value={value}
            error={errors[nodePath]}
            onChange={onChange}
            idBase={idBase}
            blockType={blockType}
          />
        );
      })}
    </>
  );
}

export function EditFields({
  schema,
  values,
  errors,
  onChange,
  blockType,
}: {
  schema: EditNode[];
  values: Record<string, unknown>;
  errors: Record<string, string>;
  onChange: Change;
  blockType?: string;
}) {
  const idBase = useId();
  return (
    <FieldList
      nodes={schema}
      values={values}
      errors={errors}
      path=""
      onChange={onChange}
      idBase={idBase}
      blockType={blockType}
    />
  );
}
