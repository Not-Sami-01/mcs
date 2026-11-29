'use client';

import Script from 'next/script';
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { COUNT_LIMITS } from '@/cms/limits';
import { PROPERTY_TYPES, type LeadType } from '@/leads/options';
import { trackEvent } from '@/lib/analytics';
import { basketLeadItems } from '@/lib/quote-basket';
import { messages } from '@/messages';
import { resizePhoto } from '@/photos/client-resize';
import { QuoteBasketPanel } from '../quote/QuoteBasketPanel';
import { useQuoteBasket } from '../quote/useQuoteBasket';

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
        options: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback?: (token: string) => void;
        },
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
  const [notice, setNotice] = useState<string | null>(null);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  // Only the quote form shows it, but the hook must always run.
  const basket = useQuoteBasket();

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const maxPhotos = COUNT_LIMITS.leadPhotos.max;
  // A Turnstile token is single-use, so the photo upload consumes one and the
  // lead request waits for the widget's next token.
  const tokenResolver = useRef<((token?: string) => void) | null>(null);

  function renderWidget() {
    if (!siteKey || !widgetRef.current || widgetId.current || !window.turnstile) return;

    widgetId.current = window.turnstile.render(widgetRef.current, {
      sitekey: siteKey,
      theme: 'light',
      callback: (token: string) => {
        const resolve = tokenResolver.current;
        tokenResolver.current = null;
        resolve?.(token);
      },
    });
  }

  function currentToken(): string | undefined {
    return widgetId.current ? window.turnstile?.getResponse(widgetId.current) : undefined;
  }

  function refreshToken(): Promise<string | undefined> {
    const widget = widgetId.current;
    if (!widget || !window.turnstile) return Promise.resolve(undefined);

    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        tokenResolver.current = null;
        resolve(undefined);
      }, 15_000);

      tokenResolver.current = (token) => {
        window.clearTimeout(timer);
        resolve(token);
      };

      window.turnstile?.reset(widget);
    });
  }

  useEffect(() => {
    renderWidget();
    // Only the site key decides whether a widget exists.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setNotice(null);

    let photoToken: string | undefined;

    if (type === 'inspection' && photoFiles.length > 0) {
      try {
        // Resize in the browser, then upload before the form so the server can
        // strip location data and encrypt each photo (CP-6.3).
        const resized = (await Promise.all(photoFiles.map((file) => resizePhoto(file)))).filter(
          (blob): blob is Blob => Boolean(blob),
        );

        if (resized.length === 0) {
          setNotice(copy.photosFailed);
        } else {
          const upload = new FormData();
          resized.forEach((blob, index) => {
            upload.append(
              'photos',
              new File([blob], `photo-${index + 1}.jpg`, { type: 'image/jpeg' }),
            );
          });

          const uploadToken = currentToken();
          if (uploadToken) upload.append('cf-turnstile-response', uploadToken);

          const uploadResponse = await fetch('/api/public/leads/photos', {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: upload,
          });
          const uploadResult = (await uploadResponse.json().catch(() => ({}))) as {
            photoToken?: string;
          };

          if (uploadResponse.ok && uploadResult.photoToken) {
            photoToken = uploadResult.photoToken;
          } else {
            setNotice(copy.photosFailed);
          }
        }
      } catch {
        setNotice(copy.photosFailed);
      }
    }

    // Sending photos used up the Turnstile token; wait for the next one. A
    // failed photo upload must never block the enquiry itself.
    const turnstileToken = photoToken ? await refreshToken() : currentToken();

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
      ...(type === 'quote' && basket.items.length > 0
        ? { items: basketLeadItems(basket.items) }
        : {}),
      photoToken,
      turnstileToken,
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
        trackEvent('form_submit', { form_type: type, page_path: pagePath });
        trackEvent('generate_lead', { form_type: type, page_path: pagePath });
        if (type === 'quote') basket.clear();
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
        {notice ? <p className="mt-2 max-w-xl text-sm text-ink-muted">{notice}</p> : null}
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

      {type === 'quote' ? (
        <QuoteBasketPanel
          items={basket.items}
          onQuantity={basket.setQuantity}
          onRemove={basket.remove}
          onClear={basket.clear}
        />
      ) : null}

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

        {type === 'inspection' ? (
          <div className="sm:col-span-2">
            <Field id={id('photos')} label={copy.photos} hint={copy.photosHint}>
              <input
                id={id('photos')}
                name="photos"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  setPhotoFiles(Array.from(event.currentTarget.files ?? []).slice(0, maxPhotos));
                  setNotice(null);
                }}
                className="mt-1.5 block w-full text-sm text-ink-muted file:mr-3 file:min-h-11 file:rounded-input file:border-0 file:bg-brand-primary file:px-4 file:text-sm file:font-medium file:text-brand-primary-contrast"
              />
            </Field>
          </div>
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
            onLoad={renderWidget}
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
