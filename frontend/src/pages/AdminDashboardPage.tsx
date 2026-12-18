import React, { useEffect, useState } from 'react';
import { ShieldAlert, CheckCircle2, FileText, Users, Building2, Languages, Activity } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/apiClient';

export const AdminDashboardPage: React.FC = () => {
  const { t, formatDateTime } = useI18n();
  const { hasRole } = useAuth();
  const [overview, setOverview] = useState<{
    usersCount: number;
    hospitals: Array<{ id: number; name: string; district: string; verificationStatus: string }>;
    bloodBanks: Array<{ id: number; name: string; district: string; verificationStatus: string }>;
    ngos: Array<{ id: number; name: string; district: string; verificationStatus: string }>;
    feedback: Array<{ id: number; category: string; rating: number; message: string; status: string }>;
    complaints: Array<{ id: number; subject: string; status: string; targetType: string }>;
    auditLogs: Array<{ id: number; action: string; targetType: string; targetId: string; severity: string; createdAt: string; details: string }>;
    securityAlerts: Array<{ id: number; action: string; details: string; createdAt: string }>;
  } | null>(null);
  const [usersList, setUsersList] = useState<Array<{ id: number; fullName: string; maskedPhone: string; accountStatus: string; roles: string[] }>>([]);
  const [langCode, setLangCode] = useState('te');
  const [transKey, setTransKey] = useState('app.tagline');
  const [transVal, setTransVal] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadAdmin = async () => {
    try {
      const ov = await apiRequest<NonNullable<typeof overview>>('/admin/overview');
      setOverview(ov);
      if (hasRole('ADMIN') || hasRole('SUPER_ADMIN')) {
        const u = await apiRequest<typeof usersList>('/admin/users');
        setUsersList(u);
      }
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    void loadAdmin();
  }, []);

  const verifyEntity = async (kind: 'hospitals' | 'blood-banks' | 'ngos', id: number, status: 'VERIFIED' | 'REJECTED') => {
    await apiRequest(`/admin/${kind}/${id}/verify`, { method: 'POST', body: JSON.stringify({ status }) });
    setStatusMsg(`Updated ${kind} #${id} -> ${status}`);
    await loadAdmin();
  };

  const moderateFeedback = async (id: number, status: 'REVIEWED' | 'RESOLVED') => {
    await apiRequest(`/admin/feedback/${id}/moderate`, {
      method: 'POST',
      body: JSON.stringify({ status, adminReply: `Marked ${status} by moderation team.` }),
    });
    await loadAdmin();
  };

  const moderateComplaint = async (id: number, status: 'REVIEWED' | 'RESOLVED') => {
    await apiRequest(`/admin/complaints/${id}/moderate`, {
      method: 'POST',
      body: JSON.stringify({ status, adminReply: `Complaint ${status} by review team.` }),
    });
    await loadAdmin();
  };

  const toggleUserBlock = async (userId: number, currentStatus: string) => {
    const next = currentStatus === 'BLOCKED' ? 'ACTIVE' : 'BLOCKED';
    await apiRequest(`/admin/users/${userId}/status`, { method: 'POST', body: JSON.stringify({ status: next }) });
    await loadAdmin();
  };

  const saveTranslationOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/languages/overrides', {
      method: 'POST',
      body: JSON.stringify({ languageCode: langCode, translationKey: transKey, translationValue: transVal }),
    });
    setStatusMsg(`Saved translation override for ${langCode}:${transKey}`);
    setTransVal('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2">
          <Activity className="h-8 w-8 text-blood-600" />
          <span>{t('nav.admin')} Governance & Verification Console</span>
        </h1>
        <span className="rounded-full bg-slate-900 px-4 py-1.5 text-xs font-black text-white">
          Immutable Append-Only Audit Trail Active
        </span>
      </div>

      {statusMsg && <div className="flex items-center gap-2 rounded-xl bg-emerald-100 p-3 font-bold text-emerald-900"><CheckCircle2 className="h-5 w-5" /><span>{statusMsg}</span></div>}

      {overview && (
        <>
          {/* Security Alerts */}
          {overview.securityAlerts.length > 0 && (
            <section className="rounded-2xl border-2 border-red-400 bg-red-50 p-4 space-y-2 dark:bg-red-950/30">
              <h2 className="font-black text-red-900 dark:text-red-200 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5" />
                <span>Security Alerts ({overview.securityAlerts.length})</span>
              </h2>
              {overview.securityAlerts.slice(0, 5).map((a) => (
                <p key={a.id} className="text-xs font-semibold">{a.action}: {a.details} ({formatDateTime(a.createdAt)})</p>
              ))}
            </section>
          )}

          {/* Verification Queues (Admin / Super Admin) */}
          {(hasRole('ADMIN') || hasRole('SUPER_ADMIN')) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <section className="lb-card rounded-2xl border bg-white p-4 space-y-2 dark:border-slate-700 dark:bg-slate-900">
                <h2 className="font-black flex items-center gap-2"><Building2 className="h-4 w-4 text-sky-600" />Hospitals ({overview.hospitals.length})</h2>
                {overview.hospitals.map((h) => (
                  <div key={h.id} className="rounded-xl border p-2.5 text-xs space-y-1 dark:border-slate-700">
                    <p className="font-bold">{h.name} ({h.verificationStatus})</p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => void verifyEntity('hospitals', h.id, 'VERIFIED')} className="rounded bg-humanity-600 px-2 py-1 text-white font-bold">Verify</button>
                      <button type="button" onClick={() => void verifyEntity('hospitals', h.id, 'REJECTED')} className="rounded bg-red-600 px-2 py-1 text-white font-bold">Reject</button>
                    </div>
                  </div>
                ))}
              </section>

              <section className="lb-card rounded-2xl border bg-white p-4 space-y-2 dark:border-slate-700 dark:bg-slate-900">
                <h2 className="font-black">Blood Banks ({overview.bloodBanks.length})</h2>
                {overview.bloodBanks.map((b) => (
                  <div key={b.id} className="rounded-xl border p-2.5 text-xs space-y-1 dark:border-slate-700">
                    <p className="font-bold">{b.name} ({b.verificationStatus})</p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => void verifyEntity('blood-banks', b.id, 'VERIFIED')} className="rounded bg-humanity-600 px-2 py-1 text-white font-bold">Verify</button>
                      <button type="button" onClick={() => void verifyEntity('blood-banks', b.id, 'REJECTED')} className="rounded bg-red-600 px-2 py-1 text-white font-bold">Reject</button>
                    </div>
                  </div>
                ))}
              </section>

              <section className="lb-card rounded-2xl border bg-white p-4 space-y-2 dark:border-slate-700 dark:bg-slate-900">
                <h2 className="font-black">NGOs ({overview.ngos.length})</h2>
                {overview.ngos.map((n) => (
                  <div key={n.id} className="rounded-xl border p-2.5 text-xs space-y-1 dark:border-slate-700">
                    <p className="font-bold">{n.name} ({n.verificationStatus})</p>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => void verifyEntity('ngos', n.id, 'VERIFIED')} className="rounded bg-humanity-600 px-2 py-1 text-white font-bold">Verify</button>
                      <button type="button" onClick={() => void verifyEntity('ngos', n.id, 'REJECTED')} className="rounded bg-red-600 px-2 py-1 text-white font-bold">Reject</button>
                    </div>
                  </div>
                ))}
              </section>
            </div>
          )}

          {/* Feedback & Complaint Moderation (Moderator / Admin / Super Admin) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="lb-card rounded-2xl border bg-white p-4 space-y-2 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="font-black">Feedback Queue ({overview.feedback.length})</h2>
              {overview.feedback.slice(0, 6).map((f) => (
                <div key={f.id} className="rounded-xl border p-2.5 text-xs space-y-1 dark:border-slate-700">
                  <p className="font-bold">[{f.status}] {f.category} ({f.rating}★): {f.message}</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => void moderateFeedback(f.id, 'REVIEWED')} className="rounded bg-sky-700 px-2 py-1 text-white font-bold">Mark Reviewed</button>
                    <button type="button" onClick={() => void moderateFeedback(f.id, 'RESOLVED')} className="rounded bg-humanity-600 px-2 py-1 text-white font-bold">Resolve</button>
                  </div>
                </div>
              ))}
            </section>

            <section className="lb-card rounded-2xl border bg-white p-4 space-y-2 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="font-black">Complaints Queue ({overview.complaints.length})</h2>
              {overview.complaints.slice(0, 6).map((c) => (
                <div key={c.id} className="rounded-xl border p-2.5 text-xs space-y-1 dark:border-slate-700">
                  <p className="font-bold">[{c.status}] {c.targetType}: {c.subject}</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => void moderateComplaint(c.id, 'REVIEWED')} className="rounded bg-sky-700 px-2 py-1 text-white font-bold">Review</button>
                    <button type="button" onClick={() => void moderateComplaint(c.id, 'RESOLVED')} className="rounded bg-humanity-600 px-2 py-1 text-white font-bold">Resolve</button>
                  </div>
                </div>
              ))}
            </section>
          </div>

          {/* User Management & Translation Override */}
          {(hasRole('ADMIN') || hasRole('SUPER_ADMIN')) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="lb-card rounded-2xl border bg-white p-4 space-y-2 dark:border-slate-700 dark:bg-slate-900">
                <h2 className="font-black flex items-center gap-2"><Users className="h-4 w-4 text-blood-600" />Users ({usersList.length})</h2>
                <div className="max-h-56 overflow-y-auto space-y-2">
                  {usersList.map((u) => (
                    <div key={u.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-2 text-xs dark:bg-slate-800">
                      <span><strong>{u.fullName}</strong> ({u.roles.join(', ')}) • {u.accountStatus}</span>
                      <button type="button" onClick={() => void toggleUserBlock(u.id, u.accountStatus)} className="rounded bg-slate-900 px-2 py-1 text-white font-bold">
                        {u.accountStatus === 'BLOCKED' ? 'Unblock' : 'Block'}
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <form onSubmit={saveTranslationOverride} className="lb-card rounded-2xl border bg-white p-4 space-y-2 dark:border-slate-700 dark:bg-slate-900">
                <h2 className="font-black flex items-center gap-2"><Languages className="h-4 w-4 text-indigo-600" />Language & Translation Manager</h2>
                <div className="grid grid-cols-2 gap-2">
                  <input value={langCode} onChange={(e) => setLangCode(e.target.value)} placeholder="Language code (te/hi/ur)" className="rounded-lg border p-2 text-xs dark:bg-slate-800" />
                  <input value={transKey} onChange={(e) => setTransKey(e.target.value)} placeholder="Key" className="rounded-lg border p-2 text-xs dark:bg-slate-800" />
                </div>
                <input required value={transVal} onChange={(e) => setTransVal(e.target.value)} placeholder="Translated Text" className="w-full rounded-lg border p-2 text-xs dark:bg-slate-800" />
                <button type="submit" className="rounded-lg bg-indigo-700 px-4 py-2 text-xs font-bold text-white">Save Override</button>
              </form>
            </div>
          )}

          {/* Immutable Audit Logs */}
          <section className="lb-card rounded-2xl border bg-white p-4 space-y-2 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="font-black flex items-center gap-2"><FileText className="h-4 w-4 text-slate-700" />Immutable Audit History (Read-Only)</h2>
            <div className="max-h-60 overflow-y-auto space-y-1.5 text-xs">
              {overview.auditLogs.map((l) => (
                <div key={l.id} className="rounded bg-slate-50 p-2 dark:bg-slate-800">
                  <span className="font-black">[{l.severity}] {l.action}</span> on {l.targetType}:{l.targetId} — {l.details} ({formatDateTime(l.createdAt)})
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
