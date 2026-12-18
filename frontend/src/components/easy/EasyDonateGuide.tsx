import React, { useState } from 'react';
import { ArrowLeft, Home, Volume2, HeartHandshake, Check, X, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { speechService } from '../../services/speechService';

interface Props {
  onBackHome: () => void;
  onProceedToSignup: () => void;
}

export const EasyDonateGuide: React.FC<Props> = ({ onBackHome, onProceedToSignup }) => {
  const { t, speakText } = useI18n();
  const { slowVoice } = useAccessibility();
  const [willingVoluntary, setWillingVoluntary] = useState<boolean | null>(null);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="lb-touch-target inline-flex items-center gap-2 rounded-2xl border-2 border-slate-400 bg-white px-5 py-3 text-lg font-extrabold text-slate-900 dark:bg-slate-800 dark:text-white"
        >
          <ArrowLeft className="h-6 w-6" />
          <span>{t('common.back')}</span>
        </button>

        <button
          type="button"
          onClick={() => speakText(`${t('easy.wantDonateAudio')} ${t('donor.medicalDisclaimer')}`, slowVoice)}
          className="lb-touch-target inline-flex items-center gap-2 rounded-2xl bg-indigo-700 px-5 py-3 text-lg font-extrabold text-white"
        >
          <Volume2 className="h-6 w-6" />
          <span>{t('common.repeatVoice')}</span>
        </button>

        <button
          type="button"
          onClick={onBackHome}
          className="lb-touch-target inline-flex items-center gap-2 rounded-2xl border-2 border-slate-400 bg-white px-5 py-3 text-lg font-extrabold text-slate-900 dark:bg-slate-800 dark:text-white"
        >
          <Home className="h-6 w-6" />
          <span>{t('common.home')}</span>
        </button>
      </div>

      <section className="lb-card rounded-3xl border-4 border-humanity-600 bg-white p-6 text-center dark:bg-slate-900">
        <HeartHandshake className="mx-auto h-16 w-16 text-humanity-600" />
        <h2 className="mt-3 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
          {t('easy.wantDonate')}
        </h2>
        <p className="mt-3 rounded-2xl bg-emerald-50 p-4 text-base font-bold text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          {t('policy.zeroMoney')}
        </p>

        <div className="mt-4 flex items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-start text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
          <ShieldAlert className="h-7 w-7 shrink-0 text-amber-600" />
          <p className="text-base font-semibold">{t('donor.medicalDisclaimer')}</p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setWillingVoluntary(true);
              speechService.playTone('success');
              onProceedToSignup();
            }}
            className="lb-easy-tile flex flex-col items-center justify-center gap-2 rounded-3xl border-4 border-emerald-900 bg-humanity-600 p-6 text-white"
          >
            <Check className="h-12 w-12" />
            <span className="text-2xl font-black">{t('common.yes')} — {t('nav.signup')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setWillingVoluntary(false);
              onBackHome();
            }}
            className="lb-easy-tile flex flex-col items-center justify-center gap-2 rounded-3xl border-4 border-slate-500 bg-slate-700 p-6 text-white"
          >
            <X className="h-12 w-12" />
            <span className="text-2xl font-black">{t('common.no')} — {t('common.home')}</span>
          </button>
        </div>

        {willingVoluntary && (
          <div className="mt-4 inline-flex items-center gap-2 text-humanity-700 font-bold">
            <CheckCircle2 className="h-5 w-5" />
            <span>{t('common.confirm')}</span>
          </div>
        )}
      </section>
    </div>
  );
};
