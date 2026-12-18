import React, { useState } from 'react';
import { Mic, Volume2, RotateCcw, Check, X, Keyboard, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { speechService } from '../services/speechService';
import { apiRequest } from '../services/apiClient';

interface Props {
  open: boolean;
  onClose: () => void;
  onNavigateRoute: (path: string) => void;
}

type VoiceStage = 'IDLE' | 'ASK_INTENT' | 'ASK_BLOOD_GROUP' | 'CONFIRM_BLOOD_GROUP' | 'ASK_HOSPITAL' | 'CONFIRM_SUBMIT' | 'DONE';

const BLOOD_PATTERNS: Array<{ code: string; label: string; regex: RegExp }> = [
  { code: 'O_POS', label: 'O+', regex: /\b(o\s*pos|o\+|ఓ\s*పాజిటివ్|ओ\s*पॉजिटिव)/i },
  { code: 'O_NEG', label: 'O-', regex: /\b(o\s*neg|o-|ఓ\s*నెగటివ్|ओ\s*नेगेटिव)/i },
  { code: 'A_POS', label: 'A+', regex: /\b(a\s*pos|a\+|ఏ\s*పాజిటివ్|ए\s*पॉजिटिव)/i },
  { code: 'A_NEG', label: 'A-', regex: /\b(a\s*neg|a-|ఏ\s*నెగటివ్)/i },
  { code: 'B_POS', label: 'B+', regex: /\b(b\s*pos|b\+|బి\s*పాజిటివ్|बी\s*पॉजिटिव)/i },
  { code: 'B_NEG', label: 'B-', regex: /\b(b\s*neg|b-|బి\s*నెగటివ్)/i },
  { code: 'AB_POS', label: 'AB+', regex: /\b(ab\s*pos|ab\+)/i },
  { code: 'AB_NEG', label: 'AB-', regex: /\b(ab\s*neg|ab-)/i },
];

export const VoiceAssistantModal: React.FC<Props> = ({ open, onClose, onNavigateRoute }) => {
  const { t, languageMeta, speakText } = useI18n();
  const { slowVoice } = useAccessibility();

  const [stage, setStage] = useState<VoiceStage>('ASK_INTENT');
  const [transcript, setTranscript] = useState('');
  const [capturedGroup, setCapturedGroup] = useState('O_POS');
  const [capturedGroupLabel, setCapturedGroupLabel] = useState('O+');
  const [capturedHospital, setCapturedHospital] = useState('');
  const [capturedPhone, setCapturedPhone] = useState('');
  const [listening, setListening] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);

  if (!open) return null;

  const micSupported = speechService.isSttSupported();

  const handleListen = async () => {
    setStatusMessage(null);
    if (!micSupported) {
      setStatusMessage(t('voice.micUnavailable'));
      speakText(t('voice.micUnavailable'), slowVoice);
      return;
    }
    setListening(true);
    try {
      const res = await speechService.listenOnce(languageMeta.bcp47);
      setTranscript(res.transcript);
      processCapturedText(res.transcript);
    } catch {
      speechService.playTone('error');
      setStatusMessage(t('voice.errorExplain'));
      speakText(t('voice.errorExplain'), slowVoice);
    } finally {
      setListening(false);
    }
  };

  const processCapturedText = (raw: string) => {
    const text = raw.toLowerCase();
    if (stage === 'ASK_INTENT') {
      if (text.includes('sos') || text.includes('emergency') || text.includes('blood') || text.includes('రక్తం') || text.includes('रक्त')) {
        setStage('ASK_BLOOD_GROUP');
        speakText(t('voice.askBloodGroup'), slowVoice);
        return;
      }
      if (text.includes('hospital') || text.includes('ఆసుపత్రి') || text.includes('अस्पताल')) {
        onNavigateRoute('/locator');
        onClose();
        return;
      }
      if (text.includes('donor') || text.includes('దాత')) {
        onNavigateRoute('/donor');
        onClose();
        return;
      }
      setStage('ASK_BLOOD_GROUP');
      speakText(t('voice.askBloodGroup'), slowVoice);
      return;
    }

    if (stage === 'ASK_BLOOD_GROUP') {
      const found = BLOOD_PATTERNS.find((p) => p.regex.test(raw)) ?? BLOOD_PATTERNS[0];
      setCapturedGroup(found.code);
      setCapturedGroupLabel(found.label);
      setStage('CONFIRM_BLOOD_GROUP');
      speakText(t('voice.confirmBloodGroup', { group: found.label }), slowVoice);
      return;
    }

    if (stage === 'CONFIRM_BLOOD_GROUP') {
      if (text.includes('yes') || text.includes('అవును') || text.includes('हाँ') || text.includes('ஆம்')) {
        setStage('ASK_HOSPITAL');
        speakText(t('voice.askHospital'), slowVoice);
      } else {
        setStage('ASK_BLOOD_GROUP');
        speakText(t('voice.askBloodGroup'), slowVoice);
      }
      return;
    }

    if (stage === 'ASK_HOSPITAL') {
      setCapturedHospital(raw.trim());
      setStage('CONFIRM_SUBMIT');
      speakText(t('easy.confirmPrompt', { group: capturedGroupLabel }), slowVoice);
    }
  };

  const handleSubmitConfirmedEmergency = async () => {
    setStatusMessage(null);
    if (!navigator.onLine) {
      setStatusMessage(t('common.offlineWarning'));
      speakText(t('common.offlineWarning'), slowVoice);
      return;
    }
    if (!capturedHospital.trim() || !capturedPhone.trim()) {
      setStatusMessage(`${t('request.hospital')} & ${t('auth.phone')}`);
      return;
    }
    try {
      const res = await apiRequest<{ trackingCode: string }>('/emergency/sos', {
        method: 'POST',
        body: JSON.stringify({
          bloodGroup: capturedGroup,
          componentCode: 'WHOLE_BLOOD',
          unitsRequired: 1,
          priority: 'CRITICAL',
          hospitalName: capturedHospital.trim(),
          city: capturedHospital.trim(),
          district: capturedHospital.trim(),
          contactPhone: capturedPhone.trim(),
          patientDisplayName: 'Voice Assisted Request',
          confirmedEmergency: true,
          locationConsentGranted: false,
        }),
      });
      setTrackingCode(res.trackingCode);
      setStage('DONE');
      speechService.playTone('success');
      speakText(`${t('common.confirm')} ${res.trackingCode}`, slowVoice);
    } catch (err) {
      speechService.playTone('error');
      setStatusMessage(err instanceof Error ? err.message : 'Server error');
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={t('voice.title')} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="lb-card w-full max-w-xl rounded-3xl border-4 border-indigo-600 bg-white p-6 shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Mic className="h-7 w-7 text-indigo-600" />
            <span>{t('voice.title')} ({languageMeta.nativeName})</span>
          </h2>
          <button type="button" onClick={onClose} aria-label={t('common.close')} className="lb-touch-target rounded-xl border p-2">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Mic button + Repeat */}
        <div className="flex flex-wrap gap-3 mb-4">
          <button
            type="button"
            onClick={() => void handleListen()}
            className="lb-touch-target flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-700 px-5 py-4 text-lg font-black text-white hover:bg-indigo-800"
          >
            <Mic className={`h-6 w-6 ${listening ? 'animate-pulse' : ''}`} />
            <span>{listening ? t('voice.listening') : t('voice.tapToSpeak')}</span>
          </button>
          <button
            type="button"
            onClick={() => speechService.repeatLast()}
            className="lb-touch-target inline-flex items-center gap-2 rounded-2xl border-2 border-slate-400 px-4 py-3 font-bold"
          >
            <RotateCcw className="h-5 w-5" />
            <span>{t('common.repeatVoice')}</span>
          </button>
        </div>

        {!micSupported && (
          <div className="mb-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs font-bold text-amber-950 border border-amber-300">
            <Keyboard className="h-5 w-5 shrink-0 text-amber-700" />
            <span>{t('voice.micUnavailable')}</span>
          </div>
        )}

        {transcript && (
          <div className="mb-4 rounded-xl bg-slate-100 p-3 text-sm font-semibold dark:bg-slate-800">
            Captured: "{transcript}"
          </div>
        )}

        {statusMessage && (
          <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl bg-red-100 p-3 text-sm font-bold text-red-900">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Touch & Keyboard Fallback Controls at Every Stage */}
        {stage === 'ASK_INTENT' && (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => { setStage('ASK_BLOOD_GROUP'); speakText(t('voice.askBloodGroup'), slowVoice); }} className="lb-touch-target rounded-2xl bg-blood-600 p-4 font-black text-white">
              {t('easy.needBlood')}
            </button>
            <button type="button" onClick={() => { onNavigateRoute('/locator'); onClose(); }} className="lb-touch-target rounded-2xl bg-sky-700 p-4 font-black text-white">
              {t('easy.findHospital')}
            </button>
            <button type="button" onClick={() => { onNavigateRoute('/donor'); onClose(); }} className="lb-touch-target rounded-2xl bg-humanity-600 p-4 font-black text-white">
              {t('easy.wantDonate')}
            </button>
            <button type="button" onClick={() => { onNavigateRoute('/feedback'); onClose(); }} className="lb-touch-target rounded-2xl bg-amber-600 p-4 font-black text-white">
              {t('nav.feedback')}
            </button>
          </div>
        )}

        {stage === 'ASK_BLOOD_GROUP' && (
          <div className="space-y-3">
            <p className="font-bold flex items-center gap-2">
              <Volume2 className="h-5 w-5 text-indigo-600" />
              <span>{t('voice.askBloodGroup')}</span>
            </p>
            <div className="grid grid-cols-4 gap-2">
              {BLOOD_PATTERNS.map((bg) => (
                <button
                  key={bg.code}
                  type="button"
                  onClick={() => {
                    setCapturedGroup(bg.code);
                    setCapturedGroupLabel(bg.label);
                    setStage('CONFIRM_BLOOD_GROUP');
                    speakText(t('voice.confirmBloodGroup', { group: bg.label }), slowVoice);
                  }}
                  className="lb-touch-target rounded-xl border-2 border-blood-600 bg-blood-50 py-3 font-black text-blood-800"
                >
                  {bg.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {stage === 'CONFIRM_BLOOD_GROUP' && (
          <div className="space-y-4 text-center">
            <p className="text-lg font-black">{t('voice.confirmBloodGroup', { group: capturedGroupLabel })}</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setStage('ASK_HOSPITAL');
                  speakText(t('voice.askHospital'), slowVoice);
                }}
                className="lb-touch-target inline-flex items-center justify-center gap-2 rounded-2xl bg-humanity-600 py-4 text-xl font-black text-white"
              >
                <Check className="h-6 w-6" />
                <span>{t('common.yes')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStage('ASK_BLOOD_GROUP');
                  speakText(t('voice.askBloodGroup'), slowVoice);
                }}
                className="lb-touch-target inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-700 py-4 text-xl font-black text-white"
              >
                <X className="h-6 w-6" />
                <span>{t('common.no')}</span>
              </button>
            </div>
          </div>
        )}

        {(stage === 'ASK_HOSPITAL' || stage === 'CONFIRM_SUBMIT') && (
          <div className="space-y-3">
            <input
              value={capturedHospital}
              onChange={(e) => setCapturedHospital(e.target.value)}
              placeholder={t('request.hospital')}
              className="w-full rounded-xl border p-3 font-bold dark:bg-slate-800"
            />
            <input
              type="tel"
              value={capturedPhone}
              onChange={(e) => setCapturedPhone(e.target.value)}
              placeholder={t('auth.phone')}
              className="w-full rounded-xl border p-3 font-bold dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={() => void handleSubmitConfirmedEmergency()}
              className="lb-touch-target w-full rounded-2xl bg-blood-600 py-3.5 text-lg font-black text-white"
            >
              {t('common.confirm')} ({capturedGroupLabel})
            </button>
          </div>
        )}

        {stage === 'DONE' && (
          <div className="rounded-2xl bg-emerald-50 p-5 text-center space-y-2">
            <CheckCircle2 className="mx-auto h-12 w-12 text-humanity-600" />
            <p className="text-xl font-black text-slate-900">{trackingCode}</p>
            <p className="text-xs font-semibold text-slate-700">{t('sos.honestDisclaimer')}</p>
          </div>
        )}
      </div>
    </div>
  );
};
