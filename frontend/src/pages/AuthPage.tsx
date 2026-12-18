import React, { useState } from 'react';
import { ShieldCheck, KeyRound, UserPlus, LogIn, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth, AuthUser } from '../context/AuthContext';
import { apiRequest } from '../services/apiClient';
import { speechService } from '../services/speechService';

interface Props {
  initialTab?: 'LOGIN' | 'SIGNUP' | 'RESET';
  onSuccess: (user: AuthUser) => void;
}

const ROLES = ['DONOR', 'SEEKER', 'HOSPITAL', 'BLOOD_BANK', 'VOLUNTEER', 'NGO'];

export const AuthPage: React.FC<Props> = ({ initialTab = 'LOGIN', onSuccess }) => {
  const { t, language, speakText } = useI18n();
  const { appMode, slowVoice } = useAccessibility();
  const { loginSuccess } = useAuth();

  const [tab, setTab] = useState<'LOGIN' | 'SIGNUP' | 'RESET'>(initialTab);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [roleCode, setRoleCode] = useState('DONOR');
  const [district, setDistrict] = useState('Hyderabad');
  const [city, setCity] = useState('Hyderabad');
  const [consentGranted, setConsentGranted] = useState(false);

  const [otp, setOtp] = useState('');
  const [otpSentMsg, setOtpSentMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await apiRequest<{ accessToken: string; refreshToken: string; user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier,
          password,
          deviceLabel: navigator.userAgent.slice(0, 60),
          deviceFingerprint: 'web-' + (localStorage.getItem('lifeblood_device_fp') || 'default'),
        }),
      });
      loginSuccess(res.accessToken, res.refreshToken, res.user);
      speechService.playTone('success');
      onSuccess(res.user);
    } catch (err) {
      speechService.playTone('error');
      const msg = err instanceof Error ? err.message : 'Login failed';
      setErrorMsg(msg);
      speakText(msg, slowVoice);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!consentGranted) {
      setErrorMsg(t('auth.consentLabel'));
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ accessToken: string; refreshToken: string; user: AuthUser }>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          phone,
          email: email.trim() || null,
          password,
          roleCode,
          languageCode: language,
          appMode,
          district,
          city,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
          consentGranted,
        }),
      });
      loginSuccess(res.accessToken, res.refreshToken, res.user);
      speechService.playTone('success');
      onSuccess(res.user);
    } catch (err) {
      speechService.playTone('error');
      setErrorMsg(err instanceof Error ? err.message : 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestResetOtp = async () => {
    setErrorMsg(null);
    setOtpSentMsg(null);
    try {
      const res = await apiRequest<{ status: string }>('/auth/otp/request', {
        method: 'POST',
        body: JSON.stringify({ identifier, channel: 'PHONE', purpose: 'PASSWORD_RESET' }),
      });
      setOtpSentMsg(`OTP status: ${res.status} (check backend dev logs in local mode).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'OTP request failed');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await apiRequest('/auth/password-reset', {
        method: 'POST',
        body: JSON.stringify({ identifier, otp, newPassword: password }),
      });
      setOtpSentMsg('Password updated! You may now sign in.');
      setTab('LOGIN');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Password reset failed');
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <div className="lb-card rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-900">
        {/* Tab Switcher */}
        <div className="mb-6 grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setTab('LOGIN')}
            className={`lb-touch-target rounded-xl py-2.5 text-sm font-extrabold ${
              tab === 'LOGIN' ? 'bg-blood-600 text-white' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {t('nav.login')}
          </button>
          <button
            type="button"
            onClick={() => setTab('SIGNUP')}
            className={`lb-touch-target rounded-xl py-2.5 text-sm font-extrabold ${
              tab === 'SIGNUP' ? 'bg-blood-600 text-white' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {t('nav.signup')}
          </button>
          <button
            type="button"
            onClick={() => setTab('RESET')}
            className={`lb-touch-target rounded-xl py-2.5 text-sm font-extrabold ${
              tab === 'RESET' ? 'bg-blood-600 text-white' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {t('auth.resetPassword')}
          </button>
        </div>

        {errorMsg && (
          <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl bg-red-100 p-3 text-sm font-bold text-red-900">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {otpSentMsg && (
          <div role="status" className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-100 p-3 text-sm font-bold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{otpSentMsg}</span>
          </div>
        )}

        {tab === 'LOGIN' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <LogIn className="h-6 w-6 text-blood-600" />
              <span>{t('auth.loginTitle')}</span>
            </h1>
            <div>
              <label className="block text-sm font-bold mb-1">{t('auth.phone')} / {t('auth.email')}</label>
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600"
              />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">{t('auth.password')}</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="lb-touch-target w-full rounded-xl bg-blood-600 py-3 font-black text-white hover:bg-blood-700"
            >
              {loading ? t('common.loading') : t('nav.login')}
            </button>
          </form>
        )}

        {tab === 'SIGNUP' && (
          <form onSubmit={handleSignup} className="space-y-4">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <UserPlus className="h-6 w-6 text-humanity-600" />
              <span>{t('auth.signupTitle')}</span>
            </h1>
            <div>
              <label className="block text-sm font-bold mb-1">{t('auth.fullName')}</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold mb-1">{t('auth.phone')}</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('auth.email')}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold mb-1">{t('auth.role')}</label>
                <select value={roleCode} onChange={(e) => setRoleCode(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600">
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('auth.password')}</label>
                <input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold mb-1">{t('request.district')}</label>
                <input value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('request.city')}</label>
                <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
              </div>
            </div>
            <label className="flex items-start gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <input type="checkbox" checked={consentGranted} onChange={(e) => setConsentGranted(e.target.checked)} className="mt-1 h-4 w-4" />
              <span>{t('auth.consentLabel')}</span>
            </label>
            <button type="submit" disabled={loading} className="lb-touch-target w-full rounded-xl bg-humanity-600 py-3 font-black text-white hover:bg-humanity-700">
              {loading ? t('common.loading') : t('nav.signup')}
            </button>
          </form>
        )}

        {tab === 'RESET' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <KeyRound className="h-6 w-6 text-blood-600" />
              <span>{t('auth.resetPassword')}</span>
            </h1>
            <div>
              <label className="block text-sm font-bold mb-1">{t('auth.phone')} / {t('auth.email')}</label>
              <div className="flex gap-2">
                <input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="flex-1 rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
                <button type="button" onClick={handleRequestResetOtp} className="rounded-xl bg-slate-900 px-4 font-bold text-white">OTP</button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">{t('auth.otpTitle')}</label>
              <input required value={otp} onChange={(e) => setOtp(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">{t('auth.password')}</label>
              <input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-slate-300 p-3 dark:bg-slate-800 dark:border-slate-600" />
            </div>
            <button type="submit" className="lb-touch-target w-full rounded-xl bg-blood-600 py-3 font-black text-white">
              {t('common.submit')}
            </button>
          </form>
        )}

        <p className="mt-5 flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500">
          <ShieldCheck className="h-4 w-4 text-humanity-600" />
          <span>{t('policy.freeServiceNotice')}</span>
        </p>
      </div>
    </div>
  );
};
