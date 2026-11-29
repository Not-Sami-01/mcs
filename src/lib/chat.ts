/**
 * Live chat configuration and opening hours (CP-6.4, docs/CONTENT.md §9).
 *
 * The provider and its public id come from the environment
 * (`NEXT_PUBLIC_CHAT_PROVIDER`, `NEXT_PUBLIC_CHAT_ID`); the hours staff type
 * into Site Settings → Live chat are display text, so only an explicit
 * `HH:MM–HH:MM` range is interpreted. Anything else counts as "open", because
 * a misread value must never hide the chat from a visitor.
 */

export type ChatProvider = 'tawk' | 'crisp';

export type ChatHours = { open: number; close: number };

const VALID_TIME = (hour: number, minute: number) =>
  hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59;

export function parseChatHours(text: string | null | undefined): ChatHours | null {
  const match = (text ?? '').match(
    /\b(\d{1,2})[:.](\d{2})\s*(?:-|–|—|to)\s*(\d{1,2})[:.](\d{2})\b/i,
  );
  if (!match) return null;

  const [, openHour, openMinute, closeHour, closeMinute] = match.map(Number);
  if (!VALID_TIME(openHour, openMinute) || !VALID_TIME(closeHour, closeMinute)) {
    return null;
  }

  return { open: openHour * 60 + openMinute, close: closeHour * 60 + closeMinute };
}

/** Minutes since midnight in the given timezone, or null if it is unknown. */
export function zonedMinutes(now: Date, timezone: string): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const hour = Number(parts.find((part) => part.type === 'hour')?.value);
    const minute = Number(parts.find((part) => part.type === 'minute')?.value);
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;

    return (hour % 24) * 60 + minute;
  } catch {
    return null;
  }
}

/**
 * True when chat should be offered. An unreadable range or timezone stays
 * open; an overnight range (for example 20:00–02:00) is handled.
 */
export function isChatOpen({
  hours,
  timezone,
  now = new Date(),
}: {
  hours: string | null | undefined;
  timezone: string;
  now?: Date;
}): boolean {
  const range = parseChatHours(hours);
  if (!range) return true;

  const minutes = zonedMinutes(now, timezone);
  if (minutes === null) return true;

  if (range.open === range.close) return true;
  if (range.open < range.close) return minutes >= range.open && minutes < range.close;
  return minutes >= range.open || minutes < range.close;
}

/** The provider configured for this build, or null when chat is off. */
export function chatProvider(): ChatProvider | null {
  const provider = process.env.NEXT_PUBLIC_CHAT_PROVIDER?.trim().toLowerCase();
  if (provider === 'tawk' || provider === 'crisp') return provider;
  // Chatwoot needs a base URL; until one is configured the WhatsApp fallback
  // handles visitors (docs/DECISIONS.md Q11).
  return null;
}

export function chatWidgetId(): string | null {
  return process.env.NEXT_PUBLIC_CHAT_ID?.trim() || null;
}
