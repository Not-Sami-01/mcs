'use client';

import Script from 'next/script';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { PROPERTY_TYPES, type LeadType } from '@/leads/options';
import { messages } from '@/messages';

/**
 * The public contact, quote and inspection form (CP-6.2, docs/CONTENT.md §7.5).
 *
 * Short by design. It submits to `POST /api/public/leads`; with JavaScript the
 * result is shown inline without losing the typed values, and without it the
 * same form posts normally and the route answers with a plain HTML page.
 */

type FieldErrors = Record<string, string>;

const copy = messages.forms;

const inputClass =
  'mt-1.5 min-h-11 w-full rounded-input border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-muted/70';
const labelClass = 'block text-sm font-medium text-ink';
const hintClass = 'mt-1 text-xs text-ink-muted';
const errorClass = 'mt-1 text-xs font-medium text-danger';

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: { sitekey: string; theme?: 'light' | 'dark' | 'auto'; callback?: () => void },
      ) => string;
      getResponse: (widgetId?: string) => string | undefined;
      reset: (widgetId?: string) => void;
    };
  }
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className={hintClass}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className={errorClass}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function LeadForm({
  type,
  pagePath,
}: {
  type: LeadType;
  /** Sent as `sourcePath` so staff know which page the enquiry came from. */
  pagePath: string;
}) {
  const uid = useId();
  const id = (field: string) => `${uid}-${field}`;
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const alertRef = useRef<HTMLDivElement>(null);

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldErrors>({});

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey || !widgetRef.current || widgetId.current || !window.turnstile) return;

    widgetId.current = window.turnstile.render(widgetRef.current, {
      sitekey: siteKey,
      theme: 'light',
    });
  }, [siteKey]);

  useEffect(() => {
    if (message) alertRef.current?.focus();
  }, [message]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    setSending(true);
    setMessage(null);
    setFields({});

    const data = new FormData(form);
    const body: Record<string, unknown> = {
      type,
      name: data.get('name'),
      phone: data.get('phone'),
      email: data.get('email') || undefined,
      city: data.get('city') || undefined,
      area: data.get('area') || undefined,
      propertyType: data.get('propertyType') || undefined,
      pestType: data.get('pestType') || undefined,
      preferredTime: data.get('preferredTime') || undefined,
      message: data.get('message') || undefined,
      consent: data.get('consent') === 'true',
      sourcePath: pagePath || undefined,
      website: data.get('website') || undefined,
      turnstileToken: widgetId.current
        ? window.turnstile?.getResponse(widgetId.current)
        : undefined,
    };

    try {
      const response = await fetch('/api/public/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: { message?: string; fields?: FieldErrors };
      };

      if (response.ok && result.ok) {
        setSent(true);
        return;
      }

      setMessage(result.error?.message ?? copy.errorBody);
      setFields(result.error?.fields ?? {});
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
    } catch {
      setMessage(copy.errorBody);
      if (widgetId.current) window.turnstile?.reset(widgetId.current);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div role="status" className="rounded-panel border border-line bg-surface p-7 md:p-10">
        <h3 className="content-text text-2xl text-ink">{copy.successTitle}</h3>
        <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-muted">{copy.successBody}</p>
      </div>
    );
  }

  const describedBy = (field: string) => (fields[field] ? `${id(field)}-error` : undefined);

  return (
    <form
      action="/api/public/leads"
      method="post"
      onSubmit={handleSubmit}
      className="rounded-panel border border-line bg-surface p-6 md:p-9"
    >
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="sourcePath" value={pagePath} />

      {/* Honeypot: hidden from people, tempting to bots (docs/API.md §3). */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={id('website')}>{copy.website}</label>
        <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {message ? (
        <div
          ref={alertRef}
          tabIndex={-1}
          role="alert"
          className="mb-6 rounded-input border border-danger/40 bg-danger/5 p-4 text-sm text-danger"
        >
          <p className="font-medium">{copy.errorTitle}</p>
          <p className="mt-1">{message}</p>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={id('name')} label={copy.name} error={fields.name}>
          <input
            id={id('name')}
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            className={inputClass}
            aria-invalid={Boolean(fields.name)}
            aria-describedby={describedBy('name')}
          />
        </Field>

        <Field id={id('phone')} label={copy.phone} error={fields.phone} hint={copy.phoneHint}>
          <input
            id={id('phone')}
            name="phone"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            maxLength={40}
            className={inputClass}
            aria-invalid={Boolean(fields.phone)}
            aria-describedby={fields.phone ? `${id('phone')}-error` : `${id('phone')}-hint`}
          />
        </Field>

        {type !== 'inspection' ? (
          <Field id={id('email')} label={copy.email} error={fields.email}>
            <input
              id={id('email')}
              name="email"
              type="email"
              maxLength={254}
              autoComplete="email"
              className={inputClass}
              aria-invalid={Boolean(fields.email)}
              aria-describedby={describedBy('email')}
            />
          </Field>
        ) : null}

        {type !== 'contact' ? (
          <Field id={id('city')} label={copy.city} error={fields.city}>
            <input
              id={id('city')}
              name="city"
              type="text"
              required
              maxLength={60}
              autoComplete="address-level2"
              className={inputClass}
              aria-invalid={Boolean(fields.city)}
              aria-describedby={describedBy('city')}
            />
          </Field>
        ) : null}

        {type === 'inspection' ? (
          <Field id={id('area')} label={copy.area} error={fields.area}>
            <input
              id={id('area')}
              name="area"
              type="text"
              required
              maxLength={100}
              autoComplete="address-level3"
              className={inputClass}
              aria-invalid={Boolean(fields.area)}
              aria-describedby={describedBy('area')}
            />
          </Field>
        ) : null}

        {type === 'quote' ? (
          <Field id={id('propertyType')} label={copy.propertyType} error={fields.propertyType}>
            <select
              id={id('propertyType')}
              name="propertyType"
              required
              defaultValue=""
              className={inputClass}
              aria-invalid={Boolean(fields.propertyType)}
              aria-describedby={describedBy('propertyType')}
            >
              <option value="" disabled>
                {copy.choose}
              </option>
              {PROPERTY_TYPES.map((property) => (
                <option key={property} value={property}>
                  {copy.propertyTypes[property]}
                </option>
              ))}
            </select>
          </Field>
        ) : null}

        {type !== 'contact' ? (
          <Field id={id('pestType')} label={copy.pestType} error={fields.pestType}>
            <input
              id={id('pestType')}
              name="pestType"
              type="text"
              maxLength={100}
              className={inputClass}
              aria-invalid={Boolean(fields.pestType)}
              aria-describedby={describedBy('pestType')}
            />
          </Field>
        ) : null}

        {type === 'inspection' ? (
          <Field id={id('preferredTime')} label={copy.preferredTime} error={fields.preferredTime}>
            <input
              id={id('preferredTime')}
              name="preferredTime"
              type="text"
              maxLength={40}
              className={inputClass}
              aria-invalid={Boolean(fields.preferredTime)}
              aria-describedby={describedBy('preferredTime')}
            />
          </Field>
        ) : null}

        <div className="sm:col-span-2">
          <Field id={id('message')} label={copy.message} error={fields.message}>
            <textarea
              id={id('message')}
              name="message"
              rows={4}
              required={type !== 'inspection'}
              maxLength={1000}
              className={inputClass}
              aria-invalid={Boolean(fields.message)}
              aria-describedby={describedBy('message')}
            />
          </Field>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-3">
        <input
          id={id('consent')}
          name="consent"
          type="checkbox"
          value="true"
          required
          className="mt-1 h-4 w-4 accent-brand-primary"
          aria-invalid={Boolean(fields.consent)}
          aria-describedby={describedBy('consent')}
        />
        <div>
          <label htmlFor={id('consent')} className="text-sm text-ink">
            {copy.consent}
          </label>
          {fields.consent ? (
            <p id={`${id('consent')}-error`} className={errorClass}>
              {fields.consent}
            </p>
          ) : null}
        </div>
      </div>

      {siteKey ? (
        <>
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
            strategy="afterInteractive"
            onLoad={() => {
              if (!widgetRef.current || widgetId.current || !window.turnstile) return;
              widgetId.current = window.turnstile.render(widgetRef.current, {
                sitekey: siteKey,
                theme: 'light',
              });
            }}
          />
          <div ref={widgetRef} className="mt-6" />
        </>
      ) : null}

      <button
        type="submit"
        disabled={sending}
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-input bg-brand-primary px-6 text-sm font-medium text-brand-primary-contrast transition-colors hover:bg-brand-deep disabled:opacity-60"
      >
        {sending ? copy.sending : copy.submit}
      </button>
    </form>
  );
}
