import React, { useEffect, useState } from 'react';
import { HeartHandshake, Moon, Calendar, Award, ShieldAlert, Share2, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { apiRequest } from '../services/apiClient';

interface DonorProfileDto {
  bloodGroup: string;
  rhFactor: string;
  availabilityStatus: string;
  nightAvailabilityEnabled: boolean;
  nightStartTime: string;
  nightEndTime: string;
  preferredDonationLocation?: string;
  lastDonationDate?: string;
  temporaryUnavailableUntil?: string;
  donorVerified: boolean;
  consentGranted: boolean;
  hidePhonePublicly: boolean;
  referralCode?: string;
  totalVerifiedDonations: number;
}

export const DonorDashboardPage: React.FC = () => {
  const { t } = useI18n();
  const [profile, setProfile] = useState<DonorProfileDto>({
    bloodGroup: 'O_POS',
    rhFactor: 'POSITIVE',
    availabilityStatus: 'AVAILABLE',
    nightAvailabilityEnabled: false,
    nightStartTime: '23:00',
    nightEndTime: '07:00',
    preferredDonationLocation: '',
    donorVerified: false,
    consentGranted: true,
    hidePhonePublicly: true,
    totalVerifiedDonations: 0,
  });
  const [eligibilityReminder, setEligibilityReminder] = useState(t('donor.medicalDisclaimer'));
  const [achievements, setAchievements] = useState<string[]>([]);
  const [history, setHistory] = useState<Array<{ id: number; bloodGroup: string; donatedAt: string; certificateCode: string }>>([]);
  const [calDate, setCalDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [calAvailable, setCalAvailable] = useState(true);
  const [calNight, setCalNight] = useState(true);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const loadDonor = async () => {
    try {
      const data = await apiRequest<{
        profile: DonorProfileDto | null;
        eligibilityReminder: string;
        achievements: string[];
        donationHistory: Array<{ id: number; bloodGroup: string; donatedAt: string; certificateCode: string }>;
      }>('/donors/me');
      if (data.profile) setProfile(data.profile);
      if (data.eligibilityReminder) setEligibilityReminder(data.eligibilityReminder);
      setAchievements(data.achievements || []);
      setHistory(data.donationHistory || []);
    } catch {
      // keep editable defaults if profile not yet created
    }
  };

  useEffect(() => {
    void loadDonor();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    const updated = await apiRequest<DonorProfileDto>('/donors/me', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
    setProfile(updated);
    setSavedMsg('Donor preferences saved.');
  };

  const handleCalendarSave = async () => {
    await apiRequest('/donors/calendar', {
      method: 'POST',
      body: JSON.stringify({ availableDate: calDate, available: calAvailable, nightSlotEnabled: calNight }),
    });
    setSavedMsg(`Calendar slot saved for ${calDate}`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <HeartHandshake className="h-8 w-8 text-blood-600" />
          <span>{t('nav.donor')}</span>
        </h1>
        <span className="rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-extrabold text-emerald-900">
          {profile.donorVerified ? 'Verified Donor' : 'Pending Center Verification'}
        </span>
      </div>

      {/* Mandatory Medical Eligibility Safety Banner */}
      <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-400 bg-amber-50 p-4 text-amber-950 dark:bg-amber-950/30 dark:text-amber-100">
        <ShieldAlert className="h-6 w-6 shrink-0 text-amber-600" />
        <p className="text-sm font-bold">{eligibilityReminder}</p>
      </div>

      {savedMsg && (
        <div role="status" className="flex items-center gap-2 rounded-xl bg-emerald-100 p-3 font-bold text-emerald-900">
          <CheckCircle2 className="h-5 w-5" />
          <span>{savedMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="lb-card rounded-2xl border border-slate-200 bg-white p-6 space-y-5 dark:border-slate-700 dark:bg-slate-900">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">{t('request.bloodGroup')}</label>
            <select
              value={profile.bloodGroup}
              onChange={(e) => {
                const bg = e.target.value;
                setProfile({ ...profile, bloodGroup: bg, rhFactor: bg.endsWith('NEG') ? 'NEGATIVE' : 'POSITIVE' });
              }}
              className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600"
            >
              {['O_POS', 'O_NEG', 'A_POS', 'A_NEG', 'B_POS', 'B_NEG', 'AB_POS', 'AB_NEG'].map((g) => (
                <option key={g} value={g}>{g.replace('_POS', '+').replace('_NEG', '-')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Availability Status</label>
            <select
              value={profile.availabilityStatus}
              onChange={(e) => setProfile({ ...profile, availabilityStatus: e.target.value })}
              className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600"
            >
              <option value="AVAILABLE">Available</option>
              <option value="TEMPORARILY_UNAVAILABLE">Temporarily Unavailable</option>
              <option value="UNAVAILABLE">Unavailable</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Last Donation Date</label>
            <input
              type="date"
              value={profile.lastDonationDate || ''}
              onChange={(e) => setProfile({ ...profile, lastDonationDate: e.target.value })}
              className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">Preferred Donation Center / Location</label>
            <input
              value={profile.preferredDonationLocation || ''}
              onChange={(e) => setProfile({ ...profile, preferredDonationLocation: e.target.value })}
              placeholder="City Hospital / Red Cross Center"
              className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Temporarily Unavailable Until</label>
            <input
              type="date"
              value={profile.temporaryUnavailableUntil || ''}
              onChange={(e) => setProfile({ ...profile, temporaryUnavailableUntil: e.target.value })}
              className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600"
            />
          </div>
        </div>

        {/* Night Availability Box */}
        <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
          <label className="flex items-center gap-3 font-extrabold text-indigo-950 dark:text-indigo-100">
            <input
              type="checkbox"
              checked={profile.nightAvailabilityEnabled}
              onChange={(e) => setProfile({ ...profile, nightAvailabilityEnabled: e.target.checked })}
              className="h-5 w-5"
            />
            <Moon className="h-5 w-5 text-indigo-600" />
            <span>{t('night.title')}</span>
          </label>
          <p className="mt-1 text-xs font-semibold text-indigo-800 dark:text-indigo-200">{t('night.disclaimer')}</p>
          {profile.nightAvailabilityEnabled && (
            <div className="mt-3 grid grid-cols-2 gap-3 max-w-sm">
              <div>
                <label className="text-xs font-bold">Start Time</label>
                <input type="time" value={profile.nightStartTime} onChange={(e) => setProfile({ ...profile, nightStartTime: e.target.value })} className="w-full rounded-lg border p-2 dark:bg-slate-800" />
              </div>
              <div>
                <label className="text-xs font-bold">End Time</label>
                <input type="time" value={profile.nightEndTime} onChange={(e) => setProfile({ ...profile, nightEndTime: e.target.value })} className="w-full rounded-lg border p-2 dark:bg-slate-800" />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-4 text-sm font-bold">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={profile.consentGranted} onChange={(e) => setProfile({ ...profile, consentGranted: e.target.checked })} />
            <span>Voluntary Donor Match Consent</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={profile.hidePhonePublicly} onChange={(e) => setProfile({ ...profile, hidePhonePublicly: e.target.checked })} />
            <span>Mask Phone Number on Public Views</span>
          </label>
        </div>

        <button type="submit" className="lb-touch-target rounded-xl bg-blood-600 px-6 py-3 font-black text-white hover:bg-blood-700">
          {t('common.save')}
        </button>
      </form>

      {/* Availability Calendar & Referral / Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blood-600" />
            <span>Donor Availability Calendar</span>
          </h2>
          <input type="date" value={calDate} onChange={(e) => setCalDate(e.target.value)} className="w-full rounded-xl border p-2.5 dark:bg-slate-800" />
          <div className="flex gap-4 text-sm font-bold">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={calAvailable} onChange={(e) => setCalAvailable(e.target.checked)} />
              <span>Available</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={calNight} onChange={(e) => setCalNight(e.target.checked)} />
              <span>Night Slot</span>
            </label>
          </div>
          <button type="button" onClick={() => void handleCalendarSave()} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">
            Update Date Slot
          </button>
        </section>

        <section className="lb-card rounded-2xl border border-slate-200 bg-white p-5 space-y-3 dark:border-slate-700 dark:bg-slate-900">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            <span>Certificates, Badges & Referral</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {achievements.length === 0 ? (
              <span className="text-sm text-slate-500">Complete verified donations to earn appreciation certificates.</span>
            ) : (
              achievements.map((a) => (
                <span key={a} className="rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">{a}</span>
              ))
            )}
          </div>
          {profile.referralCode && (
            <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-3 text-sm font-bold dark:bg-slate-800">
              <Share2 className="h-4 w-4 text-humanity-600" />
              <span>Referral Code: {profile.referralCode}</span>
            </div>
          )}
          <div className="text-xs text-slate-500">
            Verified Donations Recorded: <strong>{history.length}</strong>
          </div>
        </section>
      </div>
    </div>
  );
};
