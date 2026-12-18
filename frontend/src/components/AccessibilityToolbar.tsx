import React from 'react';
import { Eye, Moon, Sun, Volume2, RotateCcw, Gauge, Languages, Sparkles, MonitorSmartphone } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useI18n } from '../i18n/I18nContext';
import { speechService } from '../services/speechService';

interface Props {
  onOpenLanguagePicker: () => void;
}

export const AccessibilityToolbar: React.FC<Props> = ({ onOpenLanguagePicker }) => {
  const {
    appMode,
    setAppMode,
    highContrast,
    toggleHighContrast,
    darkMode,
    toggleDarkMode,
    slowVoice,
    toggleSlowVoice,
    fontScale,
    setFontScale,
  } = useAccessibility();
  const { t, languageMeta } = useI18n();

  return (
    <div
      role="region"
      aria-label="Accessibility Controls"
      className="no-print border-b border-slate-200 bg-slate-100 px-3 py-2 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAppMode(appMode === 'EASY' ? 'NORMAL' : 'EASY')}
            className={`lb-touch-target inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition ${
              appMode === 'EASY'
                ? 'bg-humanity-600 text-white'
                : 'bg-white text-slate-800 border border-slate-300 dark:bg-slate-800 dark:text-white dark:border-slate-700'
            }`}
          >
            {appMode === 'EASY' ? <Sparkles className="h-4 w-4" /> : <MonitorSmartphone className="h-4 w-4" />}
            <span>{appMode === 'EASY' ? t('mode.easy') : t('mode.normal')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenLanguagePicker}
            className="lb-touch-target inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <Languages className="h-4 w-4 text-blood-600" />
            <span>{languageMeta.nativeName}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => speechService.repeatLast()}
            className="lb-touch-target inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            title={t('common.repeatVoice')}
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t('common.repeatVoice')}</span>
          </button>

          <button
            type="button"
            onClick={toggleSlowVoice}
            aria-pressed={slowVoice}
            className={`lb-touch-target inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${
              slowVoice
                ? 'bg-amber-500 text-slate-950'
                : 'border border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
            }`}
          >
            <Volume2 className="h-4 w-4" />
            <span>{t('common.slowVoice')}</span>
          </button>

          <button
            type="button"
            onClick={toggleHighContrast}
            aria-pressed={highContrast}
            className={`lb-touch-target inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold ${
              highContrast
                ? 'bg-yellow-400 text-black'
                : 'border border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
            }`}
          >
            <Eye className="h-4 w-4" />
            <span>{t('common.highContrast')}</span>
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            aria-pressed={darkMode}
            className="lb-touch-target inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            <span>{t('common.darkMode')}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setFontScale(fontScale === 'NORMAL' ? 'LARGE' : fontScale === 'LARGE' ? 'XLARGE' : 'NORMAL')
            }
            className="lb-touch-target inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            aria-label="Cycle text size"
          >
            <Gauge className="h-4 w-4" />
            <span>{fontScale === 'NORMAL' ? 'A' : fontScale === 'LARGE' ? 'A+' : 'A++'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
