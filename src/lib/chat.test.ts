import { describe, expect, it } from 'vitest';

import { isChatOpen, parseChatHours, zonedMinutes } from './chat';

const at = (iso: string) => new Date(iso);

describe('parseChatHours', () => {
  it('reads a plain 24-hour range', () => {
    expect(parseChatHours('09:00-18:00')).toEqual({ open: 540, close: 1080 });
    expect(parseChatHours('9:30 to 17:15')).toEqual({ open: 570, close: 1035 });
    expect(parseChatHours('Mon–Sat 10.00–19.00')).toEqual({ open: 600, close: 1140 });
  });

  it('returns null for free text without a range', () => {
    expect(parseChatHours('Weekdays, when staff are free')).toBeNull();
    expect(parseChatHours('')).toBeNull();
    expect(parseChatHours(null)).toBeNull();
    expect(parseChatHours('25:00-26:00')).toBeNull();
  });
});

describe('zonedMinutes', () => {
  it('converts an instant into the configured timezone', () => {
    expect(zonedMinutes(at('2026-11-29T10:00:00Z'), 'UTC')).toBe(600);
    expect(zonedMinutes(at('2026-11-29T10:00:00Z'), 'Asia/Karachi')).toBe(900);
    expect(zonedMinutes(at('2026-11-29T10:00:00Z'), 'Not/AZone')).toBeNull();
  });
});

describe('isChatOpen', () => {
  const timezone = 'UTC';

  it('is open inside the saved range and closed outside it', () => {
    expect(isChatOpen({ hours: '09:00-18:00', timezone, now: at('2026-11-29T08:59:00Z') })).toBe(
      false,
    );
    expect(isChatOpen({ hours: '09:00-18:00', timezone, now: at('2026-11-29T09:00:00Z') })).toBe(
      true,
    );
    expect(isChatOpen({ hours: '09:00-18:00', timezone, now: at('2026-11-29T17:59:00Z') })).toBe(
      true,
    );
    expect(isChatOpen({ hours: '09:00-18:00', timezone, now: at('2026-11-29T18:00:00Z') })).toBe(
      false,
    );
  });

  it('handles an overnight range', () => {
    expect(isChatOpen({ hours: '20:00-02:00', timezone, now: at('2026-11-29T23:00:00Z') })).toBe(
      true,
    );
    expect(isChatOpen({ hours: '20:00-02:00', timezone, now: at('2026-11-29T01:00:00Z') })).toBe(
      true,
    );
    expect(isChatOpen({ hours: '20:00-02:00', timezone, now: at('2026-11-29T03:00:00Z') })).toBe(
      false,
    );
  });

  it('stays open when the hours cannot be read', () => {
    expect(isChatOpen({ hours: null, timezone })).toBe(true);
    expect(isChatOpen({ hours: 'Whenever we are free', timezone })).toBe(true);
    expect(
      isChatOpen({ hours: '09:00-18:00', timezone: 'Not/AZone', now: at('2026-11-29T03:00:00Z') }),
    ).toBe(true);
  });
});
