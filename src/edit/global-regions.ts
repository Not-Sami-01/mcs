import type { Field } from 'payload';

import { Navigation } from '@/globals/Navigation';
import { SiteSettings } from '@/globals/SiteSettings';
import { getInitialValues, toEditNodes, type EditNode } from './registry';

/**
 * Global regions editable from the staff bar (CP-4.2). Only fields an Editor
 * may change are exposed: the sensitive `site-settings` fields (chat, alert
 * recipients, retention) stay admin-panel only, enforced by field access.
 */
const REGIONS = {
  navigation: {
    slug: 'navigation',
    label: 'Menu and footer',
    fields: ['headerItems', 'headerButtons', 'footerColumns', 'legalLinks'],
  },
  contact: {
    slug: 'site-settings',
    label: 'Contact details',
    fields: ['companyName', 'phones', 'whatsappNumber', 'email', 'address', 'workingHours'],
  },
  theme: {
    slug: 'site-settings',
    label: 'Theme',
    fields: ['branding'],
  },
} as const;

export type GlobalRegionKey = keyof typeof REGIONS;
export const GLOBAL_REGION_KEYS = Object.keys(REGIONS) as GlobalRegionKey[];

function configFields(slug: string): Field[] {
  const config = slug === 'navigation' ? Navigation : SiteSettings;
  return config.fields as Field[];
}

/** Only these branding fields belong in the inline Theme panel. */
const THEME_BRANDING_FIELDS = new Set(['preset', 'colors']);

function regionFields(key: GlobalRegionKey): Field[] {
  const config = REGIONS[key];
  const byName = new Map(
    configFields(config.slug).flatMap((field) =>
      'name' in field && typeof field.name === 'string' ? [[field.name, field] as const] : [],
    ),
  );

  const fields = config.fields.flatMap((name) => {
    const field = byName.get(name);
    return field ? [field] : [];
  });

  if (key !== 'theme') return fields;

  // The Theme panel edits the choice and the custom colours; logos and
  // favicon stay in the admin panel so this box stays about colour.
  return fields.map((field) =>
    field.type === 'group' && 'name' in field && field.name === 'branding'
      ? {
          ...field,
          fields: (field.fields as Field[]).filter((child) =>
            'name' in child && typeof child.name === 'string'
              ? THEME_BRANDING_FIELDS.has(child.name)
              : false,
          ),
        }
      : field,
  );
}

export function getGlobalSchema(key: GlobalRegionKey): EditNode[] {
  return toEditNodes(regionFields(key));
}

export function getGlobalRegion(key: GlobalRegionKey) {
  return { slug: REGIONS[key].slug, label: REGIONS[key].label };
}

export function getGlobalInitialValues(
  key: GlobalRegionKey,
  doc: Record<string, unknown>,
): Record<string, unknown> {
  return getInitialValues(getGlobalSchema(key), doc);
}
