import { describe, expect, it } from 'vitest';

import { leadInputSchema, normalizePhone } from './schema';

const base = {
  name: 'Ayesha Khan',
  phone: '0300 1234567',
  consent: true,
};

describe('normalizePhone', () => {
  it('turns a local mobile number into +92 form', () => {
    expect(normalizePhone('0300 1234567')).toBe('+923001234567');
    expect(normalizePhone('(042) 357-1234')).toBe('+92423571234');
    expect(normalizePhone('0092 300 1234567')).toBe('+923001234567');
    expect(normalizePhone('923001234567')).toBe('+923001234567');
    expect(normalizePhone('+92 300 1234567')).toBe('+923001234567');
  });

  it('rejects letters and numbers that cannot be a phone', () => {
    expect(normalizePhone('call me')).toBeNull();
    expect(normalizePhone('12345')).toBeNull();
  });
});

describe('leadInputSchema', () => {
  it('accepts and normalises a contact message', () => {
    const result = leadInputSchema.safeParse({
      ...base,
      type: 'contact',
      message: 'I have seen termites near the kitchen door.',
      email: '',
      website: '',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.phone).toBe('+923001234567');
      expect(result.data.email).toBeUndefined();
      expect(result.data.type).toBe('contact');
    }
  });

  it('requires the quote fields the form asks for', () => {
    const result = leadInputSchema.safeParse({
      ...base,
      type: 'quote',
      city: 'Lahore',
      message: 'Please quote for two rooms.',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'propertyType')).toBe(true);
    }
  });

  it('requires an area for an inspection', () => {
    const result = leadInputSchema.safeParse({
      ...base,
      type: 'inspection',
      city: 'Lahore',
      pestType: 'Termites',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === 'area')).toBe(true);
    }
  });

  it('accepts a complete inspection and keeps the optional fields', () => {
    const result = leadInputSchema.safeParse({
      ...base,
      type: 'inspection',
      city: 'Lahore',
      area: 'DHA Phase 5',
      pestType: 'Rodents',
      preferredTime: 'Saturday morning',
    });

    expect(result.success).toBe(true);
  });

  it('refuses a submission without consent', () => {
    const result = leadInputSchema.safeParse({
      ...base,
      consent: false,
      type: 'contact',
      message: 'Please call me.',
    });

    expect(result.success).toBe(false);
  });

  it('rejects unknown fields instead of ignoring them', () => {
    const result = leadInputSchema.safeParse({
      ...base,
      type: 'contact',
      message: 'Please call me.',
      leadStatus: 'won',
    });

    expect(result.success).toBe(false);
  });

  it('caps the message and name at the documented limits', () => {
    const longMessage = leadInputSchema.safeParse({
      ...base,
      type: 'contact',
      message: 'x'.repeat(1001),
    });
    const longName = leadInputSchema.safeParse({
      ...base,
      name: 'x'.repeat(81),
      type: 'contact',
      message: 'Hello',
    });

    expect(longMessage.success).toBe(false);
    expect(longName.success).toBe(false);
  });

  it('normalises sub-1000 messages and keeps the honeypot value', () => {
    const result = leadInputSchema.safeParse({
      ...base,
      type: 'contact',
      message: 'Hello',
      website: 'https://spam.example',
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.website).toBe('https://spam.example');
  });

  it('accepts quote basket items and coerces the product id', () => {
    const result = leadInputSchema.safeParse({
      ...base,
      type: 'quote',
      city: 'Lahore',
      propertyType: 'house',
      message: 'Quote please',
      items: [{ product: '7', packLabel: '250 g', quantity: '2' }],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.items).toEqual([{ product: 7, packLabel: '250 g', quantity: 2 }]);
    }
  });

  it('bounds the quote basket at the documented count', () => {
    const result = leadInputSchema.safeParse({
      ...base,
      type: 'quote',
      city: 'Lahore',
      propertyType: 'house',
      message: 'Quote please',
      items: Array.from({ length: 21 }, () => ({ product: 1, quantity: 1 })),
    });

    expect(result.success).toBe(false);
  });
});
