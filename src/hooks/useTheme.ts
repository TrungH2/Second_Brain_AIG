import { useState, useEffect, useCallback } from 'react';

type Theme = 'dark' | 'light';

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('sb-theme');
    return (saved as Theme) || 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.style.setProperty('--bg-primary', '#fafafa');
      root.style.setProperty('--bg-card', '#ffffff');
      root.style.setProperty('--bg-hover', '#f0f0f0');
      root.style.setProperty('--border', '#e0e0e0');
      root.style.setProperty('--border-active', '#d0d0d0');
      root.style.setProperty('--text-primary', '#1a1a1a');
      root.style.setProperty('--text-secondary', '#666666');
      root.style.setProperty('--text-muted', '#999999');
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.style.setProperty('--bg-primary', '#0a0a0a');
      root.style.setProperty('--bg-card', '#141414');
      root.style.setProperty('--bg-hover', '#1e1e1e');
      root.style.setProperty('--border', '#2a2a2a');
      root.style.setProperty('--border-active', '#3a3a3a');
      root.style.setProperty('--text-primary', '#f5f5f5');
      root.style.setProperty('--text-secondary', '#888888');
      root.style.setProperty('--text-muted', '#555555');
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('sb-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, toggleTheme };
}
