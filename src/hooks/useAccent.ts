import { useEffect, useState } from 'react';
import { ACCENT_PRESETS, applyPalette } from '../theme/palette';

const STORAGE_KEY = 'resumeai.accent';

/** The user's "wallpaper" seed color, persisted and applied to the document. */
export function useAccent() {
  const [seed, setSeed] = useState<string>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored && /^#[0-9a-fA-F]{6}$/.test(stored) ? stored : ACCENT_PRESETS[0];
  });

  useEffect(() => {
    applyPalette(seed);
    localStorage.setItem(STORAGE_KEY, seed);
  }, [seed]);

  return { seed, setSeed };
}
