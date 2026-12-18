import React, { useEffect, useState } from 'react';
import { Building2, ShieldCheck, GitBranch, Users, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { apiRequest } from '../services/apiClient';
import { DocumentUploadBox } from '../components/DocumentUploadBox';

export const HospitalDashboardPage: React.FC = () => {
  const { t } = useI18n();
  const [hospital, setHospital] = useState<Record<string, unknown> | null>(null);
  const [branches, setBranches] = useState<Array<{ id: number; branchName: string; city: string; contactPhone: string }>>([]);
  const [staff, setStaff] = useState<Array<{ id: number; userId: number; staffRole: string; licenseId: string }>>([]);
  const [requests, setRequests] = useState<Array<{
    id: number; trackingCode: string; bloodGroup: string; componentCode: string; status: string; clinicalCrossMatchStatus: string; hospitalName: string;
  }>>([]);

  const [name, setName] = useState('');
  const [regNo, setRegNo] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [phone, setPhone] = useState('');
  const [branchName, setBranchName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      const data = await apiRequest<{
        hospital: Record<string, unknown>;
        branches: typeof branches;
        staff: typeof staff;
        requests: typeof requests;
      }>('/hospitals/me');
      setHospital(data.hospital && Object.keys(data.hospital).length ? data.hospital : null);
      setBranches(data.branches || []);
      setStaff(data.staff || []);
      setRequests(data.requests || []);
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await apiRequest('/hospitals/register', {
        method: 'POST',
        body: JSON.stringify({ name, registrationNumber: regNo, address, city, district, pinCode, emergencyPhone: phone }),
      });
      setMsg('Hospital registered and queued for Admin license verification.');
      await loadDashboard();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Registration error');
    }
  };

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/hospitals/branches', {
      method: 'POST',
      body: JSON.stringify({ branchName, address: address || 'Main Campus', city: city || 'Hyderabad', district: district || 'Hyderabad', pinCode: pinCode || '500001', contactPhone: phone || '040-0000000' }),
    });
    setBranchName('');
    await loadDashboard();
  };

  const handleClinicalAction = async (requestId: number, action: string) => {
    setErr(null);
    setMsg(null);
    try {
      await apiRequest(`/hospitals/requests/${requestId}/clinical-status`, {
        method: 'POST',
        body: JSON.stringify({ action, remarks: `Clinical update: ${action}` }),
      });
      setMsg(`Updated request #${requestId} -> ${action}`);
      await loadDashboard();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Clinical update denied');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Building2 className="h-8 w-8 text-sky-700" />
          <span>{t('nav.hospital')} Dashboard</span>
        </h1>
        {hospital && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-4 py-1.5 text-xs font-black text-sky-900">
            <ShieldCheck className="h-4 w-4" />
            <span>{String(hospital.name)} • {String(hospital.verificationStatus)}</span>
          </span>
        )}
      </div>

      {msg && <div className="flex items-center gap-2 rounded-xl bg-emerald-100 p-3 font-bold text-emerald-900"><CheckCircle2 className="h-5 w-5" /><span>{msg}</span></div>}
      {err && <div className="flex items-center gap-2 rounded-xl bg-red-100 p-3 font-bold text-red-900"><AlertTriangle className="h-5 w-5" /><span>{err}</span></div>}

      {!hospital ? (
        <form onSubmit={handleRegister} className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black">Hospital Registration & License Submission</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Hospital Name" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={regNo} onChange={(e) => setRegNo(e.target.value)} placeholder="Registration / License Number" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder={t('request.city')} className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={t('request.district')} className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={pinCode} onChange={(e) => setPinCode(e.target.value)} placeholder="PIN Code" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Emergency Phone" className="rounded-xl border p-2.5 dark:bg-slate-800" />
          </div>
          <DocumentUploadBox documentType="HOSPITAL_LICENSE" />
          <button type="submit" className="rounded-xl bg-sky-700 px-6 py-3 font-black text-white">Submit Hospital Verification</button>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-black flex items-center gap-2"><GitBranch className="h-5 w-5 text-sky-600" />Branches ({branches.length})</h2>
            <form onSubmit={handleAddBranch} className="flex gap-2">
              <input required value={branchName} onChange={(e) => setBranchName(e.target.value)} placeholder="Branch Name" className="flex-1 rounded-xl border p-2.5 dark:bg-slate-800" />
              <button type="submit" className="rounded-xl bg-slate-900 px-4 font-bold text-white">Add</button>
            </form>
            <ul className="space-y-1.5 text-sm">
              {branches.map((b) => <li key={b.id} className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800">{b.branchName} ({b.city})</li>)}
            </ul>
          </section>

          <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-black flex items-center gap-2"><Users className="h-5 w-5 text-humanity-600" />Authorized Clinical Staff ({staff.length})</h2>
            <p className="text-xs text-slate-500">Only authorized healthcare personnel may approve requests and record cross-match or transfusion completion.</p>
            <DocumentUploadBox documentType="MEDICAL_VERIFICATION" />
          </section>
        </div>
      )}

      {/* Clinical Patient Request Queue */}
      <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-xl font-black">Clinical Request Verification & Cross-Match Queue ({requests.length})</h2>
        <div className="space-y-2.5">
          {requests.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-sm dark:border-slate-700">
              <div>
                <p className="font-black">{r.trackingCode} — {r.bloodGroup.replace('_POS', '+').replace('_NEG', '-')} ({r.componentCode})</p>
                <p className="text-xs text-slate-500">{r.hospitalName} • Status: <strong>{r.status}</strong> • Cross-match: <strong>{r.clinicalCrossMatchStatus}</strong></p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => void handleClinicalAction(r.id, 'APPROVE')} className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-bold text-white">Verify & Approve</button>
                <button type="button" onClick={() => void handleClinicalAction(r.id, 'CROSS_MATCH_COMPATIBLE')} className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white">Cross-Match Compatible</button>
                <button type="button" onClick={() => void handleClinicalAction(r.id, 'COMPLETE_TRANSFUSION')} className="rounded-lg bg-humanity-600 px-3 py-1.5 text-xs font-bold text-white">Complete Transfusion</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
