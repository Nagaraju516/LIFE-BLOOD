import React from 'react';
import { Droplet, Building2, BellRing, ShieldCheck, CheckCircle2, Volume2, ArrowRight } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useAccessibility } from '../context/AccessibilityContext';

/**
 * Simple in-app visual process diagram helping first-time and non-literate users
 * understand how emergency blood coordination works without reading long paragraphs.
 */
export const EasyVisualProcessGuide: React.FC = () => {
  const { t, speakText } = useI18n();
  const { slowVoice } = useAccessibility();

  const steps = [
    {
      num: 1,
      icon: <Droplet className="h-9 w-9 text-blood-600" />,
      title: t('easy.needBlood'),
      desc: t('easy.selectBloodGroupPrompt'),
    },
    {
      num: 2,
      icon: <Building2 className="h-9 w-9 text-sky-700" />,
      title: t('nav.hospital'),
      desc: t('request.hospital'),
    },
    {
      num: 3,
      icon: <BellRing className="h-9 w-9 text-amber-600" />,
      title: t('nav.donor'),
      desc: t('night.title'),
    },
    {
      num: 4,
      icon: <ShieldCheck className="h-9 w-9 text-humanity-600" />,
      title: t('nav.bloodBank'),
      desc: t('matching.disclaimer'),
    },
  ];

  return (
    <section
      aria-label="Visual Emergency Process Diagram"
      className="lb-card rounded-3xl border-2 border-slate-300 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-humanity-600" />
          <span>{t('app.tagline')}</span>
        </h3>
        <button
          type="button"
          onClick={() =>
            speakText(steps.map((s) => `${s.num}. ${s.title}`).join('. '), slowVoice)
          }
          className="lb-touch-target inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white dark:bg-white dark:text-slate-900"
        >
          <Volume2 className="h-4 w-4" />
          <span>{t('lang.listen')}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
        {steps.map((s, idx) => (
          <div
            key={s.num}
            className="relative flex flex-col items-center rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-700 dark:bg-slate-800"
          >
            <span className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-blood-600 text-xs font-black text-white">
              {s.num}
            </span>
            {s.icon}
            <p className="mt-2 text-sm font-black text-slate-900 dark:text-white">{s.title}</p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{s.desc}</p>
            {idx < steps.length - 1 && (
              <ArrowRight
                className="hidden sm:block absolute -end-3 top-1/2 -translate-y-1/2 h-5 w-5 text-blood-600 bg-white rounded-full dark:bg-slate-900"
                aria-hidden="true"
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
