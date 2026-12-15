import { Font } from '@react-pdf/renderer';

/**
 * Body-font choices for the PDF.
 *
 * Fonts are fetched from @fontsource files on jsDelivr (WOFF, which react-pdf
 * supports) at runtime. In environments without a font (Node eval, offline)
 * `resolveFontFamily` falls back to a built-in PDF font so rendering never
 * breaks.
 */

export interface FontOption {
  id: string;
  label: string;
  family: string;
  /** @fontsource package name (file prefix too). Absent for system fonts. */
  package?: string;
  fallback: 'Helvetica' | 'Times-Roman' | 'Courier';
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'inter', label: 'Inter', family: 'Inter', package: 'inter', fallback: 'Helvetica' },
  { id: 'lato', label: 'Lato', family: 'Lato', package: 'lato', fallback: 'Helvetica' },
  { id: 'open-sans', label: 'Open Sans', family: 'Open Sans', package: 'open-sans', fallback: 'Helvetica' },
  { id: 'source-sans-3', label: 'Source Sans 3', family: 'Source Sans 3', package: 'source-sans-3', fallback: 'Helvetica' },
  { id: 'ibm-plex-sans', label: 'IBM Plex Sans', family: 'IBM Plex Sans', package: 'ibm-plex-sans', fallback: 'Helvetica' },
  { id: 'montserrat', label: 'Montserrat', family: 'Montserrat', package: 'montserrat', fallback: 'Helvetica' },
  { id: 'nunito', label: 'Nunito', family: 'Nunito', package: 'nunito', fallback: 'Helvetica' },
  { id: 'roboto-slab', label: 'Roboto Slab', family: 'Roboto Slab', package: 'roboto-slab', fallback: 'Times-Roman' },
  { id: 'merriweather', label: 'Merriweather', family: 'Merriweather', package: 'merriweather', fallback: 'Times-Roman' },
  { id: 'playfair', label: 'Playfair Display', family: 'Playfair Display', package: 'playfair-display', fallback: 'Times-Roman' },
  { id: 'lora', label: 'Lora', family: 'Lora', package: 'lora', fallback: 'Times-Roman' },
  { id: 'ibm-plex-mono', label: 'IBM Plex Mono', family: 'IBM Plex Mono', package: 'ibm-plex-mono', fallback: 'Courier' },
  { id: 'roboto', label: 'Roboto', family: 'Roboto', package: 'roboto', fallback: 'Helvetica' },
  { id: 'poppins', label: 'Poppins', family: 'Poppins', package: 'poppins', fallback: 'Helvetica' },
  { id: 'raleway', label: 'Raleway', family: 'Raleway', package: 'raleway', fallback: 'Helvetica' },
  { id: 'jost', label: 'Jost (Futura-like)', family: 'Jost', package: 'jost', fallback: 'Helvetica' },
  { id: 'eb-garamond', label: 'EB Garamond', family: 'EB Garamond', package: 'eb-garamond', fallback: 'Times-Roman' },
  { id: 'libre-baskerville', label: 'Libre Baskerville', family: 'Libre Baskerville', package: 'libre-baskerville', fallback: 'Times-Roman' },
  { id: 'jetbrains-mono', label: 'JetBrains Mono', family: 'JetBrains Mono', package: 'jetbrains-mono', fallback: 'Courier' },
  // System fonts: no web file, they resolve to the closest built-in PDF font.
  { id: 'calibri', label: 'Calibri (≈ Helvetica)', family: 'Calibri', fallback: 'Helvetica' },
  { id: 'arial', label: 'Arial (≈ Helvetica)', family: 'Arial', fallback: 'Helvetica' },
  { id: 'helvetica-neue', label: 'Helvetica Neue', family: 'Helvetica Neue', fallback: 'Helvetica' },
  { id: 'georgia', label: 'Georgia (≈ Times)', family: 'Georgia', fallback: 'Times-Roman' },
  { id: 'cambria', label: 'Cambria (≈ Times)', family: 'Cambria', fallback: 'Times-Roman' },
  { id: 'times-new-roman', label: 'Times New Roman', family: 'Times New Roman', fallback: 'Times-Roman' },
];

const registered = new Set<string>();

export const isFontRegistered = (family: string): boolean => registered.has(family);

/** A family that is safe to use in the current environment. */
export const resolveFontFamily = (family: string): string => {
  if (registered.has(family)) return family;
  return FONT_OPTIONS.find((option) => option.family === family)?.fallback ?? family;
};

const fontUrl = (option: FontOption) =>
  `https://cdn.jsdelivr.net/npm/@fontsource/${option.package}/files/${option.package}-latin-400-normal.woff`;

/** Registers a font with react-pdf. Returns false when unavailable. */
export async function registerPdfFont(family: string): Promise<boolean> {
  if (registered.has(family)) return true;

  const option = FONT_OPTIONS.find((candidate) => candidate.family === family);
  // System fonts have no web file: they intentionally stay on the fallback.
  if (!option?.package) return false;

  try {
    Font.register({ family, src: fontUrl(option) });
    registered.add(family);
    return true;
  } catch (error) {
    console.error(`[fonts] could not register "${family}":`, error);
    return false;
  }
}
