import React, { useEffect, useState } from 'react';
import { Users, UserPlus, PhoneCall, ShieldCheck, Trash2 } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { apiRequest } from '../services/apiClient';

interface PatientItem {
  id: number;
  patientName: string;
  age?: number;
  bloodGroup: string;
  medicalNotes?: string;
  privacyShareWithFamily: boolean;
}

interface EmergencyContactItem {
  id: number;
  contactName: string;
  relationship: string;
  phone: string;
}

export const FamilyEmergencyDashboardPage: React.FC = () => {
  const { t } = useI18n();
  const [patients, setPatients] = useState<PatientItem[]>([]);
  const [contacts, setContacts] = useState<EmergencyContactItem[]>([]);
  const [familyGroupName, setFamilyGroupName] = useState('Our Family Circle');
  const [caregiverConsent, setCaregiverConsent] = useState(true);

  const [pName, setPName] = useState('');
  const [pAge, setPAge] = useState('');
  const [pGroup, setPGroup] = useState('O_POS');
  const [pNotes, setPNotes] = useState('');

  const [cName, setCName] = useState('');
  const [cRel, setCRel] = useState('Spouse');
  const [cPhone, setCPhone] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const loadFamily = async () => {
    try {
      const data = await apiRequest<{
        caregiver?: { familyGroupName?: string; consentGranted?: boolean };
        patients: PatientItem[];
        emergencyContacts: EmergencyContactItem[];
      }>('/family/dashboard');
      setPatients(data.patients || []);
      setContacts(data.emergencyContacts || []);
      if (data.caregiver?.familyGroupName) setFamilyGroupName(data.caregiver.familyGroupName);
    } catch {
      // handled offline
    }
  };

  useEffect(() => {
    void loadFamily();
  }, []);

  const handleSaveCaregiver = async () => {
    await apiRequest('/family/caregiver', {
      method: 'POST',
      body: JSON.stringify({ familyGroupName, consentGranted: caregiverConsent }),
    });
    setMsg('Caregiver group & consent saved.');
  };

  const handleAddPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiRequest<PatientItem>('/family/patients', {
      method: 'POST',
      body: JSON.stringify({
        patientName: pName,
        age: pAge ? Number(pAge) : null,
        bloodGroup: pGroup,
        medicalNotes: pNotes,
        privacyShareWithFamily: true,
      }),
    });
    setPatients((prev) => [created, ...prev]);
    setPName('');
    setPAge('');
    setPNotes('');
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await apiRequest<EmergencyContactItem>('/family/contacts', {
      method: 'POST',
      body: JSON.stringify({ contactName: cName, relationship: cRel, phone: cPhone, notifyOnSos: true }),
    });
    setContacts((prev) => [...prev, created]);
    setCName('');
    setCPhone('');
  };

  const handleRemoveContact = async (id: number) => {
    await apiRequest(`/family/contacts/${id}`, { method: 'DELETE' });
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
        <Users className="h-8 w-8 text-blood-600" />
        <span>{t('nav.family')} Emergency Dashboard</span>
      </h1>

      {msg && <div className="rounded-xl bg-emerald-100 p-3 font-bold text-emerald-900">{msg}</div>}

      {/* Caregiver Group & Privacy Consent */}
      <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-humanity-600" />
          <span>Family Caregiver Account & Consent</span>
        </h2>
        <div className="flex flex-wrap gap-3 items-center">
          <input value={familyGroupName} onChange={(e) => setFamilyGroupName(e.target.value)} className="flex-1 min-w-[200px] rounded-xl border p-2.5 dark:bg-slate-800" />
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={caregiverConsent} onChange={(e) => setCaregiverConsent(e.target.checked)} />
            <span>Explicit Family Sharing Consent</span>
          </label>
          <button type="button" onClick={() => void handleSaveCaregiver()} className="rounded-xl bg-humanity-600 px-4 py-2.5 text-sm font-bold text-white">
            {t('common.save')}
          </button>
        </div>
      </section>

      {/* Multiple Patient Profiles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-blood-600" />
            <span>Patient Profiles ({patients.length})</span>
          </h2>
          <form onSubmit={handleAddPatient} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <input required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="Patient Name" className="rounded-xl border p-2.5 dark:bg-slate-800" />
              <input type="number" value={pAge} onChange={(e) => setPAge(e.target.value)} placeholder="Age" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            </div>
            <select value={pGroup} onChange={(e) => setPGroup(e.target.value)} className="w-full rounded-xl border p-2.5 dark:bg-slate-800">
              {['O_POS', 'O_NEG', 'A_POS', 'A_NEG', 'B_POS', 'B_NEG', 'AB_POS', 'AB_NEG'].map((g) => (
                <option key={g} value={g}>{g.replace('_POS', '+').replace('_NEG', '-')}</option>
              ))}
            </select>
            <input value={pNotes} onChange={(e) => setPNotes(e.target.value)} placeholder="Condition / Notes (Optional)" className="w-full rounded-xl border p-2.5 dark:bg-slate-800" />
            <button type="submit" className="w-full rounded-xl bg-blood-600 py-2.5 font-bold text-white">Add Patient Profile</button>
          </form>

          <ul className="space-y-2">
            {patients.map((p) => (
              <li key={p.id} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <div className="flex justify-between font-extrabold">
                  <span>{p.patientName} {p.age ? `(${p.age})` : ''}</span>
                  <span className="text-blood-600">{p.bloodGroup.replace('_POS', '+').replace('_NEG', '-')}</span>
                </div>
                {p.medicalNotes && <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{p.medicalNotes}</p>}
              </li>
            ))}
          </ul>
        </section>

        {/* Emergency Contacts */}
        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <PhoneCall className="h-5 w-5 text-sky-600" />
            <span>Family Emergency Contacts ({contacts.length})</span>
          </h2>
          <form onSubmit={handleAddContact} className="space-y-3">
            <input required value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Contact Name" className="w-full rounded-xl border p-2.5 dark:bg-slate-800" />
            <div className="grid grid-cols-2 gap-2">
              <input required value={cRel} onChange={(e) => setCRel(e.target.value)} placeholder="Relationship" className="rounded-xl border p-2.5 dark:bg-slate-800" />
              <input required value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder={t('auth.phone')} className="rounded-xl border p-2.5 dark:bg-slate-800" />
            </div>
            <button type="submit" className="w-full rounded-xl bg-slate-900 py-2.5 font-bold text-white">Add Emergency Contact</button>
          </form>

          <ul className="space-y-2">
            {contacts.map((c) => (
              <li key={c.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <div>
                  <p className="font-bold">{c.contactName} ({c.relationship})</p>
                  <p className="text-xs text-slate-500">{c.phone}</p>
                </div>
                <button type="button" onClick={() => void handleRemoveContact(c.id)} className="text-red-600 p-1.5" aria-label="Remove contact">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
