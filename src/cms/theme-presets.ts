/**
 * Ready-made brand colour schemes for the Site Settings → Branding → Theme
 * dropdown and the in-editor Theme panel. Each preset writes the same CSS
 * custom properties that the six custom colour fields drive, plus the
 * supporting surface/line shades so a theme looks deliberate rather than a
 * recoloured default.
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

/** Terracotta leads the list because it is the site default. */
export const THEME_PRESETS = {
  terracotta: {
    label: 'Terracotta — clay and sand',
    description: 'Warm clay primary, golden accent and sandy surfaces. The default.',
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
  'mcs-green': {
    label: 'MCS green — deep green and limewash',
    description: 'Deep green, lime accent and warm limewash surfaces.',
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
  teal: {
    label: 'Teal — lagoon and apricot',
    description: 'Deep teal primary, warm apricot accent and airy aqua surfaces.',
    variables: {
      '--brand-primary': '#0f5f5c',
      '--brand-deep': '#073c3a',
      '--brand-accent': '#ffb38a',
      '--brand-accent-ink': '#3d1a08',
      '--surface': '#f5fbfa',
      '--surface-alt': '#e5f2f0',
      '--ink': '#10211f',
      '--ink-muted': '#4f6562',
      '--line': '#cfe0dd',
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
  olive: {
    label: 'Olive — olive and straw',
    description: 'Earthy olive primary, straw accent and warm paper surfaces.',
    variables: {
      '--brand-primary': '#4a5b2f',
      '--brand-deep': '#2a3319',
      '--brand-accent': '#e8d48a',
      '--brand-accent-ink': '#2b2405',
      '--surface': '#faf9f1',
      '--surface-alt': '#f0eee0',
      '--ink': '#1d2117',
      '--ink-muted': '#5f6653',
      '--line': '#dcd9c7',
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
  rose: {
    label: 'Rose — dusty rose and cream',
    description: 'Muted rose primary, cream-pink accent and blush surfaces.',
    variables: {
      '--brand-primary': '#8c3a52',
      '--brand-deep': '#4e1c2b',
      '--brand-accent': '#ffc9d6',
      '--brand-accent-ink': '#3d0f1c',
      '--surface': '#fdf8f9',
      '--surface-alt': '#f7e9ec',
      '--ink': '#241117',
      '--ink-muted': '#6b5158',
      '--line': '#ead6da',
    },
  },
  midnight: {
    label: 'Midnight — navy and sky',
    description: 'Dark navy primary, sky-blue accent and cool paper surfaces.',
    variables: {
      '--brand-primary': '#1e2a5a',
      '--brand-deep': '#0d1533',
      '--brand-accent': '#9fc6ff',
      '--brand-accent-ink': '#071a3a',
      '--surface': '#f6f8fd',
      '--surface-alt': '#e9eef9',
      '--ink': '#11162b',
      '--ink-muted': '#566079',
      '--line': '#d6dcec',
    },
  },
  charcoal: {
    label: 'Charcoal — graphite and amber',
    description: 'Near-black charcoal primary, amber accent and neutral surfaces.',
    variables: {
      '--brand-primary': '#2b2b2f',
      '--brand-deep': '#17171a',
      '--brand-accent': '#f0b429',
      '--brand-accent-ink': '#2a1e00',
      '--surface': '#faf9f7',
      '--surface-alt': '#eeece7',
      '--ink': '#1a1a1c',
      '--ink-muted': '#5f5f66',
      '--line': '#dcdad5',
    },
  },
} as const satisfies Record<string, ThemePreset>;

export type ThemePresetKey = keyof typeof THEME_PRESETS;

/** The dropdown value that means "use the six custom colour fields". */
export const CUSTOM_THEME = 'custom';

/** The default theme, kept in step with the `:root` tokens in globals.css. */
export const DEFAULT_THEME_VARIABLES: ThemeVariables = THEME_PRESETS.terracotta.variables;

/** Custom colour field names mapped to the CSS property each one drives. */
export const CUSTOM_COLOR_VARIABLES = {
  primary: '--brand-primary',
  primaryDeep: '--brand-deep',
  accent: '--brand-accent',
  accentInk: '--brand-accent-ink',
  surface: '--surface',
  ink: '--ink',
} as const;

export function isThemePreset(value: unknown): value is ThemePresetKey {
  return typeof value === 'string' && value in THEME_PRESETS;
}

/**
 * CSS custom properties for a saved (or in-progress) branding setting.
 *
 * A preset returns its full palette. Custom colours return only the values
 * that are real hex colours, so an empty field keeps the stylesheet default
 * instead of blanking the colour out.
 */
export function resolveThemeVariables(preset: unknown, colors: unknown): Record<string, string> {
  if (isThemePreset(preset)) return { ...THEME_PRESETS[preset].variables };

  const record = colors && typeof colors === 'object' ? (colors as Record<string, unknown>) : {};
  const variables: Record<string, string> = {};
  for (const [field, variable] of Object.entries(CUSTOM_COLOR_VARIABLES)) {
    const value = record[field];
    if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)) {
      variables[variable] = value;
    }
  }
  return variables;
}

/** Background text colour that stays readable on a brand colour. */
export function readableInk(hex: string): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return '#ffffff';
  const value = Number.parseInt(hex.slice(1), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.55 ? '#1b1b1b' : '#ffffff';
}
