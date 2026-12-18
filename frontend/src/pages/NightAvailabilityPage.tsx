import React, { useEffect, useState } from 'react';
import { Moon, Search, ShieldAlert, Building2, Clock } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { apiRequest } from '../services/apiClient';

interface NightDonorItem {
  donorUserId: number;
  displayName: string;
  bloodGroup: string;
  district: string;
  city: string;
  nightWindow: string;
  timezone: string;
  activeRightNow: boolean;
  verified: boolean;
  medicalDisclaimer: string;
}

export const NightAvailabilityPage: React.FC = () => {
  const { t } = useI18n();
  const [bloodGroup, setBloodGroup] = useState('');
  const [district, setDistrict] = useState('');
  const [donors, setDonors] = useState<NightDonorItem[]>([]);
  const [loading, setLoading] = useState(false);

  const searchNight = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (bloodGroup) qs.set('bloodGroup', bloodGroup);
      if (district) qs.set('district', district);
      const data = await apiRequest<NightDonorItem[]>(`/donors/night-search?${qs.toString()}`);
      setDonors(data);
    } catch {
      setDonors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void searchNight();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 p-6 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <Moon className="h-9 w-9 text-amber-300" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-black">{t('night.title')}</h1>
            <p className="mt-1 text-sm text-indigo-100">{t('night.disclaimer')}</p>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
        <ShieldAlert className="h-6 w-6 shrink-0 text-amber-600" />
        <p className="text-sm font-bold">{t('donor.medicalDisclaimer')}</p>
      </div>

      {/* Night Emergency Donor Search */}
      <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="rounded-xl border p-3 dark:bg-slate-800">
            <option value="">All Blood Groups</option>
            {['O_POS', 'O_NEG', 'A_POS', 'A_NEG', 'B_POS', 'B_NEG', 'AB_POS', 'AB_NEG'].map((g) => (
              <option key={g} value={g}>{g.replace('_POS', '+').replace('_NEG', '-')}</option>
            ))}
          </select>
          <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={t('request.district')} className="rounded-xl border p-3 dark:bg-slate-800" />
          <button type="button" onClick={() => void searchNight()} className="lb-touch-target inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 font-bold text-white">
            <Search className="h-5 w-5" />
            <span>{t('common.search')}</span>
          </button>
        </div>

        {loading ? (
          <p className="text-sm font-bold text-slate-500">{t('common.loading')}</p>
        ) : donors.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 p-6 text-center text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            No opted-in night donors matched the current filter (only donors who explicitly enabled night availability appear here).
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {donors.map((d) => (
              <div key={d.donorUserId} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black">{d.displayName}</span>
                  <span className="rounded-full bg-blood-100 px-3 py-1 text-sm font-black text-blood-800">
                    {d.bloodGroup.replace('_POS', '+').replace('_NEG', '-')}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {d.city}, {d.district} • TZ: {d.timezone}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-100 px-2.5 py-1 text-indigo-900">
                    <Clock className="h-3.5 w-3.5" />
                    {d.nightWindow}
                  </span>
                  <span className={`rounded-lg px-2.5 py-1 ${d.activeRightNow ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'}`}>
                    {d.activeRightNow ? 'Within Night Window Now' : 'Outside Current Night Window'}
                  </span>
                  {d.verified && <span className="rounded-lg bg-sky-100 px-2.5 py-1 text-sky-900">Verified</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-3 text-sm font-semibold dark:border-slate-700 dark:bg-slate-900">
        <Building2 className="h-6 w-6 text-blood-600 shrink-0" />
        <span>For 24x7 verified hospitals and licensed blood banks, open the Emergency Blood Locator.</span>
      </div>
    </div>
  );
};
