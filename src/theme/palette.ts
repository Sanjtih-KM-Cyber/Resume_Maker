/**
 * Material You-style dynamic color.
 *
 * The seed color plays the role of the Android wallpaper: it generates a
 * tonal palette that the whole UI consumes through CSS variables. Components
 * never hardcode a Material color - they use the semantic roles.
 */

export interface Hsl {
  h: number;
  s: number;
  l: number;
}

export const hexToHsl = (hex: string): Hsl => {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;

  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  if (max === min) return { h: 0, s: 0, l: l * 100 };

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;

  switch (max) {
    case r:
      h = (g - b) / d + (g < b ? 6 : 0);
      break;
    case g:
      h = (b - r) / d + 2;
      break;
    default:
      h = (r - g) / d + 4;
  }

  return { h: h * 60, s: s * 100, l: l * 100 };
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const tone = (h: number, s: number, l: number) =>
  `hsl(${Math.round(h)} ${Math.round(clamp(s, 0, 100))}% ${Math.round(clamp(l, 0, 100))}%)`;

export type TonalRoles = Record<string, string>;

export interface Palette {
  light: TonalRoles;
  dark: TonalRoles;
}

export function buildPalette(seed: string): Palette {
  const { h, s } = hexToHsl(seed);
  const chroma = clamp(s, 35, 80);

  const light: TonalRoles = {
    primary: tone(h, chroma, 40),
    'on-primary': '#ffffff',
    'primary-container': tone(h, chroma, 92),
    'on-primary-container': tone(h, chroma, 20),
    'secondary-container': tone(h, 30, 88),
    surface: tone(h, 15, 99),
    'surface-container-low': tone(h, 15, 96.5),
    'surface-container': tone(h, 15, 94),
    'surface-container-high': tone(h, 15, 91),
    'on-surface': tone(h, 12, 14),
    'on-surface-variant': tone(h, 8, 36),
    outline: tone(h, 8, 56),
    'outline-variant': tone(h, 8, 82),
  };

  const dark: TonalRoles = {
    // Kept dark enough for the existing white button text.
    primary: tone(h, clamp(chroma, 40, 65), 50),
    'on-primary': '#ffffff',
    'primary-container': tone(h, 35, 24),
    'on-primary-container': tone(h, 70, 86),
    'secondary-container': tone(h, 25, 28),
    surface: tone(h, 12, 8),
    'surface-container-low': tone(h, 12, 11),
    'surface-container': tone(h, 12, 14),
    'surface-container-high': tone(h, 12, 18),
    'on-surface': tone(h, 10, 92),
    'on-surface-variant': tone(h, 8, 70),
    outline: tone(h, 8, 48),
    'outline-variant': tone(h, 8, 28),
  };

  return { light, dark };
}

/** Writes both mode palettes to the document; CSS picks the right one. */
export function applyPalette(seed: string): void {
  const { light, dark } = buildPalette(seed);
  const root = document.documentElement;

  for (const [role, value] of Object.entries(light)) {
    root.style.setProperty(`--m3-light-${role}`, value);
  }
  for (const [role, value] of Object.entries(dark)) {
    root.style.setProperty(`--m3-dark-${role}`, value);
  }
}

/** "Wallpaper" choices offered in the header. */
export const ACCENT_PRESETS = [
  '#4f46e5',
  '#0f766e',
  '#be123c',
  '#b45309',
  '#047857',
  '#0369a1',
  '#6d28d9',
  '#c2410c',
];
