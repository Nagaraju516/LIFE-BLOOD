import React, { useEffect, useState } from 'react';
import { Siren, MapPin, ShieldCheck, AlertTriangle, PhoneCall, Building2, ArrowUpCircle, CheckCircle2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useI18n } from '../i18n/I18nContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { apiRequest } from '../services/apiClient';
import { offlineCache } from '../services/offlineCache';
import { speechService } from '../services/speechService';

interface SosResult {
  trackingCode: string;
  qrToken: string;
  status: string;
  maskedContactPhone: string;
  suggestedMatchCount: number;
  confirmedHospitalAck: boolean;
  confirmedDonorCount: number;
  honestNotice: string;
  disclaimer: string;
}

export const EmergencySosPage: React.FC = () => {
  const { t, formatDateTime, speakText } = useI18n();
  const { slowVoice } = useAccessibility();

  const [bloodGroup, setBloodGroup] = useState('O_POS');
  const [componentCode, setComponentCode] = useState('WHOLE_BLOOD');
  const [hospitalName, setHospitalName] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [locationConsent, setLocationConsent] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [nightRequest, setNightRequest] = useState(false);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [sosResult, setSosResult] = useState<SosResult | null>(null);
  const [trackCodeInput, setTrackCodeInput] = useState('');
  const [trackedCase, setTrackedCase] = useState<{
    trackingCode: string;
    status: string;
    escalationLevel: number;
    confirmedHospitalAck: boolean;
    confirmedDonorCount: number;
    timeline: Array<{ id: number; newStatus: string; remarks: string; createdAt: string }>;
  } | null>(null);

  const [nearbyHospitals, setNearbyHospitals] = useState(offlineCache.getCachedHospitals().items);
  const [helplines, setHelplines] = useState(offlineCache.getCachedHelplines());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [offlineQueuedNotice, setOfflineQueuedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (navigator.onLine) {
      apiRequest<typeof nearbyHospitals>('/locator/hospitals')
        .then((h) => {
          setNearbyHospitals(h);
          offlineCache.saveHospitals(h);
        })
        .catch(() => {});
      apiRequest<typeof helplines>('/awareness/helplines')
        .then((hl) => {
          setHelplines(hl);
          offlineCache.saveHelplines(hl);
        })
        .catch(() => {});
    }
  }, []);

  const handleLocationCapture = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Browser geolocation is unavailable.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationConsent(true);
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => setErrorMsg('Location permission denied. Enter city/district manually.')
    );
  };

  const handleSubmitSos = async () => {
    setErrorMsg(null);
    setOfflineQueuedNotice(null);
    setConfirmModalOpen(false);
    const payload = {
      bloodGroup,
      componentCode,
      unitsRequired: 1,
      priority: 'CRITICAL',
      hospitalName,
      city,
      district,
      contactPhone,
      latitude: coords?.lat ?? null,
      longitude: coords?.lon ?? null,
      locationConsentGranted: locationConsent,
      confirmedEmergency: true,
      nightRequest,
    };
    if (!navigator.onLine) {
      offlineCache.enqueueAction({
        endpoint: '/emergency/sos',
        method: 'POST',
        payload,
      });
      window.dispatchEvent(new Event('lifeblood:queue-updated'));
      speechService.playTone('confirm');
      const offlineMsg = `${t('common.offlineWarning')} Saved offline to auto-send on reconnection — please call 108 or 112 immediately for urgent dispatch.`;
      setOfflineQueuedNotice(offlineMsg);
      speakText(offlineMsg, slowVoice);
      return;
    }
    try {
      const res = await apiRequest<SosResult>('/emergency/sos', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setSosResult(res);
      setTrackCodeInput(res.trackingCode);
      speechService.playTone('sos');
      void handleTrackSos(res.trackingCode);
    } catch (err) {
      speechService.playTone('error');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to send SOS');
    }
  };

  const handleTrackSos = async (codeOverride?: string) => {
    const code = (codeOverride || trackCodeInput).trim();
    if (!code) return;
    try {
      const data = await apiRequest<NonNullable<typeof trackedCase>>(`/emergency/sos/${code}`);
      setTrackedCase(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Tracking code not found');
    }
  };

  const handleEscalate = async () => {
    if (!trackedCase || trackedCase.escalationLevel >= 3) return;
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ escalationLevel: number }>(`/emergency/sos/${trackedCase.trackingCode}/escalate`, {
        method: 'POST',
      });
      setTrackedCase({ ...trackedCase, escalationLevel: res.escalationLevel });
      void handleTrackSos(trackedCase.trackingCode);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to escalate SOS case');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="rounded-3xl border-4 border-red-800 bg-red-600 p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Siren className="h-12 w-12 animate-pulse shrink-0" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-black">{t('sos.title')}</h1>
              <p className="text-sm font-bold text-red-100">{t('sos.noLoginNotice')}</p>
            </div>
          </div>
          <span className="rounded-full bg-white px-4 py-1.5 text-xs font-black text-red-700">
            NO MONEY • FREE EMERGENCY COORDINATION
          </span>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-sm font-bold text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
        <ShieldCheck className="h-6 w-6 shrink-0 text-amber-600" />
        <span>{t('sos.honestDisclaimer')}</span>
      </div>

      {errorMsg && (
        <div role="alert" className="flex items-center gap-2 rounded-2xl bg-red-100 p-4 font-bold text-red-900">
          <AlertTriangle className="h-6 w-6 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {offlineQueuedNotice && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border-2 border-amber-500 bg-amber-100 p-4 font-bold text-amber-950">
          <AlertTriangle className="h-6 w-6 shrink-0 text-amber-700" />
          <span>{offlineQueuedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick SOS Form */}
        <section className="lb-card rounded-2xl border-2 border-red-300 bg-white p-5 space-y-4 dark:border-red-900 dark:bg-slate-900">
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Quick SOS Request</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">{t('request.bloodGroup')}</label>
              <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="w-full rounded-xl border p-2.5 dark:bg-slate-800">
                {['O_POS', 'O_NEG', 'A_POS', 'A_NEG', 'B_POS', 'B_NEG', 'AB_POS', 'AB_NEG'].map((g) => (
                  <option key={g} value={g}>{g.replace('_POS', '+').replace('_NEG', '-')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">{t('request.component')}</label>
              <select value={componentCode} onChange={(e) => setComponentCode(e.target.value)} className="w-full rounded-xl border p-2.5 dark:bg-slate-800">
                <option value="WHOLE_BLOOD">Whole Blood</option>
                <option value="PRBC">Packed Red Blood Cells</option>
                <option value="PLATELETS">Platelets</option>
                <option value="PLASMA">Plasma</option>
              </select>
            </div>
          </div>

          <input value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} placeholder={t('request.hospital')} className="w-full rounded-xl border p-3 dark:bg-slate-800" />
          <div className="grid grid-cols-2 gap-3">
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder={t('request.city')} className="rounded-xl border p-3 dark:bg-slate-800" />
            <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={t('request.district')} className="rounded-xl border p-3 dark:bg-slate-800" />
          </div>
          <input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder={t('auth.phone')} className="w-full rounded-xl border p-3 dark:bg-slate-800" />

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={handleLocationCapture} className="lb-touch-target inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
              <MapPin className="h-4 w-4 text-blood-600" />
              <span>{coords ? `Location Captured (${coords.lat.toFixed(3)}, ${coords.lon.toFixed(3)})` : 'Share GPS With Consent'}</span>
            </button>
            <label className="flex items-center gap-1.5 text-xs font-bold">
              <input type="checkbox" checked={nightRequest} onChange={(e) => setNightRequest(e.target.checked)} />
              <span>Night Window (11PM–7AM)</span>
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!hospitalName.trim() || !district.trim() || !contactPhone.trim()) {
                setErrorMsg('Please fill Hospital, District, and Contact Phone.');
                return;
              }
              setConfirmModalOpen(true);
            }}
            className="lb-easy-tile w-full rounded-2xl bg-red-600 py-4 text-xl font-black text-white shadow-lg hover:bg-red-700"
          >
            SEND EMERGENCY SOS
          </button>
        </section>

        {/* Track SOS Case Timeline + QR */}
        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Emergency Case Timeline</h2>
          <div className="flex gap-2">
            <input value={trackCodeInput} onChange={(e) => setTrackCodeInput(e.target.value)} placeholder="Tracking Code (e.g. LB-XXXX)" className="flex-1 rounded-xl border p-2.5 dark:bg-slate-800" />
            <button type="button" onClick={() => void handleTrackSos()} className="rounded-xl bg-slate-900 px-4 font-bold text-white">Track</button>
          </div>

          {sosResult && (
            <div className="flex items-center gap-4 rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30">
              <QRCodeSVG value={sosResult.qrToken} size={76} />
              <div className="text-xs space-y-1">
                <p className="text-base font-black text-slate-900 dark:text-white">{sosResult.trackingCode}</p>
                <p className="font-bold text-emerald-800 dark:text-emerald-200">{sosResult.honestNotice}</p>
                <p>Potential matches notified: <strong>{sosResult.suggestedMatchCount}</strong></p>
              </div>
            </div>
          )}

          {trackedCase && (
            <div className="space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-black">{trackedCase.trackingCode} — {trackedCase.status}</span>
                <button
                  type="button"
                  disabled={trackedCase.escalationLevel >= 3}
                  onClick={() => void handleEscalate()}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1 text-xs font-black text-slate-950 disabled:opacity-50"
                >
                  <ArrowUpCircle className="h-4 w-4" />
                  <span>{trackedCase.escalationLevel >= 3 ? 'Max Escalation (Level 3)' : `Escalate (Level ${trackedCase.escalationLevel})`}</span>
                </button>
              </div>
              <p className="text-xs font-semibold">
                Hospital Acknowledged: <strong>{trackedCase.confirmedHospitalAck ? 'YES' : 'Awaiting Confirmation'}</strong> • Confirmed Donors: <strong>{trackedCase.confirmedDonorCount}</strong>
              </p>
              <ul className="space-y-2 border-s-2 border-blood-600 ps-3 text-xs">
                {trackedCase.timeline.map((item) => (
                  <li key={item.id}>
                    <span className="font-bold">{item.newStatus}</span> — {item.remarks} ({formatDateTime(item.createdAt)})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Nearby Verified Hospitals & Emergency Helplines (Available Offline Too) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black flex items-center gap-2 mb-3">
            <Building2 className="h-5 w-5 text-sky-600" />
            <span>Verified Hospitals Directory</span>
          </h2>
          <ul className="space-y-2 text-sm">
            {nearbyHospitals.slice(0, 5).map((h) => (
              <li key={h.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <p className="font-bold">{h.name}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{h.city}, {h.district} • Tel: {h.emergencyPhone}</p>
                <p className="text-[11px] text-slate-500">Verified • Updated: {formatDateTime(h.lastUpdatedAt)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black flex items-center gap-2 mb-3">
            <PhoneCall className="h-5 w-5 text-blood-600" />
            <span>Emergency Helplines (24x7)</span>
          </h2>
          <ul className="space-y-2 text-sm">
            {helplines.map((hl) => (
              <li key={hl.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="font-bold">{hl.title}</span>
                <a href={`tel:${hl.phoneNumber}`} className="rounded-lg bg-blood-600 px-3 py-1 text-xs font-black text-white">
                  {hl.phoneNumber}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Accidental Press Confirmation Guard Modal */}
      {confirmModalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
          <div className="lb-card max-w-md rounded-3xl border-4 border-red-600 bg-white p-6 space-y-4 dark:bg-slate-900">
            <h3 className="text-2xl font-black text-red-700">{t('sos.guardTitle')}</h3>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t('sos.guardBody')}</p>
            <div className="flex gap-3">
              <button type="button" onClick={() => void handleSubmitSos()} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-black text-white">
                <CheckCircle2 className="h-5 w-5" />
                <span>{t('common.confirm')}</span>
              </button>
              <button type="button" onClick={() => setConfirmModalOpen(false)} className="flex-1 rounded-xl bg-slate-700 py-3 font-black text-white">
                {t('common.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
