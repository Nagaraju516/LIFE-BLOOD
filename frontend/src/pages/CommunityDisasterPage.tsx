import React, { useEffect, useState } from 'react';
import { Users, CalendarHeart, Siren, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/apiClient';

interface NgoItem {
  id: number;
  name: string;
  district: string;
  state: string;
  contactPhone: string;
  focusArea: string;
}

interface CampaignItem {
  id: number;
  title: string;
  campaignType: string;
  location: string;
  district: string;
  startAt: string;
  registeredCount: number;
}

interface DisasterItem {
  id: number;
  title: string;
  disasterType: string;
  severity: string;
  district: string;
  state: string;
  description: string;
  active: boolean;
}

export const CommunityPage: React.FC = () => {
  const { t, formatDateTime } = useI18n();
  const { isAuthenticated, hasRole } = useAuth();
  const [ngos, setNgos] = useState<NgoItem[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [nightVolCount, setNightVolCount] = useState(0);

  const [networkLevel, setNetworkLevel] = useState('VILLAGE');
  const [groupName, setGroupName] = useState('');
  const [district, setDistrict] = useState('');
  const [mandal, setMandal] = useState('');
  const [village, setVillage] = useState('');
  const [nightAvailable, setNightAvailable] = useState(false);

  const [campTitle, setCampTitle] = useState('');
  const [campLoc, setCampLoc] = useState('');
  const [campDistrict, setCampDistrict] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const loadCommunity = async () => {
    try {
      const data = await apiRequest<{ verifiedNgos: NgoItem[]; campaigns: CampaignItem[]; nightVolunteerCount: number }>('/community/public');
      setNgos(data.verifiedNgos || []);
      setCampaigns(data.campaigns || []);
      setNightVolCount(data.nightVolunteerCount || 0);
    } catch {
      // handled offline
    }
  };

  useEffect(() => {
    void loadCommunity();
  }, []);

  const handleVolunteerSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/volunteers/profile', {
      method: 'POST',
      body: JSON.stringify({ networkLevel, groupName, district, mandal, villageOrWard: village, nightAvailable }),
    });
    setMsg('Volunteer network profile saved.');
    await loadCommunity();
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    const startAt = new Date(Date.now() + 86400000).toISOString();
    const endAt = new Date(Date.now() + 86400000 + 18000000).toISOString();
    await apiRequest('/community/campaigns', {
      method: 'POST',
      body: JSON.stringify({ title: campTitle, campaignType: 'DONATION_CAMP', location: campLoc, district: campDistrict, startAt, endAt }),
    });
    setCampTitle('');
    setMsg('Donation camp created.');
    await loadCommunity();
  };

  const handleJoinCamp = async (id: number) => {
    await apiRequest(`/community/campaigns/${id}/register`, { method: 'POST' });
    setMsg('Registered for donation camp!');
    await loadCommunity();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2">
          <Users className="h-8 w-8 text-humanity-600" />
          <span>{t('nav.community')}</span>
        </h1>
        <span className="rounded-full bg-indigo-100 px-4 py-1.5 text-xs font-black text-indigo-900">
          Night Volunteers Ready: {nightVolCount}
        </span>
      </div>

      {msg && <div className="flex items-center gap-2 rounded-xl bg-emerald-100 p-3 font-bold text-emerald-900"><CheckCircle2 className="h-5 w-5" /><span>{msg}</span></div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Volunteer Network Levels */}
        <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black">Volunteer Network Registration</h2>
          <p className="text-xs text-slate-500">College clubs, Corporate groups, Village, Mandal, District, and State donor networks.</p>
          {isAuthenticated ? (
            <form onSubmit={handleVolunteerSave} className="space-y-3">
              <select value={networkLevel} onChange={(e) => setNetworkLevel(e.target.value)} className="w-full rounded-xl border p-2.5 dark:bg-slate-800">
                <option value="COLLEGE_CLUB">College Blood Donation Club</option>
                <option value="CORPORATE_GROUP">Corporate Donor Group</option>
                <option value="VILLAGE">Village-Level Network</option>
                <option value="MANDAL">Mandal-Level Network</option>
                <option value="DISTRICT">District-Level Network</option>
                <option value="STATE">State-Level Network</option>
              </select>
              <input value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Club / Group Name" className="w-full rounded-xl border p-2.5 dark:bg-slate-800" />
              <div className="grid grid-cols-3 gap-2">
                <input required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" className="rounded-xl border p-2.5 dark:bg-slate-800" />
                <input value={mandal} onChange={(e) => setMandal(e.target.value)} placeholder="Mandal" className="rounded-xl border p-2.5 dark:bg-slate-800" />
                <input value={village} onChange={(e) => setVillage(e.target.value)} placeholder="Village/Ward" className="rounded-xl border p-2.5 dark:bg-slate-800" />
              </div>
              <label className="flex items-center gap-2 text-xs font-bold">
                <input type="checkbox" checked={nightAvailable} onChange={(e) => setNightAvailable(e.target.checked)} />
                <span>Available for Night Coordination (11 PM – 7 AM)</span>
              </label>
              <button type="submit" className="rounded-xl bg-humanity-600 px-5 py-2.5 font-bold text-white">Save Volunteer Profile</button>
            </form>
          ) : (
            <p className="text-sm text-slate-600">Sign in as a Volunteer or Donor to join a regional network.</p>
          )}
        </section>

        {/* Verified NGOs */}
        <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black">Verified NGO Directory ({ngos.length})</h2>
          <div className="space-y-2.5">
            {ngos.map((n) => (
              <div key={n.id} className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800">
                <p className="font-black">{n.name}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.district}, {n.state} • {n.focusArea} • {n.contactPhone}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Donation Camps & Campaigns */}
      <section className="lb-card rounded-2xl border bg-white p-5 space-y-4 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-xl font-black flex items-center gap-2"><CalendarHeart className="h-6 w-6 text-blood-600" />Donation Camps & Community Campaigns ({campaigns.length})</h2>
        {isAuthenticated && (hasRole('NGO') || hasRole('VOLUNTEER') || hasRole('ADMIN') || hasRole('SUPER_ADMIN')) && (
          <form onSubmit={handleCreateCampaign} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input required value={campTitle} onChange={(e) => setCampTitle(e.target.value)} placeholder="Camp Title" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={campLoc} onChange={(e) => setCampLoc(e.target.value)} placeholder="Venue" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <input required value={campDistrict} onChange={(e) => setCampDistrict(e.target.value)} placeholder="District" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <button type="submit" className="rounded-xl bg-blood-600 font-bold text-white py-2.5">Launch Camp</button>
          </form>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {campaigns.map((c) => (
            <div key={c.id} className="rounded-xl border p-4 text-sm dark:border-slate-700 flex items-center justify-between gap-3">
              <div>
                <p className="font-black">{c.title}</p>
                <p className="text-xs text-slate-500">{c.location}, {c.district} • {formatDateTime(c.startAt)}</p>
                <p className="text-xs font-bold text-humanity-700">Registered: {c.registeredCount}</p>
              </div>
              {isAuthenticated && (
                <button type="button" onClick={() => void handleJoinCamp(c.id)} className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white">Join</button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const DisasterResponsePage: React.FC = () => {
  const { t } = useI18n();
  const { isAuthenticated, hasRole } = useAuth();
  const [events, setEvents] = useState<DisasterItem[]>([]);
  const [disclaimer, setDisclaimer] = useState(t('disaster.disclaimer'));
  const [districtStats, setDistrictStats] = useState<Record<string, { total: number; completedVerified: number }>>({});

  const [title, setTitle] = useState('');
  const [disasterType, setDisasterType] = useState('FLOOD');
  const [district, setDistrict] = useState('');
  const [description, setDescription] = useState('');

  const loadDisasters = async () => {
    try {
      const [d, imp] = await Promise.all([
        apiRequest<{ history: DisasterItem[]; officialDisclaimer: string }>('/disasters/public'),
        apiRequest<{ districtStatistics: Record<string, { total: number; completedVerified: number }> }>('/impact/public'),
      ]);
      setEvents(d.history || []);
      if (d.officialDisclaimer) setDisclaimer(d.officialDisclaimer);
      setDistrictStats(imp.districtStatistics || {});
    } catch {
      // handled offline
    }
  };

  useEffect(() => {
    void loadDisasters();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/disasters', {
      method: 'POST',
      body: JSON.stringify({ title, disasterType, severity: 'CRITICAL', district, state: 'Telangana', description }),
    });
    setTitle('');
    setDescription('');
    await loadDisasters();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="rounded-3xl bg-slate-900 p-6 text-white">
        <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-3">
          <Siren className="h-9 w-9 text-red-500" />
          <span>{t('nav.disaster')} Network</span>
        </h1>
        <p className="mt-2 text-sm text-slate-200">{disclaimer}</p>
      </div>

      <div className="flex items-start gap-2 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-sm font-bold text-amber-950">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600" />
        <span>Official Government Helplines: 112 (Emergency), 108 (Ambulance), 1078 (Disaster NDMA).</span>
      </div>

      {/* Regional Blood Demand Heatmap Summary */}
      <section className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-black">Regional Blood Demand Heatmap (Verified Request Counts)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(districtStats).length === 0 ? (
            <p className="text-sm text-slate-500 col-span-4">No active surge demand recorded yet.</p>
          ) : (
            Object.entries(districtStats).map(([dist, st]) => (
              <div key={dist} className="rounded-xl border border-red-200 bg-red-50 p-3 dark:bg-red-950/30">
                <p className="font-black text-blood-800 dark:text-blood-300">{dist}</p>
                <p className="text-xs font-bold">Total Requests: {st.total} • Verified Completed: {st.completedVerified}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {isAuthenticated && (hasRole('ADMIN') || hasRole('SUPER_ADMIN') || hasRole('NGO') || hasRole('VOLUNTEER')) && (
        <form onSubmit={handlePublish} className="lb-card rounded-2xl border bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-black">Announce Regional Disaster Coordination Alert</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Alert Title" className="rounded-xl border p-2.5 dark:bg-slate-800" />
            <select value={disasterType} onChange={(e) => setDisasterType(e.target.value)} className="rounded-xl border p-2.5 dark:bg-slate-800">
              <option value="FLOOD">Flood</option>
              <option value="MASS_ACCIDENT">Mass Accident</option>
              <option value="NATURAL_DISASTER">Natural Disaster</option>
            </select>
            <input required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" className="rounded-xl border p-2.5 dark:bg-slate-800" />
          </div>
          <textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Coordination details & safe center instructions..." className="w-full rounded-xl border p-2.5 dark:bg-slate-800" />
          <button type="submit" className="rounded-xl bg-red-600 px-5 py-2.5 font-black text-white">Broadcast Disaster Coordination Alert</button>
        </form>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-black">Disaster Coordination Announcements & History ({events.length})</h2>
        {events.map((ev) => (
          <div key={ev.id} className="lb-card rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="flex justify-between">
              <span className="font-black text-blood-700">{ev.title} ({ev.disasterType})</span>
              <span className="rounded-full bg-red-100 px-3 py-0.5 text-xs font-black text-red-900">{ev.district} • {ev.severity}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{ev.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
};
