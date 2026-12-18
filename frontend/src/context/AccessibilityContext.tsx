import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AppMode = 'EASY' | 'NORMAL';
export type FontScale = 'NORMAL' | 'LARGE' | 'XLARGE';

interface AccessibilityState {
  appMode: AppMode;
  highContrast: boolean;
  darkMode: boolean;
  slowVoice: boolean;
  fontScale: FontScale;
  setAppMode: (mode: AppMode) => void;
  toggleHighContrast: () => void;
  toggleDarkMode: () => void;
  toggleSlowVoice: () => void;
  setFontScale: (scale: FontScale) => void;
}

const AccessibilityContext = createContext<AccessibilityState | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appMode, setAppModeState] = useState<AppMode>(() => {
    const saved = localStorage.getItem('lifeblood_app_mode');
    return saved === 'EASY' ? 'EASY' : 'NORMAL';
  });
  const [highContrast, setHighContrast] = useState<boolean>(
    () => localStorage.getItem('lifeblood_high_contrast') === 'true'
  );
  const [darkMode, setDarkMode] = useState<boolean>(
    () => localStorage.getItem('lifeblood_dark_mode') === 'true'
  );
  const [slowVoice, setSlowVoice] = useState<boolean>(
    () => localStorage.getItem('lifeblood_slow_voice') === 'true'
  );
  const [fontScale, setFontScaleState] = useState<FontScale>(() => {
    const s = localStorage.getItem('lifeblood_font_scale');
    return s === 'LARGE' || s === 'XLARGE' ? s : 'NORMAL';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
    localStorage.setItem('lifeblood_high_contrast', String(highContrast));
  }, [highContrast]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('lifeblood_dark_mode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('lifeblood_slow_voice', String(slowVoice));
  }, [slowVoice]);

  useEffect(() => {
    const scaleNum = fontScale === 'XLARGE' ? '1.25' : fontScale === 'LARGE' ? '1.12' : '1';
    document.documentElement.style.setProperty('--lb-font-scale', scaleNum);
    localStorage.setItem('lifeblood_font_scale', fontScale);
  }, [fontScale]);

  const setAppMode = useCallback((mode: AppMode) => {
    setAppModeState(mode);
    localStorage.setItem('lifeblood_app_mode', mode);
  }, []);

  const toggleHighContrast = useCallback(() => setHighContrast((v) => !v), []);
  const toggleDarkMode = useCallback(() => setDarkMode((v) => !v), []);
  const toggleSlowVoice = useCallback(() => setSlowVoice((v) => !v), []);
  const setFontScale = useCallback((scale: FontScale) => setFontScaleState(scale), []);

  return (
    <AccessibilityContext.Provider
      value={{
        appMode,
        highContrast,
        darkMode,
        slowVoice,
        fontScale,
        setAppMode,
        toggleHighContrast,
        toggleDarkMode,
        toggleSlowVoice,
        setFontScale,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export function useAccessibility(): AccessibilityState {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return ctx;
}
