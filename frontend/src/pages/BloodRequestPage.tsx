import React, { useEffect, useState } from 'react';
import { Droplet, ShieldAlert, Share2, XCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest, ApiError } from '../services/apiClient';
import { DocumentUploadBox } from '../components/DocumentUploadBox';

interface BloodReqItem {
  id: number;
  trackingCode: string;
  qrToken: string;
  bloodGroup: string;
  componentCode: string;
  unitsRequired: number;
  priority: string;
  status: string;
  hospitalName: string;
  city: string;
  district: string;
  createdAt: string;
}

interface MatchItem {
  matchId: number;
  donorDisplayName: string;
  bloodGroup: string;
  district: string;
  verified: boolean;
  matchScore: number;
  distanceKm: number | null;
  matchStatus: string;
  notificationStatus: string;
  donorResponse: string;
}

const PROGRESS_STAGES = [
  'PENDING_VERIFICATION',
  'VERIFIED_SEARCHING',
  'DONOR_RESPONDED',
  'CROSS_MATCH_IN_PROGRESS',
  'COMPLETED_VERIFIED',
];

export const BloodRequestPage: React.FC = () => {
  const { t, formatDateTime } = useI18n();
  const { isAuthenticated } = useAuth();

  const [activeRequests, setActiveRequests] = useState<Array<{
    id: number; trackingCode: string; bloodGroup: string; componentCode: string;
    unitsRequired: number; priority: string; status: string; hospitalName: string; district: string; maskedPhone: string;
  }>>([]);
  const [selectedDetails, setSelectedDetails] = useState<{
    request: BloodReqItem;
    matches: MatchItem[];
    disclaimer: string;
  } | null>(null);

  const [patientDisplayName, setPatientDisplayName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O_POS');
  const [componentCode, setComponentCode] = useState('WHOLE_BLOOD');
  const [unitsRequired, setUnitsRequired] = useState(1);
  const [priority, setPriority] = useState('HIGH');
  const [hospitalName, setHospitalName] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [nightRequest, setNightRequest] = useState(false);
  const [duplicateConflict, setDuplicateConflict] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<number | null>(null);

  const loadActive = async () => {
    try {
      const data = await apiRequest<typeof activeRequests>('/requests/active');
      setActiveRequests(data);
    } catch {
      // ignore when offline
    }
  };

  useEffect(() => {
    void loadActive();
  }, []);

  const submitRequest = async (allowDuplicate: boolean) => {
    setErrorMsg(null);
    setDuplicateConflict(null);
    try {
      const res = await apiRequest<{
        request: BloodReqItem;
        suggestedMatches: MatchItem[];
        disclaimer: string;
      }>('/requests', {
        method: 'POST',
        body: JSON.stringify({
          patientDisplayName,
          contactPhone,
          bloodGroup,
          componentCode,
          unitsRequired,
          priority,
          hospitalName,
          city,
          district,
          nightRequest,
          allowDuplicate,
        }),
      });
      setCreatedId(res.request.id);
      setSelectedDetails({ request: res.request, matches: res.suggestedMatches, disclaimer: res.disclaimer });
      await loadActive();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setDuplicateConflict(err.message);
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to create request');
      }
    }
  };

  const handleInspect = async (id: number) => {
    const data = await apiRequest<{ request: BloodReqItem; matches: MatchItem[]; disclaimer: string }>(`/requests/${id}/details`);
    setSelectedDetails(data);
  };

  const handleCancel = async (id: number) => {
    await apiRequest(`/requests/${id}/cancel`, { method: 'POST', body: JSON.stringify({ remarks: 'Cancelled by requester' }) });
    await loadActive();
    if (selectedDetails?.request.id === id) {
      await handleInspect(id);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
        <Droplet className="h-8 w-8 text-blood-600 fill-current" />
        <span>{t('nav.requests')}</span>
      </h1>

      <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-sm font-bold text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
        <ShieldAlert className="h-6 w-6 shrink-0 text-amber-600" />
        <span>{t('matching.disclaimer')}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Blood Request */}
        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-xl font-black">Create Verified Blood Request</h2>
          {!isAuthenticated ? (
            <p className="rounded-xl bg-slate-100 p-4 text-sm font-semibold dark:bg-slate-800">
              Sign in to create standard requests with prescriptions, or use Emergency SOS without login.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitRequest(false);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <input required value={patientDisplayName} onChange={(e) => setPatientDisplayName(e.target.value)} placeholder="Patient Name" className="rounded-xl border p-2.5 dark:bg-slate-800" />
                <input required type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder={t('auth.phone')} className="rounded-xl border p-2.5 dark:bg-slate-800" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="rounded-xl border p-2.5 dark:bg-slate-800">
                  {['O_POS', 'O_NEG', 'A_POS', 'A_NEG', 'B_POS', 'B_NEG', 'AB_POS', 'AB_NEG'].map((g) => (
                    <option key={g} value={g}>{g.replace('_POS', '+').replace('_NEG', '-')}</option>
                  ))}
                </select>
                <select value={componentCode} onChange={(e) => setComponentCode(e.target.value)} className="rounded-xl border p-2.5 dark:bg-slate-800">
                  <option value="WHOLE_BLOOD">Whole Blood</option>
                  <option value="PRBC">Packed RBC</option>
                  <option value="PLATELETS">Platelets</option>
                  <option value="PLASMA">Plasma</option>
                </select>
                <input type="number" min={1} max={10} value={unitsRequired} onChange={(e) => setUnitsRequired(Number(e.target.value))} className="rounded-xl border p-2.5 dark:bg-slate-800" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input required value={hospitalName} onChange={(e) => setHospitalName(e.target.value)} placeholder={t('request.hospital')} className="rounded-xl border p-2.5 dark:bg-slate-800" />
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className="rounded-xl border p-2.5 dark:bg-slate-800">
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="NORMAL">Normal</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder={t('request.city')} className="rounded-xl border p-2.5 dark:bg-slate-800" />
                <input required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={t('request.district')} className="rounded-xl border p-2.5 dark:bg-slate-800" />
              </div>
              <label className="flex items-center gap-2 text-xs font-bold">
                <input type="checkbox" checked={nightRequest} onChange={(e) => setNightRequest(e.target.checked)} />
                <span>Notify Opted-In Night Donors (11 PM – 7 AM)</span>
              </label>

              {createdId && <DocumentUploadBox requestId={createdId} documentType="PRESCRIPTION" />}

              {duplicateConflict && (
                <div className="rounded-xl border-2 border-amber-500 bg-amber-50 p-3 text-xs font-bold text-amber-950 space-y-2">
                  <p>{duplicateConflict}</p>
                  <button type="button" onClick={() => void submitRequest(true)} className="rounded-lg bg-amber-600 px-3 py-1.5 text-white">
                    Proceed Anyway (Separate Request)
                  </button>
                </div>
              )}

              {errorMsg && (
                <div role="alert" className="flex items-center gap-2 rounded-xl bg-red-100 p-3 text-xs font-bold text-red-900">
                  <AlertTriangle className="h-4 w-4" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button type="submit" className="lb-touch-target w-full rounded-xl bg-blood-600 py-3 font-black text-white hover:bg-blood-700">
                {t('common.submit')}
              </button>
            </form>
          )}
        </section>

        {/* Active Requests Board */}
        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-xl font-black">Active Requests ({activeRequests.length})</h2>
          <div className="max-h-[420px] space-y-2.5 overflow-y-auto">
            {activeRequests.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-blood-700 dark:text-blood-400">
                    {r.trackingCode} • {r.bloodGroup.replace('_POS', '+').replace('_NEG', '-')} ({r.componentCode})
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-extrabold dark:bg-slate-800">{r.status}</span>
                </div>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1">
                  {r.hospitalName} ({r.district}) • Units: {r.unitsRequired} • Contact: {r.maskedPhone}
                </p>
                <div className="mt-2 flex gap-2">
                  {isAuthenticated && (
                    <button type="button" onClick={() => void handleInspect(r.id)} className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                      Progress & Smart Matches
                    </button>
                  )}
                  {isAuthenticated && (
                    <button type="button" onClick={() => void handleCancel(r.id)} className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{t('common.cancel')}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Progress Tracker + QR + Smart Matching Panel */}
      {selectedDetails && (
        <section className="lb-card rounded-3xl border-2 border-humanity-600 bg-white p-6 space-y-5 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black">
                Life-Saving Progress Tracker: {selectedDetails.request.trackingCode}
              </h2>
              <p className="text-xs text-slate-500">
                Created: {formatDateTime(selectedDetails.request.createdAt)} • Status: <strong>{selectedDetails.request.status}</strong>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <QRCodeSVG value={selectedDetails.request.qrToken} size={68} />
              <button
                type="button"
                onClick={() => void navigator.clipboard?.writeText(selectedDetails.request.trackingCode)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold"
              >
                <Share2 className="h-4 w-4" />
                <span>Copy Code</span>
              </button>
            </div>
          </div>

          {/* Visual 5-Step Progress Tracker Diagram */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {PROGRESS_STAGES.map((st, idx) => {
              const currentIdx = PROGRESS_STAGES.indexOf(selectedDetails.request.status);
              const reached = idx <= currentIdx;
              return (
                <div
                  key={st}
                  className={`rounded-xl border p-3 text-center text-xs font-bold ${
                    reached ? 'border-humanity-600 bg-humanity-50 text-emerald-900' : 'border-slate-200 bg-slate-50 text-slate-500 dark:bg-slate-800'
                  }`}
                >
                  <CheckCircle2 className={`mx-auto mb-1 h-5 w-5 ${reached ? 'text-humanity-600' : 'text-slate-300'}`} />
                  <span>{st.replace(/_/g, ' ')}</span>
                </div>
              );
            })}
          </div>

          {/* Smart Donor Matching Results */}
          <div>
            <h3 className="text-lg font-black mb-2">Smart Donor Matching Suggestions ({selectedDetails.matches.length})</h3>
            <p className="text-xs font-semibold text-amber-800 dark:text-amber-200 mb-3">{selectedDetails.disclaimer}</p>
            {selectedDetails.matches.length === 0 ? (
              <p className="text-sm text-slate-500">No opted-in available donors matched right now. Check verified Blood Banks on the Locator.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {selectedDetails.matches.map((m) => (
                  <div key={m.matchId} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-700">
                    <div className="flex justify-between font-black text-sm">
                      <span>{m.donorDisplayName}</span>
                      <span className="text-blood-600">Score {m.matchScore}</span>
                    </div>
                    <p className="mt-1">
                      {m.bloodGroup.replace('_POS', '+').replace('_NEG', '-')} • {m.district} {m.distanceKm != null ? `• ${m.distanceKm} km` : ''}
                    </p>
                    <p className="mt-1 font-bold">
                      Match: {m.matchStatus} • Response: {m.donorResponse}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
