import { useCallback, useEffect, useState } from 'react';
import { applyTheme, nextTheme, persistTheme, readStoredTheme, type Theme } from '../lib/theme';

const safeStorage = (): Storage | null => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

export function useTheme(): { theme: Theme; toggle: () => void } {
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme(safeStorage()));

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const n = nextTheme(t);
      persistTheme(n, safeStorage());
      return n;
    });
  }, []);

  return { theme, toggle };
}
