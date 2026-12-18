import React, { useEffect, useState } from 'react';
import { BarChart3, Printer, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { apiRequest } from '../services/apiClient';

interface ImpactData {
  policy: string;
  registeredDonors: number;
  verifiedDonors: number;
  activeDonors: number;
  requestsCreated: number;
  requestsCompletedVerified: number;
  requestsPending: number;
  requestsCancelled: number;
  verifiedHospitals: number;
  verifiedBloodBanks: number;
  verifiedVolunteers: number;
  districtStatistics: Record<string, { total: number; completedVerified: number }>;
  monthlyVerifiedCompletions: Record<string, number>;
  verificationNote: string;
}

export const ImpactReportPage: React.FC = () => {
  const { t, formatNumber } = useI18n();
  const [data, setData] = useState<ImpactData | null>(null);

  useEffect(() => {
    apiRequest<ImpactData>('/impact/public')
      .then(setData)
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2">
          <BarChart3 className="h-8 w-8 text-blood-600" />
          <span>{t('nav.impact')} & Annual Life Impact Report</span>
        </h1>
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print lb-touch-target inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white"
        >
          <Printer className="h-4 w-4" />
          <span>Download / Print PDF Report</span>
        </button>
      </div>

      {!data ? (
        <p className="text-sm font-bold text-slate-500">{t('common.loading')}</p>
      ) : (
        <>
          <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4 text-xs font-bold text-emerald-950 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-humanity-600 shrink-0" />
            <span>{data.verificationNote} ({data.policy})</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              ['Registered Donors', data.registeredDonors],
              ['Verified Donors', data.verifiedDonors],
              ['Active Donors', data.activeDonors],
              ['Requests Created', data.requestsCreated],
              ['Verified Completed', data.requestsCompletedVerified],
              ['Requests Pending', data.requestsPending],
              ['Requests Cancelled', data.requestsCancelled],
              ['Verified Hospitals', data.verifiedHospitals],
              ['Verified Blood Banks', data.verifiedBloodBanks],
              ['Verified Volunteers', data.verifiedVolunteers],
            ].map(([label, val]) => (
              <div key={String(label)} className="lb-card rounded-2xl border bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-xs font-bold text-slate-500">{label}</p>
                <p className="mt-1 text-2xl font-black text-blood-700 dark:text-blood-400">{formatNumber(Number(val))}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="lb-card rounded-2xl border bg-white p-5 space-y-2 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-lg font-black">District-Level Statistics</h2>
              {Object.entries(data.districtStatistics).length === 0 ? (
                <p className="text-xs text-slate-500">No district requests recorded yet.</p>
              ) : (
                Object.entries(data.districtStatistics).map(([dist, st]) => (
                  <div key={dist} className="flex justify-between rounded-lg bg-slate-50 p-2.5 text-xs font-bold dark:bg-slate-800">
                    <span>{dist}</span>
                    <span>Total: {formatNumber(st.total)} • Verified Done: {formatNumber(st.completedVerified)}</span>
                  </div>
                ))
              )}
            </section>

            <section className="lb-card rounded-2xl border bg-white p-5 space-y-2 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-lg font-black">Monthly Verified Completions</h2>
              {Object.entries(data.monthlyVerifiedCompletions).length === 0 ? (
                <p className="text-xs text-slate-500">No completed donations recorded yet.</p>
              ) : (
                Object.entries(data.monthlyVerifiedCompletions).map(([month, count]) => (
                  <div key={month} className="flex justify-between rounded-lg bg-slate-50 p-2.5 text-xs font-bold dark:bg-slate-800">
                    <span>{month}</span>
                    <span>{formatNumber(count)} verified unit completion(s)</span>
                  </div>
                ))
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};
