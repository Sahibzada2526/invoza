'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

// Design system accent colors (Emerald Trust palette)
const ACCENT_HEX = {
  emerald: '#047857',   // Deep emerald primary
  indigo: '#4F46E5',
  blue: '#2563EB',
  violet: '#7C3AED',
  coral: '#F43F5E',
};

const ACCENT_HOVER = {
  emerald: '#065F46',
  indigo: '#4338CA',
  blue: '#1D4ED8',
  violet: '#6D28D9',
  coral: '#E11D48',
};

const ACCENT_LIGHT = {
  emerald: '#D1FAE5',
  indigo: '#E0E7FF',
  blue: '#DBEAFE',
  violet: '#EDE9FE',
  coral: '#FFE4E6',
};

export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light');
  const [accent, setAccentState] = useState('emerald');

  useEffect(() => {
    const savedTheme = localStorage.getItem('invoza-theme') || 'light';
    const savedAccent = localStorage.getItem('invoza-accent') || 'emerald';
    setThemeState(savedTheme);
    setAccentState(savedAccent);
    applyTheme(savedTheme);
    applyAccent(savedAccent);
  }, []);

  const applyTheme = (value) => {
    const html = document.documentElement;
    if (value === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      html.classList.toggle('dark', prefersDark);
    } else {
      html.classList.toggle('dark', value === 'dark');
    }
  };

  const applyAccent = (value) => {
    const html = document.documentElement;
    // Update CSS variables for the accent
    html.style.setProperty('--accent', ACCENT_HEX[value] || ACCENT_HEX.emerald);
    html.style.setProperty('--accent-hover', ACCENT_HOVER[value] || ACCENT_HOVER.emerald);
    html.style.setProperty('--accent-light', ACCENT_LIGHT[value] || ACCENT_LIGHT.emerald);
  };

  const setTheme = (value) => {
    setThemeState(value);
    localStorage.setItem('invoza-theme', value);
    applyTheme(value);
  };

  const setAccent = (value) => {
    setAccentState(value);
    localStorage.setItem('invoza-accent', value);
    applyAccent(value);
  };

  const getAccentHex = () => ACCENT_HEX[accent] || ACCENT_HEX.emerald;

  return (
    <ThemeContext.Provider value={{ theme, setTheme, accent, setAccent, getAccentHex }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};