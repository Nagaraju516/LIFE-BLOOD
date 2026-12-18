import React, { useState } from 'react';
import { ArrowLeft, Home, Volume2, Check, X, Droplet, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { speechService } from '../../services/speechService';
import { apiRequest } from '../../services/apiClient';

interface Props {
  onBackHome: () => void;
}

const BLOOD_GROUPS = [
  { code: 'O_POS', label: 'O+' },
  { code: 'O_NEG', label: 'O-' },
  { code: 'A_POS', label: 'A+' },
  { code: 'A_NEG', label: 'A-' },
  { code: 'B_POS', label: 'B+' },
  { code: 'B_NEG', label: 'B-' },
  { code: 'AB_POS', label: 'AB+' },
  { code: 'AB_NEG', label: 'AB-' },
];

export const EasyBloodRequestWizard: React.FC<Props> = ({ onBackHome }) => {
  const { t, speakText } = useI18n();
  const { slowVoice } = useAccessibility();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [bloodGroup, setBloodGroup] = useState<string>('O_POS');
  const [bloodLabel, setBloodLabel] = useState<string>('O+');
  const [isEmergency, setIsEmergency] = useState<boolean>(true);
  const [hospitalOrCity, setHospitalOrCity] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [resultCode, setResultCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGroupPick = (code: string, label: string) => {
    setBloodGroup(code);
    setBloodLabel(label);
    speechService.playTone('success');
    speakText(t('easy.confirmPrompt', { group: label }), slowVoice);
    setStep(2);
  };

  const handleUrgencyPick = (urgent: boolean) => {
    setIsEmergency(urgent);
    speechService.playTone('success');
    speakText(t('voice.askHospital'), slowVoice);
    setStep(3);
  };

  const handleFinalSubmit = async () => {
    setErrorMsg(null);
    if (!navigator.onLine) {
      speechService.playTone('error');
      setErrorMsg(t('common.offlineWarning'));
      speakText(t('common.offlineWarning'), slowVoice);
      return;
    }
    if (!contactPhone.trim() || !hospitalOrCity.trim()) {
      speechService.playTone('error');
      setErrorMsg(`${t('request.hospital')} & ${t('auth.phone')}`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiRequest<{ trackingCode: string }>('/emergency/sos', {
        method: 'POST',
        body: JSON.stringify({
          bloodGroup,
          componentCode: 'WHOLE_BLOOD',
          unitsRequired: 1,
          priority: isEmergency ? 'CRITICAL' : 'HIGH',
          hospitalName: hospitalOrCity.trim(),
          city: hospitalOrCity.trim(),
          district: hospitalOrCity.trim(),
          contactPhone: contactPhone.trim(),
          patientDisplayName: 'Easy Mode Patient',
          confirmedEmergency: true,
          locationConsentGranted: false,
        }),
      });
      setResultCode(response.trackingCode);
      speechService.playTone('success');
      speakText(`${t('common.confirm')} ${response.trackingCode}`, slowVoice);
      setStep(4);
    } catch (err) {
      speechService.playTone('error');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach server');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      {/* Always Present Top Nav: Back + Home + Repeat Audio */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => (step > 1 && step < 4 ? setStep((s) => (s - 1) as 1 | 2 | 3) : onBackHome())}
          className="lb-touch-target inline-flex items-center gap-2 rounded-2xl border-2 border-slate-400 bg-white px-5 py-3 text-lg font-extrabold text-slate-900 dark:bg-slate-800 dark:text-white"
        >
          <ArrowLeft className="h-6 w-6" />
          <span>{t('common.back')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            const promptText =
              step === 1
                ? t('easy.selectBloodGroupPrompt')
                : step === 2
                ? t('easy.isEmergencyPrompt')
                : t('easy.confirmPrompt', { group: bloodLabel });
            speakText(promptText, slowVoice);
          }}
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

      {/* Visual Step Progress */}
      <div className="mb-6">
        <p className="mb-2 text-center text-lg font-extrabold text-slate-700 dark:text-slate-200">
          {t('easy.stepProgress', { current: step, total: 4 })}
        </p>
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className={`h-4 rounded-full ${idx <= step ? 'bg-blood-600' : 'bg-slate-300 dark:bg-slate-700'}`}
            />
          ))}
        </div>
      </div>

      {step === 1 && (
        <section className="lb-card rounded-3xl border-4 border-blood-600 bg-white p-6 dark:bg-slate-900">
          <h2 className="mb-6 text-center text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {t('easy.selectBloodGroupPrompt')}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg.code}
                type="button"
                onClick={() => handleGroupPick(bg.code, bg.label)}
                className="lb-easy-tile flex flex-col items-center justify-center gap-2 rounded-2xl border-4 border-blood-600 bg-blood-50 p-5 text-blood-800 hover:bg-blood-600 hover:text-white dark:bg-slate-800 dark:text-white"
              >
                <Droplet className="h-10 w-10 fill-current" aria-hidden="true" />
                <span className="text-3xl font-black">{bg.label}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="lb-card rounded-3xl border-4 border-amber-500 bg-white p-6 text-center dark:bg-slate-900">
          <h2 className="mb-6 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {t('easy.isEmergencyPrompt')} ({bloodLabel})
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleUrgencyPick(true)}
              className="lb-easy-tile flex flex-col items-center justify-center gap-3 rounded-3xl border-4 border-red-800 bg-red-600 p-8 text-white"
            >
              <Check className="h-14 w-14" />
              <span className="text-3xl font-black">{t('common.yes')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleUrgencyPick(false)}
              className="lb-easy-tile flex flex-col items-center justify-center gap-3 rounded-3xl border-4 border-slate-600 bg-slate-700 p-8 text-white"
            >
              <X className="h-14 w-14" />
              <span className="text-3xl font-black">{t('common.no')}</span>
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="lb-card rounded-3xl border-4 border-humanity-600 bg-white p-6 dark:bg-slate-900">
          <h2 className="mb-4 text-center text-2xl font-black text-slate-900 dark:text-white">
            {t('easy.confirmPrompt', { group: bloodLabel })}
          </h2>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-lg font-bold text-slate-800 dark:text-white">
                {t('request.hospital')} / {t('request.city')}
              </label>
              <input
                type="text"
                value={hospitalOrCity}
                onChange={(e) => setHospitalOrCity(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-400 p-4 text-xl font-bold dark:bg-slate-800 dark:text-white"
                placeholder="Gandhi Hospital, Hyderabad"
              />
            </div>

            <div>
              <label className="mb-1 block text-lg font-bold text-slate-800 dark:text-white">
                {t('auth.phone')}
              </label>
              <input
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full rounded-2xl border-2 border-slate-400 p-4 text-xl font-bold dark:bg-slate-800 dark:text-white"
                placeholder="98XXXXXXXX"
              />
            </div>

            {errorMsg && (
              <div role="alert" className="flex items-center gap-2 rounded-2xl bg-red-100 p-4 text-red-900 font-bold">
                <AlertTriangle className="h-6 w-6 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleFinalSubmit}
              className="lb-easy-tile flex w-full items-center justify-center gap-3 rounded-3xl border-4 border-emerald-900 bg-humanity-600 p-6 text-2xl font-black text-white disabled:opacity-60"
            >
              <Check className="h-9 w-9" />
              <span>{submitting ? t('common.loading') : t('common.confirm')}</span>
            </button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="lb-card rounded-3xl border-4 border-humanity-600 bg-emerald-50 p-8 text-center dark:bg-slate-900">
          <CheckCircle2 className="mx-auto h-20 w-20 text-humanity-600" />
          <h2 className="mt-4 text-3xl font-black text-slate-900 dark:text-white">
            {resultCode}
          </h2>
          <p className="mt-3 text-lg font-semibold text-slate-700 dark:text-slate-200">
            {t('sos.honestDisclaimer')}
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="lb-easy-tile mt-6 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-8 py-4 text-xl font-black text-white"
          >
            <Home className="h-6 w-6" />
            <span>{t('common.home')}</span>
          </button>
        </section>
      )}
    </div>
  );
};
