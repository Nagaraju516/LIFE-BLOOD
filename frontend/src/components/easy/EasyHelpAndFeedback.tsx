import React, { useState } from 'react';
import { ArrowLeft, Home, Volume2, PhoneCall, Star, Mic, CheckCircle2, Users } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { speechService } from '../../services/speechService';
import { apiRequest } from '../../services/apiClient';
import { EasyVisualProcessGuide } from '../EasyVisualProcessGuide';

interface Props {
  onBackHome: () => void;
}

export const EasyHelpAndFeedback: React.FC<Props> = ({ onBackHome }) => {
  const { t, languageMeta, speakText } = useI18n();
  const { slowVoice } = useAccessibility();

  const [rating, setRating] = useState<number>(5);
  const [voiceNote, setVoiceNote] = useState<string>('');
  const [listening, setListening] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [volunteerRequested, setVolunteerRequested] = useState<boolean>(false);
  const [volunteerPhone, setVolunteerPhone] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleVoiceFeedback = async () => {
    setStatusMsg(null);
    if (!speechService.isSttSupported()) {
      setStatusMsg(t('voice.micUnavailable'));
      speakText(t('voice.micUnavailable'), slowVoice);
      return;
    }
    setListening(true);
    try {
      const res = await speechService.listenOnce(languageMeta.bcp47);
      setVoiceNote(res.transcript);
      speechService.playTone('success');
    } catch {
      speechService.playTone('error');
      setStatusMsg(t('voice.errorExplain'));
    } finally {
      setListening(false);
    }
  };

  const handleFeedbackSubmit = async () => {
    setStatusMsg(null);
    if (!navigator.onLine) {
      setStatusMsg(t('common.offlineWarning'));
      return;
    }
    try {
      await apiRequest('/feedback', {
        method: 'POST',
        body: JSON.stringify({
          category: 'APP_EXPERIENCE',
          rating,
          message: voiceNote || `Easy Mode ${rating}/5`,
          voiceTranscript: voiceNote || null,
          anonymous: true,
          suggestion: false,
        }),
      });
      speechService.playTone('success');
      setSubmitted(true);
    } catch (err) {
      speechService.playTone('error');
      setStatusMsg(err instanceof Error ? err.message : 'Server unavailable');
    }
  };

  const handleVolunteerHelp = async () => {
    setStatusMsg(null);
    if (!volunteerPhone.trim()) {
      setStatusMsg(t('auth.phone'));
      return;
    }
    if (!navigator.onLine) {
      setStatusMsg(t('common.offlineWarning'));
      return;
    }
    try {
      await apiRequest('/volunteers/assist-request', {
        method: 'POST',
        body: JSON.stringify({ phone: volunteerPhone.trim(), language: languageMeta.code }),
      });
      speechService.playTone('success');
      setVolunteerRequested(true);
    } catch (err) {
      speechService.playTone('error');
      setStatusMsg(err instanceof Error ? err.message : 'Unable to send help request');
    }
  };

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
          onClick={() => speakText(t('easy.needHelpAudio'), slowVoice)}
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

      {/* Visual Step Diagram */}
      <EasyVisualProcessGuide />

      {/* Human Volunteer Assistance */}
      <section className="lb-card rounded-3xl border-4 border-amber-500 bg-amber-50 p-6 dark:bg-slate-900">
        <div className="flex items-center gap-3 mb-3">
          <Users className="h-8 w-8 text-amber-700" />
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            {t('easy.volunteerAssist')}
          </h2>
        </div>

        {volunteerRequested ? (
          <div className="flex items-center gap-3 rounded-2xl bg-emerald-100 p-4 text-emerald-900 font-bold">
            <CheckCircle2 className="h-7 w-7 shrink-0" />
            <span>{t('common.confirm')}</span>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="tel"
              value={volunteerPhone}
              onChange={(e) => setVolunteerPhone(e.target.value)}
              placeholder={t('auth.phone')}
              className="flex-1 rounded-2xl border-2 border-slate-400 p-4 text-lg font-bold dark:bg-slate-800 dark:text-white"
            />
            <button
              type="button"
              onClick={handleVolunteerHelp}
              className="lb-touch-target inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-600 px-6 py-4 text-lg font-black text-white hover:bg-amber-700"
            >
              <PhoneCall className="h-6 w-6" />
              <span>{t('common.submit')}</span>
            </button>
          </div>
        )}
      </section>

      {/* Picture + Voice Feedback */}
      <section className="lb-card rounded-3xl border-4 border-slate-300 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">
          {t('feedback.title')}
        </h2>

        {submitted ? (
          <div className="flex items-center gap-3 rounded-2xl bg-emerald-100 p-5 text-emerald-900 font-bold text-lg">
            <CheckCircle2 className="h-8 w-8" />
            <span>{t('common.confirm')}</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-center gap-3" role="radiogroup" aria-label={t('feedback.rating')}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => {
                    setRating(star);
                    speechService.playTone('success');
                  }}
                  aria-label={`${star} stars`}
                  className={`lb-touch-target rounded-2xl p-3 border-2 ${
                    star <= rating
                      ? 'border-amber-500 bg-amber-100 text-amber-600'
                      : 'border-slate-300 bg-slate-100 text-slate-400'
                  }`}
                >
                  <Star className={`h-9 w-9 ${star <= rating ? 'fill-current' : ''}`} />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleVoiceFeedback}
                className="lb-touch-target inline-flex items-center gap-2 rounded-2xl bg-indigo-700 px-5 py-3 text-lg font-bold text-white"
              >
                <Mic className="h-6 w-6" />
                <span>{listening ? t('voice.listening') : t('voice.tapToSpeak')}</span>
              </button>
            </div>

            <textarea
              rows={2}
              value={voiceNote}
              onChange={(e) => setVoiceNote(e.target.value)}
              placeholder={t('feedback.title')}
              className="w-full rounded-2xl border-2 border-slate-300 p-4 text-lg dark:bg-slate-800 dark:text-white"
            />

            {statusMsg && (
              <p role="alert" className="text-sm font-bold text-red-700 dark:text-red-400">
                {statusMsg}
              </p>
            )}

            <button
              type="button"
              onClick={handleFeedbackSubmit}
              className="lb-easy-tile w-full rounded-2xl bg-humanity-600 p-4 text-xl font-black text-white"
            >
              {t('common.submit')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
