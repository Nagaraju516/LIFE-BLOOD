import React, { useState } from 'react';
import { Volume2, CheckCircle2, HeartHandshake, Sparkles, MonitorSmartphone, AlertCircle } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useAccessibility, AppMode } from '../context/AccessibilityContext';
import { speechService } from '../services/speechService';

interface Props {
  onComplete: (mode: AppMode) => void;
}

export const LanguageSelectionPage: React.FC<Props> = ({ onComplete }) => {
  const { language, languages, setLanguage, t, previewLanguage, speakText } = useI18n();
  const { appMode, setAppMode, slowVoice } = useAccessibility();
  const [selectedCode, setSelectedCode] = useState<string>(language);
  const [chosenMode, setChosenMode] = useState<AppMode>(appMode);

  const handleCardSelect = (code: string) => {
    setSelectedCode(code);
    setLanguage(code, false);
    speechService.playTone('success');
    previewLanguage(code);
  };

  const handleContinue = (mode: AppMode) => {
    setChosenMode(mode);
    setAppMode(mode);
    setLanguage(selectedCode, true);
    speechService.playTone('success');
    onComplete(mode);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blood-50 via-white to-humanity-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Zero Money Banner */}
        <div
          role="banner"
          className="mb-6 rounded-2xl border-2 border-blood-600 bg-blood-600 px-4 py-3 text-center text-white shadow-md"
        >
          <p className="text-sm sm:text-base font-extrabold tracking-wide">
            {t('policy.zeroMoney')}
          </p>
        </div>

        {/* Header */}
        <header className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-blood-600 text-white shadow-lg">
            <HeartHandshake className="h-9 w-9" aria-hidden="true" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            {t('lang.screenTitle')}
          </h1>
          <p className="mt-2 text-base sm:text-lg text-slate-700 dark:text-slate-300">
            {t('lang.screenSubtitle')}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => speakText(`${t('lang.screenTitle')}. ${t('lang.screenSubtitle')}`, slowVoice)}
              className="lb-touch-target inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-base font-bold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            >
              <Volume2 className="h-5 w-5" aria-hidden="true" />
              <span>{t('lang.preview')}</span>
            </button>
          </div>
        </header>

        {/* 12 Native-Script Language Cards */}
        <section aria-label={t('lang.screenTitle')} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
          {languages.map((lang) => {
            const isSelected = selectedCode === lang.code;
            return (
              <div
                key={lang.code}
                className={`lb-card relative flex flex-col justify-between rounded-2xl border-2 p-4 transition-all ${
                  isSelected
                    ? 'border-blood-600 bg-blood-50 shadow-lg ring-4 ring-blood-200 dark:bg-blood-950/40'
                    : 'border-slate-200 bg-white hover:border-blood-400 dark:border-slate-700 dark:bg-slate-800'
                }`}
                style={{ fontFamily: lang.fontFamily }}
              >
                <button
                  type="button"
                  onClick={() => handleCardSelect(lang.code)}
                  aria-pressed={isSelected}
                  className="w-full text-start focus:outline-none"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                      {lang.nativeName}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-blood-600" aria-label="Selected" />
                    )}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
                    {lang.englishName} {lang.direction === 'rtl' ? '• RTL' : ''}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => previewLanguage(lang.code)}
                  aria-label={`${t('lang.listen')} ${lang.englishName}`}
                  className="lb-touch-target mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-bold text-slate-800 hover:bg-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white"
                >
                  <Volume2 className="h-4 w-4 text-blood-600" aria-hidden="true" />
                  <span>{t('lang.listen')}</span>
                </button>
              </div>
            );
          })}
        </section>

        {/* Prominent Onboarding Mode Selector: Easy Mode (Zero Reading) vs Normal Mode */}
        <section className="mt-10 rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-md dark:border-slate-700 dark:bg-slate-800">
          <h2 className="text-center text-2xl font-extrabold text-slate-900 dark:text-white">
            {t('lang.selectModeTitle')}
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <button
              type="button"
              onClick={() => handleContinue('EASY')}
              className={`lb-card flex flex-col items-center rounded-2xl border-4 p-6 text-center transition hover:scale-[1.01] ${
                chosenMode === 'EASY'
                  ? 'border-humanity-600 bg-humanity-50 dark:bg-emerald-950/30'
                  : 'border-humanity-500 bg-emerald-50/60 dark:bg-slate-900'
              }`}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-humanity-600 text-white">
                <Sparkles className="h-9 w-9" aria-hidden="true" />
              </div>
              <span className="mt-4 text-2xl font-black text-slate-900 dark:text-white">
                {t('mode.easy')}
              </span>
              <span className="mt-2 text-base font-medium text-slate-700 dark:text-slate-300">
                {t('mode.easyDesc')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleContinue('NORMAL')}
              className={`lb-card flex flex-col items-center rounded-2xl border-4 p-6 text-center transition hover:scale-[1.01] ${
                chosenMode === 'NORMAL'
                  ? 'border-blood-600 bg-blood-50 dark:bg-rose-950/30'
                  : 'border-slate-300 bg-slate-50 dark:border-slate-600 dark:bg-slate-900'
              }`}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blood-600 text-white">
                <MonitorSmartphone className="h-9 w-9" aria-hidden="true" />
              </div>
              <span className="mt-4 text-2xl font-black text-slate-900 dark:text-white">
                {t('mode.normal')}
              </span>
              <span className="mt-2 text-base font-medium text-slate-700 dark:text-slate-300">
                {t('mode.normalDesc')}
              </span>
            </button>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-center text-sm font-semibold text-slate-600 dark:text-slate-300">
            <AlertCircle className="h-4 w-4 text-blood-600" aria-hidden="true" />
            <span>{t('policy.freeServiceNotice')}</span>
          </div>
        </section>
      </div>
    </main>
  );
};
