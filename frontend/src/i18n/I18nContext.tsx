import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getLanguageMeta, LanguageMeta, SUPPORTED_LANGUAGES } from './languages';
import { speechService } from '../services/speechService';

import en from './locales/en.json';
import te from './locales/te.json';
import hi from './locales/hi.json';
import ta from './locales/ta.json';
import kn from './locales/kn.json';
import ml from './locales/ml.json';
import bn from './locales/bn.json';
import mr from './locales/mr.json';
import gu from './locales/gu.json';
import pa from './locales/pa.json';
import orLocale from './locales/or.json';
import ur from './locales/ur.json';

export type TranslationDict = Record<string, string>;

const BUNDLES: Record<string, TranslationDict> = {
  en,
  te,
  hi,
  ta,
  kn,
  ml,
  bn,
  mr,
  gu,
  pa,
  or: orLocale,
  ur,
};

const STORAGE_LANG_KEY = 'lifeblood_language';
const STORAGE_LANG_CONFIRMED_KEY = 'lifeblood_language_confirmed';
const STORAGE_CUSTOM_BUNDLES_KEY = 'lifeblood_custom_locales';

interface I18nContextValue {
  language: string;
  languageMeta: LanguageMeta;
  languages: LanguageMeta[];
  hasSelectedLanguage: boolean;
  setLanguage: (code: string, confirmSelection?: boolean) => void;
  registerLanguageBundle: (meta: LanguageMeta, dict: TranslationDict) => void;
  t: (key: string, params?: Record<string, string | number>, easyFriendlyFallback?: string) => string;
  formatNumber: (value: number) => string;
  formatDateTime: (isoOrDate: string | Date) => string;
  speakText: (text: string, slow?: boolean) => void;
  previewLanguage: (code: string) => void;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    return saved && BUNDLES[saved] ? saved : 'en';
  });

  const [hasSelectedLanguage, setHasSelectedLanguage] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_LANG_CONFIRMED_KEY) === 'true';
  });

  const [extraLanguages, setExtraLanguages] = useState<LanguageMeta[]>([]);
  const [customBundles, setCustomBundles] = useState<Record<string, TranslationDict>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_BUNDLES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const languages = useMemo(() => [...SUPPORTED_LANGUAGES, ...extraLanguages], [extraLanguages]);
  const languageMeta = useMemo(
    () => languages.find((l) => l.code === language) ?? getLanguageMeta(language),
    [languages, language]
  );

  useEffect(() => {
    document.documentElement.lang = languageMeta.code;
    document.documentElement.dir = languageMeta.direction;
    document.documentElement.style.setProperty('--lb-font-family', languageMeta.fontFamily);
    localStorage.setItem(STORAGE_LANG_KEY, languageMeta.code);
  }, [languageMeta]);

  const setLanguage = useCallback((code: string, confirmSelection = true) => {
    setLanguageState(code);
    localStorage.setItem(STORAGE_LANG_KEY, code);
    if (confirmSelection) {
      setHasSelectedLanguage(true);
      localStorage.setItem(STORAGE_LANG_CONFIRMED_KEY, 'true');
    }
  }, []);

  const registerLanguageBundle = useCallback((meta: LanguageMeta, dict: TranslationDict) => {
    setExtraLanguages((prev) => (prev.some((l) => l.code === meta.code) ? prev : [...prev, meta]));
    setCustomBundles((prev) => {
      const next = { ...prev, [meta.code]: dict };
      localStorage.setItem(STORAGE_CUSTOM_BUNDLES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>, easyFriendlyFallback?: string): string => {
      const activeBundle = customBundles[language] || BUNDLES[language] || BUNDLES.en;
      let text = activeBundle[key] ?? BUNDLES.en[key] ?? easyFriendlyFallback ?? key;
      if (params) {
        for (const [pKey, pVal] of Object.entries(params)) {
          text = text.replace(new RegExp(`\\{\\{${pKey}\\}\\}`, 'g'), String(pVal));
        }
      }
      return text;
    },
    [language, customBundles]
  );

  const formatNumber = useCallback(
    (value: number) => {
      try {
        return new Intl.NumberFormat(languageMeta.intlLocale).format(value);
      } catch {
        return String(value);
      }
    },
    [languageMeta.intlLocale]
  );

  const formatDateTime = useCallback(
    (isoOrDate: string | Date) => {
      try {
        const dt = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
        return new Intl.DateTimeFormat(languageMeta.intlLocale, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(dt);
      } catch {
        return String(isoOrDate);
      }
    },
    [languageMeta.intlLocale]
  );

  const speakText = useCallback(
    (text: string, slow = false) => {
      speechService.speak(text, languageMeta.bcp47, slow);
    },
    [languageMeta.bcp47]
  );

  const previewLanguage = useCallback(
    (code: string) => {
      const meta = languages.find((l) => l.code === code) ?? getLanguageMeta(code);
      speechService.speak(meta.pronunciationSample, meta.bcp47, false);
    },
    [languages]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      languageMeta,
      languages,
      hasSelectedLanguage,
      setLanguage,
      registerLanguageBundle,
      t,
      formatNumber,
      formatDateTime,
      speakText,
      previewLanguage,
    }),
    [
      language,
      languageMeta,
      languages,
      hasSelectedLanguage,
      setLanguage,
      registerLanguageBundle,
      t,
      formatNumber,
      formatDateTime,
      speakText,
      previewLanguage,
    ]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
