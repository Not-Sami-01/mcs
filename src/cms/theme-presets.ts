/**
 * Ready-made brand colour schemes for the Site Settings → Branding → Theme
 * dropdown. Each preset writes the same CSS custom properties that the six
 * custom colour fields drive, plus the supporting surface/line shades so a
 * theme looks deliberate rather than a recoloured default.
 *
 * A preset is guidance, never data: the custom colour fields stay the source
 * of truth when `preset` is `custom`.
 */
export type ThemeVariables = {
  '--brand-primary': string;
  '--brand-deep': string;
  '--brand-accent': string;
  '--brand-accent-ink': string;
  '--surface': string;
  '--surface-alt': string;
  '--ink': string;
  '--ink-muted': string;
  '--line': string;
};

export type ThemePreset = {
  label: string;
  description: string;
  variables: ThemeVariables;
};

export const THEME_PRESETS = {
  'mcs-green': {
    label: 'MCS green — deep green and limewash',
    description: 'The current brand scheme: deep green, lime accent and warm limewash surfaces.',
    variables: {
      '--brand-primary': '#0d4a35',
      '--brand-deep': '#0a2a1f',
      '--brand-accent': '#cde36f',
      '--brand-accent-ink': '#1b2f18',
      '--surface': '#fbfaf4',
      '--surface-alt': '#f2efe4',
      '--ink': '#16211b',
      '--ink-muted': '#59655c',
      '--line': '#ddd9cb',
    },
  },
  ocean: {
    label: 'Ocean — blue and pale aqua',
    description: 'Calm navy-blue primary, aqua accent and cool off-white surfaces.',
    variables: {
      '--brand-primary': '#0b4a6f',
      '--brand-deep': '#062c42',
      '--brand-accent': '#8fd4e8',
      '--brand-accent-ink': '#062f3a',
      '--surface': '#f6fafc',
      '--surface-alt': '#e8f1f6',
      '--ink': '#0f2027',
      '--ink-muted': '#50656e',
      '--line': '#cfdde5',
    },
  },
  terracotta: {
    label: 'Terracotta — clay and sand',
    description: 'Warm clay primary, golden accent and sandy surfaces.',
    variables: {
      '--brand-primary': '#8a3b1e',
      '--brand-deep': '#4a1d0d',
      '--brand-accent': '#f2c14e',
      '--brand-accent-ink': '#3a2504',
      '--surface': '#fdf9f3',
      '--surface-alt': '#f5ecdf',
      '--ink': '#241611',
      '--ink-muted': '#6b5a50',
      '--line': '#e3d6c6',
    },
  },
  slate: {
    label: 'Slate — quiet grey and sage',
    description: 'Understated slate primary, sage accent and cool grey surfaces.',
    variables: {
      '--brand-primary': '#33484f',
      '--brand-deep': '#1b262c',
      '--brand-accent': '#b9d8c2',
      '--brand-accent-ink': '#12271a',
      '--surface': '#f7f8f7',
      '--surface-alt': '#e9edeb',
      '--ink': '#14201d',
      '--ink-muted': '#556662',
      '--line': '#d3dbd7',
    },
  },
  plum: {
    label: 'Plum — burgundy and blush',
    description: 'Deep plum primary, blush accent and soft pink-grey surfaces.',
    variables: {
      '--brand-primary': '#5b2a4e',
      '--brand-deep': '#341630',
      '--brand-accent': '#f0b7d4',
      '--brand-accent-ink': '#331024',
      '--surface': '#fbf7fa',
      '--surface-alt': '#f3e9f0',
      '--ink': '#20131b',
      '--ink-muted': '#66505f',
      '--line': '#e2d3dd',
    },
  },
} as const satisfies Record<string, ThemePreset>;

export type ThemePresetKey = keyof typeof THEME_PRESETS;

/** The dropdown value that means "use the six custom colour fields". */
export const CUSTOM_THEME = 'custom';

export function isThemePreset(value: unknown): value is ThemePresetKey {
  return typeof value === 'string' && value in THEME_PRESETS;
}
