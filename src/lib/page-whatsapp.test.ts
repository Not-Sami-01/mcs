import { describe, expect, it } from 'vitest';

import { pageLabel, pageWhatsAppMessage } from './page-whatsapp';

describe('pageLabel', () => {
  it('drops the company suffix from a metadata title', () => {
    expect(pageLabel('Termite gel | Malaysian Care System', 'Malaysian Care System', '/')).toBe(
      'Termite gel',
    );
  });

  it('keeps a title that has no suffix', () => {
    expect(pageLabel('Privacy Policy', 'Malaysian Care System', '/privacy-policy')).toBe(
      'Privacy Policy',
    );
  });

  it('falls back to the path when there is no title', () => {
    expect(pageLabel('', 'Malaysian Care System', '/products')).toBe('/products');
    expect(pageLabel(' | Malaysian Care System', 'Malaysian Care System', '/services')).toBe(
      'Malaysian Care System',
    );
  });
});

describe('pageWhatsAppMessage', () => {
  it('fills the page template with the label and URL', () => {
    const message = pageWhatsAppMessage({
      title: 'Bed bug treatment | Malaysian Care System',
      companyName: 'Malaysian Care System',
      pathname: '/services/bed-bugs',
      origin: 'https://example.com',
      template: 'Hi MCS, I would like help with: {item}. {url}',
    });

    expect(message).toBe(
      'Hi MCS, I would like help with: Bed bug treatment. https://example.com/services/bed-bugs',
    );
  });
});
