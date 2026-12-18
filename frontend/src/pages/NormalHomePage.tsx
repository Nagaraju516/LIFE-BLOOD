import React from 'react';
import { Link } from 'react-router-dom';
import { Siren, Droplet, MapPin, HeartHandshake, Moon, Mic, BookOpen, BarChart3, Users } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { EasyVisualProcessGuide } from '../components/EasyVisualProcessGuide';

interface Props {
  onOpenVoice: () => void;
}

export const NormalHomePage: React.FC<Props> = ({ onOpenVoice }) => {
  const { t } = useI18n();

  const cards = [
    { to: '/sos', title: t('nav.sos'), desc: t('sos.noLoginNotice'), icon: <Siren className="h-7 w-7 text-red-600" />, border: 'border-red-500 bg-red-50/70' },
    { to: '/requests', title: t('nav.requests'), desc: 'Whole Blood, PRBC, Platelets & Plasma', icon: <Droplet className="h-7 w-7 text-blood-600" />, border: 'border-slate-200' },
    { to: '/locator', title: t('nav.locator'), desc: 'Verified Hospitals, Blood Banks & Helplines', icon: <MapPin className="h-7 w-7 text-sky-600" />, border: 'border-slate-200' },
    { to: '/donor', title: t('nav.donor'), desc: 'Profile, Calendar & Eligibility Reminders', icon: <HeartHandshake className="h-7 w-7 text-humanity-600" />, border: 'border-slate-200' },
    { to: '/night', title: t('nav.night'), desc: t('night.disclaimer'), icon: <Moon className="h-7 w-7 text-indigo-600" />, border: 'border-slate-200' },
    { to: '/community', title: t('nav.community'), desc: 'Volunteers, NGOs & Donation Camps', icon: <Users className="h-7 w-7 text-emerald-700" />, border: 'border-slate-200' },
    { to: '/awareness', title: t('nav.awareness'), desc: 'Calendar, Myths vs Facts & Quiz Game', icon: <BookOpen className="h-7 w-7 text-amber-600" />, border: 'border-slate-200' },
    { to: '/impact', title: t('nav.impact'), desc: 'Verified Life Impact & District Reports', icon: <BarChart3 className="h-7 w-7 text-slate-700" />, border: 'border-slate-200' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-8">
      <section className="rounded-3xl bg-gradient-to-r from-blood-700 via-blood-600 to-rose-700 p-6 sm:p-10 text-white shadow-xl">
        <p className="text-xs font-black uppercase tracking-widest text-rose-100">{t('policy.zeroMoney')}</p>
        <h1 className="mt-2 text-3xl sm:text-5xl font-black">{t('app.name')}</h1>
        <p className="mt-2 text-lg sm:text-xl font-bold text-rose-50">{t('app.tagline')}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/sos" className="lb-touch-target inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-base font-black text-blood-700 shadow">
            <Siren className="h-5 w-5" />
            <span>{t('easy.sos')}</span>
          </Link>
          <button type="button" onClick={onOpenVoice} className="lb-touch-target inline-flex items-center gap-2 rounded-2xl border-2 border-white bg-blood-800/60 px-6 py-3.5 text-base font-black text-white">
            <Mic className="h-5 w-5" />
            <span>{t('easy.speakApp')}</span>
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className={`lb-card rounded-2xl border-2 p-5 transition hover:shadow-md bg-white dark:bg-slate-900 dark:border-slate-700 ${c.border}`}>
            {c.icon}
            <h2 className="mt-3 text-lg font-black text-slate-900 dark:text-white">{c.title}</h2>
            <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">{c.desc}</p>
          </Link>
        ))}
      </section>

      <EasyVisualProcessGuide />
    </div>
  );
};
