import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageSelectionPage } from './pages/LanguageSelectionPage';
import { ZeroMoneyBanner } from './components/ZeroMoneyBanner';
import { AccessibilityToolbar } from './components/AccessibilityToolbar';
import { OfflineStatusBanner } from './components/OfflineStatusBanner';
import { Navbar } from './components/Navbar';
import { RoleGuard } from './components/RoleGuard';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { NotificationDrawer, NotificationItem } from './components/NotificationDrawer';
import { EasyModeHome, EasyView } from './components/easy/EasyModeHome';
import { EasyBloodRequestWizard } from './components/easy/EasyBloodRequestWizard';
import { EasyDonateGuide } from './components/easy/EasyDonateGuide';
import { EasyHelpAndFeedback } from './components/easy/EasyHelpAndFeedback';
import { NormalHomePage } from './pages/NormalHomePage';
import { apiRequest } from './services/apiClient';

function lazyNamed<T extends React.ComponentType<any>>(
  loader: () => Promise<Record<string, T>>,
  exportName: string
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    const mod = await loader();
    return { default: mod[exportName] };
  });
}

const AuthPage = lazyNamed(() => import('./pages/AuthPage'), 'AuthPage');
const ProfileAndPrivacyPage = lazyNamed(() => import('./pages/ProfileAndPrivacyPage'), 'ProfileAndPrivacyPage');
const DonorDashboardPage = lazyNamed(() => import('./pages/DonorDashboardPage'), 'DonorDashboardPage');
const NightAvailabilityPage = lazyNamed(() => import('./pages/NightAvailabilityPage'), 'NightAvailabilityPage');
const FamilyEmergencyDashboardPage = lazyNamed(() => import('./pages/FamilyEmergencyDashboardPage'), 'FamilyEmergencyDashboardPage');
const EmergencySosPage = lazyNamed(() => import('./pages/EmergencySosPage'), 'EmergencySosPage');
const BloodRequestPage = lazyNamed(() => import('./pages/BloodRequestPage'), 'BloodRequestPage');
const BloodLocatorPage = lazyNamed(() => import('./pages/BloodLocatorPage'), 'BloodLocatorPage');
const HospitalDashboardPage = lazyNamed(() => import('./pages/HospitalDashboardPage'), 'HospitalDashboardPage');
const BloodBankDashboardPage = lazyNamed(() => import('./pages/BloodBankDashboardPage'), 'BloodBankDashboardPage');
const CommunityPage = lazyNamed(() => import('./pages/CommunityDisasterPage'), 'CommunityPage');
const DisasterResponsePage = lazyNamed(() => import('./pages/CommunityDisasterPage'), 'DisasterResponsePage');
const AwarenessHubPage = lazyNamed(() => import('./pages/AwarenessHubPage'), 'AwarenessHubPage');
const FeedbackCenterPage = lazyNamed(() => import('./pages/FeedbackCenterPage'), 'FeedbackCenterPage');
const ImpactReportPage = lazyNamed(() => import('./pages/ImpactReportPage'), 'ImpactReportPage');
const AdminDashboardPage = lazyNamed(() => import('./pages/AdminDashboardPage'), 'AdminDashboardPage');

const RouteLoader: React.FC = () => (
  <div role="status" className="mx-auto max-w-3xl px-4 py-12 text-center text-base font-bold text-slate-600 dark:text-slate-300">
    Loading LIFE BLOOD...
  </div>
);

const AppShell: React.FC = () => {
  const { hasSelectedLanguage, t } = useI18n();
  const { appMode } = useAccessibility();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [showLangPicker, setShowLangPicker] = useState<boolean>(!hasSelectedLanguage);
  const [easyView, setEasyView] = useState<EasyView | 'AUTH'>('HOME');
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated || !navigator.onLine) return;
    apiRequest<{ unreadCount: number; items: NotificationItem[] }>('/notifications')
      .then((d) => {
        setUnreadCount(d.unreadCount || 0);
        setNotifications(d.items || []);
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const handleMarkRead = async (id: number) => {
    await apiRequest(`/notifications/${id}/read`, { method: 'POST' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  if (showLangPicker) {
    return (
      <LanguageSelectionPage
        onComplete={(mode) => {
          setShowLangPicker(false);
          if (mode === 'EASY') setEasyView('HOME');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <ZeroMoneyBanner />
      <AccessibilityToolbar onOpenLanguagePicker={() => setShowLangPicker(true)} />
      <OfflineStatusBanner />

      {appMode === 'EASY' ? (
        <main aria-label="Easy Mode Interface">
          <Suspense fallback={<RouteLoader />}>
          {easyView === 'HOME' && (
            <EasyModeHome
              onNavigate={(v) => setEasyView(v)}
              onOpenVoice={() => setVoiceOpen(true)}
            />
          )}
          {easyView === 'NEED_BLOOD' && <EasyBloodRequestWizard onBackHome={() => setEasyView('HOME')} />}
          {easyView === 'DONATE' && (
            <EasyDonateGuide
              onBackHome={() => setEasyView('HOME')}
              onProceedToSignup={() => setEasyView('AUTH')}
            />
          )}
          {easyView === 'AUTH' && (
            <div className="mx-auto max-w-2xl px-4 py-4">
              <button
                type="button"
                onClick={() => setEasyView('HOME')}
                className="lb-touch-target mb-3 rounded-2xl border-2 border-slate-400 bg-white px-5 py-3 text-lg font-black text-slate-900"
              >
                ← {t('common.home')}
              </button>
              <AuthPage initialTab="SIGNUP" onSuccess={() => setEasyView('HOME')} />
            </div>
          )}
          {easyView === 'HOSPITAL' && (
            <div className="mx-auto max-w-5xl px-4 py-4">
              <button
                type="button"
                onClick={() => setEasyView('HOME')}
                className="lb-touch-target mb-3 rounded-2xl border-2 border-slate-400 bg-white px-5 py-3 text-lg font-black text-slate-900"
              >
                ← {t('common.home')}
              </button>
              <BloodLocatorPage />
            </div>
          )}
          {easyView === 'HELP' && <EasyHelpAndFeedback onBackHome={() => setEasyView('HOME')} />}
          {easyView === 'SOS' && (
            <div className="mx-auto max-w-5xl px-4 py-4">
              <button
                type="button"
                onClick={() => setEasyView('HOME')}
                className="lb-touch-target mb-3 rounded-2xl border-2 border-slate-400 bg-white px-5 py-3 text-lg font-black text-slate-900"
              >
                ← {t('common.home')}
              </button>
              <EmergencySosPage />
            </div>
          )}
          </Suspense>
        </main>
      ) : (
        <>
          <Navbar unreadNotifications={unreadCount} onOpenNotifications={() => setNotifOpen(true)} />
          <main>
            <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<NormalHomePage onOpenVoice={() => setVoiceOpen(true)} />} />
              <Route path="/auth" element={<AuthPage onSuccess={() => navigate('/')} />} />
              <Route path="/sos" element={<EmergencySosPage />} />
              <Route path="/locator" element={<BloodLocatorPage />} />
              <Route path="/requests" element={<BloodRequestPage />} />
              <Route path="/night" element={<NightAvailabilityPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/disaster" element={<DisasterResponsePage />} />
              <Route path="/awareness" element={<AwarenessHubPage />} />
              <Route path="/feedback" element={<FeedbackCenterPage />} />
              <Route path="/impact" element={<ImpactReportPage />} />

              <Route path="/profile" element={<RoleGuard><ProfileAndPrivacyPage /></RoleGuard>} />
              <Route path="/donor" element={<RoleGuard allowedRoles={['DONOR', 'ADMIN', 'SUPER_ADMIN']}><DonorDashboardPage /></RoleGuard>} />
              <Route path="/family" element={<RoleGuard allowedRoles={['SEEKER', 'DONOR', 'ADMIN', 'SUPER_ADMIN']}><FamilyEmergencyDashboardPage /></RoleGuard>} />
              <Route path="/hospital" element={<RoleGuard allowedRoles={['HOSPITAL', 'ADMIN', 'SUPER_ADMIN']}><HospitalDashboardPage /></RoleGuard>} />
              <Route path="/blood-bank" element={<RoleGuard allowedRoles={['BLOOD_BANK', 'ADMIN', 'SUPER_ADMIN']}><BloodBankDashboardPage /></RoleGuard>} />
              <Route path="/admin" element={<RoleGuard allowedRoles={['MODERATOR', 'ADMIN', 'SUPER_ADMIN']}><AdminDashboardPage /></RoleGuard>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Suspense>
          </main>
        </>
      )}

      <VoiceAssistantModal
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        onNavigateRoute={(path) => {
          navigate(path);
        }}
      />

      <NotificationDrawer
        open={notifOpen}
        items={notifications}
        onClose={() => setNotifOpen(false)}
        onMarkRead={(id) => void handleMarkRead(id)}
      />
    </div>
  );
};

export const App: React.FC = () => (
  <I18nProvider>
    <AccessibilityProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </AccessibilityProvider>
  </I18nProvider>
);

export default App;
