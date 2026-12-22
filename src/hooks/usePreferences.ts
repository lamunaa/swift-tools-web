import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';
export type CookieChoice = 'unset' | 'essential' | 'accepted';

const THEME_KEY = 'swifttools_theme_v1';
const FAVORITES_KEY = 'swifttools_favorites_v1';
const RECENT_KEY = 'swifttools_recent_v1';
const COOKIE_KEY = 'swifttools_cookie_pref_v1';

function readJsonArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark';
      }
    } catch {
      // default light
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, setTheme, toggleTheme };
}

export function useToolHistory() {
  const [favorites, setFavorites] = useState<string[]>(() => readJsonArray(FAVORITES_KEY));
  const [recentIds, setRecentIds] = useState<string[]>(() => readJsonArray(RECENT_KEY));

  const toggleFavorite = useCallback((toolId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(toolId);
      const next = exists ? prev.filter((id) => id !== toolId) : [toolId, ...prev];
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const recordRecent = useCallback((toolId: string) => {
    setRecentIds((prev) => {
      const next = [toolId, ...prev.filter((id) => id !== toolId)].slice(0, 8);
      try {
        window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearRecent = useCallback(() => {
    setRecentIds([]);
    try {
      window.localStorage.removeItem(RECENT_KEY);
    } catch {
      // ignore
    }
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
    try {
      window.localStorage.removeItem(FAVORITES_KEY);
    } catch {
      // ignore
    }
  }, []);

  return { favorites, recentIds, toggleFavorite, recordRecent, clearRecent, clearFavorites };
}

export function useCookiePreference() {
  const [choice, setChoice] = useState<CookieChoice>(() => {
    try {
      const saved = window.localStorage.getItem(COOKIE_KEY);
      if (saved === 'essential' || saved === 'accepted') return saved;
    } catch {
      // ignore
    }
    return 'unset';
  });

  const saveChoice = useCallback((next: Exclude<CookieChoice, 'unset'>) => {
    setChoice(next);
    try {
      window.localStorage.setItem(COOKIE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  return { choice, saveChoice };
}
