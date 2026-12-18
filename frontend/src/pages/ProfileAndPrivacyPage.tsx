import React, { useEffect, useState } from 'react';
import { Shield, Smartphone, Key, Trash2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/apiClient';

interface SessionItem {
  id: number;
  ipAddress?: string;
  createdAt: string;
  expiresAt: string;
}

interface DeviceItem {
  id: number;
  deviceLabel: string;
  trusted: boolean;
  lastSeenAt: string;
}

interface ConsentItem {
  id: number;
  consentType: string;
  granted: boolean;
  policyVersion: string;
  recordedAt: string;
}

export const ProfileAndPrivacyPage: React.FC = () => {
  const { t, formatDateTime } = useI18n();
  const { user, logout } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [district, setDistrict] = useState(user?.district || '');
  const [city, setCity] = useState(user?.city || '');
  const [sessions, setSessions] = useState<SessionItem[]>([]);
  const [devices, setDevices] = useState<DeviceItem[]>([]);
  const [consents, setConsents] = useState<ConsentItem[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadAccountData = async () => {
    try {
      const [s, d, c] = await Promise.all([
        apiRequest<SessionItem[]>('/account/sessions'),
        apiRequest<DeviceItem[]>('/account/devices'),
        apiRequest<ConsentItem[]>('/account/consents'),
      ]);
      setSessions(s);
      setDevices(d);
      setConsents(c);
    } catch {
      // handled gracefully when offline
    }
  };

  useEffect(() => {
    void loadAccountData();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/account/profile', {
        method: 'PUT',
        body: JSON.stringify({ fullName, district, city }),
      });
      setStatusMsg('Profile saved.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to save profile');
    }
  };

  const handleRevokeSession = async (id: number) => {
    await apiRequest(`/account/sessions/${id}`, { method: 'DELETE' });
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleToggleConsent = async (consentType: string, granted: boolean) => {
    const saved = await apiRequest<ConsentItem>('/account/consents', {
      method: 'POST',
      body: JSON.stringify({ consentType, granted }),
    });
    setConsents((prev) => [saved, ...prev]);
  };

  const handleDeleteRequest = async () => {
    await apiRequest('/account/deletion-request', { method: 'POST' });
    await logout();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
        <Shield className="h-7 w-7 text-blood-600" />
        <span>{t('nav.profile')}</span>
      </h1>

      {statusMsg && (
        <div role="status" className="flex items-center gap-2 rounded-xl bg-emerald-100 p-3 font-bold text-emerald-900">
          <CheckCircle2 className="h-5 w-5" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-extrabold">{t('auth.fullName')} & Location</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t('auth.fullName')} className="rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
          <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={t('request.district')} className="rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
          <input value={city} onChange={(e) => setCity(e.target.value)} placeholder={t('request.city')} className="rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
        </div>
        <button type="submit" className="lb-touch-target rounded-xl bg-blood-600 px-5 py-2.5 font-bold text-white">
          {t('common.save')}
        </button>
      </form>

      {/* Active Sessions */}
      <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-extrabold flex items-center gap-2 mb-3">
          <Key className="h-5 w-5 text-blood-600" />
          <span>Active Sessions ({sessions.length})</span>
        </h2>
        <div className="space-y-2">
          {sessions.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
              <span>IP: {s.ipAddress || 'Local'} • {formatDateTime(s.createdAt)}</span>
              <button type="button" onClick={() => void handleRevokeSession(s.id)} className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-bold text-white">
                Revoke
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Devices & Consents */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-extrabold flex items-center gap-2 mb-3">
            <Smartphone className="h-5 w-5 text-sky-600" />
            <span>Devices ({devices.length})</span>
          </h2>
          <ul className="space-y-2 text-sm">
            {devices.map((d) => (
              <li key={d.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <p className="font-bold">{d.deviceLabel}</p>
                <p className="text-xs text-slate-500">{formatDateTime(d.lastSeenAt)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-extrabold mb-3">Consent Management</h2>
          <div className="flex flex-wrap gap-2 mb-3">
            <button type="button" onClick={() => void handleToggleConsent('EMERGENCY_LOCATION_SHARING', true)} className="rounded-lg bg-humanity-600 px-3 py-1.5 text-xs font-bold text-white">
              Grant Location Consent
            </button>
            <button type="button" onClick={() => void handleToggleConsent('EMERGENCY_LOCATION_SHARING', false)} className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-bold text-white">
              Withdraw Location Consent
            </button>
          </div>
          <ul className="space-y-2 text-xs">
            {consents.slice(0, 5).map((c) => (
              <li key={c.id} className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800">
                {c.consentType}: <strong>{c.granted ? 'GRANTED' : 'WITHDRAWN'}</strong> ({formatDateTime(c.recordedAt)})
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Account Deletion */}
      <section className="rounded-2xl border-2 border-red-300 bg-red-50 p-5 dark:bg-red-950/30">
        <h2 className="text-lg font-black text-red-900 dark:text-red-200 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          <span>Account Deletion Request</span>
        </h2>
        {!confirmDelete ? (
          <button type="button" onClick={() => setConfirmDelete(true)} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white">
            <Trash2 className="h-4 w-4" />
            <span>Request Account Deletion</span>
          </button>
        ) : (
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={() => void handleDeleteRequest()} className="rounded-xl bg-red-700 px-4 py-2 text-sm font-bold text-white">
              Confirm Permanent Deletion Request
            </button>
            <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-xl bg-slate-700 px-4 py-2 text-sm font-bold text-white">
              {t('common.cancel')}
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
