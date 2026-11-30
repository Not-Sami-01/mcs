import type { GlobalConfig } from 'payload';

import {
  canEditContactSettings,
  canEditSensitiveSiteSettings,
  hasRole,
  readPublic,
  writeSiteSettings,
} from '../access/roles';
import { emailField, rows, textField, textareaField } from '../cms/fields';
import { revalidateChromeAfterChange } from '../cms/revalidate-hooks';

/** Defaults mirror the design tokens in `globals.css` (docs/DESIGNS.md §2). */
const COLOR_DEFAULTS = {
  primary: '#0d4a35',
  primaryDeep: '#0a2a1f',
  accent: '#cde36f',
  accentInk: '#1b2f18',
  surface: '#fbfaf4',
  ink: '#16211b',
} as const;

function colorField(name: keyof typeof COLOR_DEFAULTS, label: string) {
  return textField({
    name,
    label,
    preset: 'colorHex',
    defaultValue: COLOR_DEFAULTS[name],
    admin: { description: 'Six-digit hex, for example #0d4a35.' },
    validate: (value: string | string[] | null | undefined) =>
      value === null || value === undefined || value === ''
        ? true
        : typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)
          ? true
          : 'Use a six-digit hex colour such as #0d4a35.',
  });
}

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  access: {
    read: readPublic,
    update: writeSiteSettings,
  },
  fields: [
    textField({
      name: 'companyName',
      label: 'Company name',
      preset: 'headline',
      required: true,
      defaultValue: 'Malaysian Care System (MCS)',
      access: { update: ({ req }) => canEditContactSettings(req.user) },
    }),
    {
      name: 'branding',
      label: 'Branding',
      type: 'group',
      admin: {
        description:
          'Logo, favicon and colours used across the public site. Empty logos fall back to the built-in MCS wordmark.',
      },
      fields: [
        {
          name: 'logo',
          label: 'Logo (light backgrounds)',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Shown in the header. Transparent PNG or WebP works best.' },
        },
        {
          name: 'logoDark',
          label: 'Logo (dark backgrounds)',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Optional light-on-transparent version for the footer.' },
        },
        {
          name: 'favicon',
          label: 'Favicon',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Square image, at least 512×512. Shown in browser tabs and bookmarks.',
          },
        },
        {
          name: 'colors',
          label: 'Colours',
          type: 'group',
          admin: {
            description:
              'Leave a value at its default to keep the current scheme. Pick text colours that stay readable on the surface colour.',
          },
          fields: [
            colorField('primary', 'Primary'),
            colorField('primaryDeep', 'Primary (deep)'),
            colorField('accent', 'Accent'),
            colorField('accentInk', 'Text on accent'),
            colorField('surface', 'Page surface'),
            colorField('ink', 'Body text'),
          ],
        },
      ],
    },
    {
      name: 'phones',
      label: 'Phone numbers',
      type: 'array',
      ...rows('sitePhones'),
      minRows: 0,
      fields: [
        textField({
          name: 'label',
          label: 'Label',
          preset: 'cardTitle',
          required: true,
          access: { update: ({ req }) => canEditContactSettings(req.user) },
        }),
        textField({
          name: 'number',
          label: 'Phone number',
          preset: 'statLabel',
          required: true,
          access: { update: ({ req }) => canEditContactSettings(req.user) },
        }),
      ],
      access: { update: ({ req }) => canEditContactSettings(req.user) },
    },
    textField({
      name: 'whatsappNumber',
      label: 'WhatsApp number (digits only, e.g. 923001234567)',
      preset: 'statLabel',
      required: true,
      access: { update: ({ req }) => canEditContactSettings(req.user) },
    }),
    emailField({
      name: 'email',
      label: 'Contact email',
      required: true,
      access: { update: ({ req }) => canEditContactSettings(req.user) },
    }),
    textareaField({
      name: 'address',
      label: 'Office address',
      preset: 'shortParagraph',
      required: true,
      access: { update: ({ req }) => canEditContactSettings(req.user) },
    }),
    textField({
      name: 'workingHours',
      label: 'Working hours',
      preset: 'statLabel',
      required: true,
      access: { update: ({ req }) => canEditContactSettings(req.user) },
    }),
    textField({
      name: 'timezone',
      label: 'Timezone',
      preset: 'statLabel',
      required: true,
      defaultValue: 'Asia/Karachi',
      access: { update: ({ req }) => canEditContactSettings(req.user) },
    }),
    {
      name: 'socialLinks',
      label: 'Social media links',
      type: 'array',
      ...rows('socialLinks'),
      access: { update: ({ req }) => canEditContactSettings(req.user) },
      fields: [
        {
          name: 'platform',
          label: 'Platform',
          type: 'select',
          required: true,
          access: { update: ({ req }) => canEditContactSettings(req.user) },
          options: [
            { label: 'Facebook', value: 'facebook' },
            { label: 'Instagram', value: 'instagram' },
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'YouTube', value: 'youtube' },
            { label: 'TikTok', value: 'tiktok' },
            { label: 'X (Twitter)', value: 'x' },
          ],
        },
        textField({
          name: 'url',
          label: 'Profile URL',
          preset: 'url',
          required: true,
          access: { update: ({ req }) => canEditContactSettings(req.user) },
        }),
      ],
    },
    {
      name: 'chat',
      label: 'Live chat settings',
      type: 'group',
      fields: [
        {
          name: 'provider',
          label: 'Chat provider',
          type: 'select',
          required: true,
          defaultValue: 'none',
          access: { update: ({ req }) => canEditSensitiveSiteSettings(req.user) },
          options: [
            { label: 'None', value: 'none' },
            { label: 'WhatsApp', value: 'whatsapp' },
            { label: 'Tawk.to', value: 'tawk' },
            { label: 'Crisp', value: 'crisp' },
          ],
        },
        textField({
          name: 'hours',
          label: 'Support chat hours',
          preset: 'statLabel',
          access: { update: ({ req }) => canEditSensitiveSiteSettings(req.user) },
        }),
      ],
      access: { update: ({ req }) => canEditSensitiveSiteSettings(req.user) },
    },
    {
      name: 'leadAlertRecipients',
      label: 'Lead alert recipients',
      type: 'array',
      ...rows('leadAlertRecipients'),
      fields: [
        emailField({
          name: 'email',
          label: 'Recipient email',
          required: true,
          access: { read: ({ req }) => hasRole(req.user, 'super-admin') },
        }),
      ],
      access: {
        read: ({ req }) => hasRole(req.user, 'super-admin'),
        update: ({ req }) => canEditSensitiveSiteSettings(req.user),
      },
    },
    {
      name: 'retentionMonths',
      label: 'Photo & Lead retention (months)',
      type: 'number',
      min: 1,
      max: 60,
      defaultValue: 24,
      access: { update: ({ req }) => canEditSensitiveSiteSettings(req.user) },
      admin: {
        description: 'How long customer lead photos are retained before automatic deletion.',
      },
    },
  ],
  hooks: {
    afterChange: [revalidateChromeAfterChange],
  },
};
