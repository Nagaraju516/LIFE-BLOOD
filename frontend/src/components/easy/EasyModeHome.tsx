import React from 'react';
import { Droplet, HeartHandshake, Building2, Mic, HelpCircle, Siren, Volume2, PhoneCall } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { speechService } from '../../services/speechService';

export type EasyView = 'HOME' | 'NEED_BLOOD' | 'DONATE' | 'HOSPITAL' | 'HELP' | 'SOS';

interface Props {
  onNavigate: (view: EasyView) => void;
  onOpenVoice: () => void;
}

export const EasyModeHome: React.FC<Props> = ({ onNavigate, onOpenVoice }) => {
  const { t, speakText } = useI18n();
  const { slowVoice } = useAccessibility();

  const triggerTile = (audioKey: string, action: () => void) => {
    speechService.playTone('success');
    speakText(t(audioKey), slowVoice);
    action();
  };

  const tiles: Array<{
    id: string;
    labelKey: string;
    audioKey: string;
    icon: React.ReactNode;
    bgClass: string;
    action: () => void;
  }> = [
    {
      id: 'need-blood',
      labelKey: 'easy.needBlood',
      audioKey: 'easy.needBloodAudio',
      icon: <Droplet className="h-14 w-14 fill-current" aria-hidden="true" />,
      bgClass: 'bg-blood-600 hover:bg-blood-700 text-white border-blood-800',
      action: () => onNavigate('NEED_BLOOD'),
    },
    {
      id: 'want-donate',
      labelKey: 'easy.wantDonate',
      audioKey: 'easy.wantDonateAudio',
      icon: <HeartHandshake className="h-14 w-14" aria-hidden="true" />,
      bgClass: 'bg-humanity-600 hover:bg-humanity-700 text-white border-humanity-700',
      action: () => onNavigate('DONATE'),
    },
    {
      id: 'find-hospital',
      labelKey: 'easy.findHospital',
      audioKey: 'easy.findHospitalAudio',
      icon: <Building2 className="h-14 w-14" aria-hidden="true" />,
      bgClass: 'bg-sky-700 hover:bg-sky-800 text-white border-sky-900',
      action: () => onNavigate('HOSPITAL'),
    },
    {
      id: 'speak-app',
      labelKey: 'easy.speakApp',
      audioKey: 'easy.speakAppAudio',
      icon: <Mic className="h-14 w-14" aria-hidden="true" />,
      bgClass: 'bg-indigo-700 hover:bg-indigo-800 text-white border-indigo-900',
      action: onOpenVoice,
    },
    {
      id: 'need-help',
      labelKey: 'easy.needHelp',
      audioKey: 'easy.needHelpAudio',
      icon: <HelpCircle className="h-14 w-14" aria-hidden="true" />,
      bgClass: 'bg-amber-500 hover:bg-amber-600 text-slate-950 border-amber-700',
      action: () => onNavigate('HELP'),
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      {/* Always-Visible Giant Red SOS Button */}
      <div className="mb-6">
        <button
          type="button"
          onClick={() => {
            speechService.playTone('sos');
            speakText(t('easy.sosAudio'), slowVoice);
            onNavigate('SOS');
          }}
          className="lb-easy-tile flex w-full items-center justify-center gap-4 rounded-3xl border-4 border-red-950 bg-red-600 px-6 py-6 text-white shadow-xl transition hover:bg-red-700"
        >
          <Siren className="h-14 w-14 animate-pulse shrink-0" aria-hidden="true" />
          <span className="text-2xl sm:text-4xl font-black tracking-wide">{t('easy.sos')}</span>
        </button>
      </div>

      {/* Picture-First Big Action Tiles */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {tiles.map((tile) => (
          <div key={tile.id} className="relative">
            <button
              type="button"
              onClick={() => triggerTile(tile.audioKey, tile.action)}
              className={`lb-easy-tile flex w-full flex-col items-center justify-center gap-4 rounded-3xl border-4 p-7 text-center shadow-lg transition ${tile.bgClass}`}
            >
              {tile.icon}
              <span className="text-xl sm:text-2xl font-black leading-snug">{t(tile.labelKey)}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                speakText(t(tile.audioKey), slowVoice);
              }}
              aria-label={`${t('lang.listen')} - ${t(tile.labelKey)}`}
              className="lb-touch-target absolute top-3 end-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow-md hover:bg-white"
            >
              <Volume2 className="h-6 w-6 text-blood-700" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      {/* Simple Visual Emergency Helpline Footer Card */}
      <div className="lb-card mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-slate-300 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-center gap-3">
          <PhoneCall className="h-9 w-9 text-blood-600 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-lg font-black text-slate-900 dark:text-white">112 / 108 / 104</p>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {t('policy.freeServiceNotice')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => speakText(`${t('policy.freeServiceNotice')}. 112, 108, 104.`, slowVoice)}
          className="lb-touch-target inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 font-bold text-white dark:bg-white dark:text-slate-900"
        >
          <Volume2 className="h-5 w-5" aria-hidden="true" />
          <span>{t('lang.listen')}</span>
        </button>
      </div>
    </div>
  );
};
