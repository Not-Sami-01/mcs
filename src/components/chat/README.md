# components/chat

## Overview

Live-chat launcher for Tawk.to or Crisp. The provider script loads only when a visitor asks for chat.

## Interface

- `ChatWidget({ whatsappHref, chatHours, timezone })` — renders a launcher when a provider and widget id are configured [`ChatWidget.tsx:ChatWidget`].

## Invariants

- No provider script is fetched until the launcher is clicked [`ChatWidget.tsx:ChatWidget`].
- Outside saved chat hours, when the provider reports offline, when the script times out (8 s) or fails, the click opens WhatsApp instead [`ChatWidget.tsx:ChatWidget`].
- An unknown provider status is treated as online, not offline [`ChatWidget.tsx:providerStatus`].
- With no configured provider/id the component renders nothing [`ChatWidget.tsx:ChatWidget`].

## Side Effects

- Injects a third-party script into `document.head`.
- Opens the WhatsApp link in a new tab and emits `chat_open` / `whatsapp_click` analytics events.

## Verification

- Run: `pnpm test`
