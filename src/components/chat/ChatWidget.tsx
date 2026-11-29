'use client';

import { MessageCircle } from 'lucide-react';
import { useState } from 'react';

import { trackEvent } from '@/lib/analytics';
import { chatProvider, chatWidgetId, isChatOpen, type ChatProvider } from '@/lib/chat';
import { messages } from '@/messages';

/**
 * Live chat launcher (CP-6.4, docs/CONTENT.md §9).
 *
 * The provider's script is only fetched when a visitor asks for chat, never on
 * load. When chat is configured but closed (outside the saved chat hours) or
 * the provider reports nobody online, or the script cannot load, the click
 * goes to WhatsApp instead, so a visitor never hits a dead end.
 */

type Tawk = {
  maximize?: () => void;
  getStatus?: () => string;
};

type Crisp = {
  is?: (key: string) => boolean | undefined;
  push?: (entry: unknown[]) => void;
};

declare global {
  interface Window {
    Tawk_API?: Tawk;
    Tawk_LoadStart?: Date;
    $crisp?: Crisp & unknown[];
    CRISP_WEBSITE_ID?: string;
  }
}

const SCRIPT_TIMEOUT_MS = 8_000;

function loadScript(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(ok);
    };
    const timer = window.setTimeout(() => finish(false), SCRIPT_TIMEOUT_MS);

    script.src = src;
    script.async = true;
    script.onload = () => finish(true);
    script.onerror = () => finish(false);
    document.head.appendChild(script);
  });
}

async function loadProvider(provider: ChatProvider, id: string): Promise<boolean> {
  if (provider === 'tawk') {
    window.Tawk_API = window.Tawk_API ?? {};
    window.Tawk_LoadStart = new Date();
    return loadScript(`https://embed.tawk.to/${encodeURIComponent(id)}/default`);
  }

  window.$crisp = (window.$crisp as Crisp & unknown[]) ?? ([] as unknown as Crisp & unknown[]);
  window.CRISP_WEBSITE_ID = id;
  return loadScript(`https://client.crisp.chat/layout/boilerplate/${encodeURIComponent(id)}`);
}

/** 'offline' only when the provider says so; anything unknown stays online. */
function providerStatus(provider: ChatProvider): 'online' | 'offline' | 'unknown' {
  try {
    if (provider === 'tawk') {
      const status = window.Tawk_API?.getStatus?.();
      return status === 'offline' ? 'offline' : status ? 'online' : 'unknown';
    }

    const crisp = window.$crisp;
    if (typeof crisp?.is === 'function') {
      return crisp.is('chat:online') === false ? 'offline' : 'online';
    }
  } catch {
    // A provider API change must not break the button.
  }

  return 'unknown';
}

function openProvider(provider: ChatProvider): void {
  try {
    if (provider === 'tawk') {
      window.Tawk_API?.maximize?.();
      return;
    }
    window.$crisp?.push?.(['do', 'chat:open']);
  } catch {
    // The WhatsApp fallback is offered on the next click.
  }
}

export function ChatWidget({
  whatsappHref,
  chatHours,
  timezone,
}: {
  whatsappHref: string | null;
  chatHours: string | null;
  timezone: string;
}) {
  const provider = chatProvider();
  const widgetId = chatWidgetId();
  const [opening, setOpening] = useState(false);

  if (!provider || !widgetId) return null;

  // Narrowed once so the handlers below keep the non-null types.
  const activeProvider: ChatProvider = provider;
  const activeId: string = widgetId;

  function fallBack() {
    if (!whatsappHref) return;
    trackEvent('whatsapp_click', {
      location: 'chat_fallback',
      page_path: window.location.pathname,
    });
    window.open(whatsappHref, '_blank', 'noopener,noreferrer');
  }

  async function handleClick() {
    if (opening) return;

    if (!isChatOpen({ hours: chatHours, timezone })) {
      fallBack();
      return;
    }

    setOpening(true);
    const loaded = await loadProvider(activeProvider, activeId);
    setOpening(false);

    if (!loaded || providerStatus(activeProvider) === 'offline') {
      fallBack();
      return;
    }

    openProvider(activeProvider);
    trackEvent('chat_open', { provider: activeProvider });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={messages.chat.open}
      title={messages.chat.open}
      className="fixed end-6 bottom-20 z-40 inline-flex h-12 w-12 items-center justify-center rounded-input border border-line bg-surface text-ink shadow-card transition-colors hover:border-brand-primary hover:text-brand-primary lg:bottom-24"
    >
      <MessageCircle aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
    </button>
  );
}
