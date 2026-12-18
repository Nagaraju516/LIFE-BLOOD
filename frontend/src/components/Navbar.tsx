import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Siren, HeartHandshake, Menu, X, LogOut, UserCircle2, Bell } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { useAuth } from '../context/AuthContext';

interface Props {
  unreadNotifications: number;
  onOpenNotifications: () => void;
}

export const Navbar: React.FC<Props> = ({ unreadNotifications, onOpenNotifications }) => {
  const { t } = useI18n();
  const { user, isAuthenticated, hasRole, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const links: Array<{ to: string; label: string; show: boolean }> = [
    { to: '/locator', label: t('nav.locator'), show: true },
    { to: '/requests', label: t('nav.requests'), show: true },
    { to: '/donor', label: t('nav.donor'), show: !isAuthenticated || hasRole('DONOR') },
    { to: '/night', label: t('nav.night'), show: !isAuthenticated || hasRole('DONOR') || hasRole('VOLUNTEER') },
    { to: '/family', label: t('nav.family'), show: isAuthenticated && (hasRole('SEEKER') || hasRole('DONOR')) },
    { to: '/hospital', label: t('nav.hospital'), show: isAuthenticated && hasRole('HOSPITAL') },
    { to: '/blood-bank', label: t('nav.bloodBank'), show: isAuthenticated && hasRole('BLOOD_BANK') },
    { to: '/community', label: t('nav.community'), show: true },
    { to: '/disaster', label: t('nav.disaster'), show: true },
    { to: '/awareness', label: t('nav.awareness'), show: true },
    { to: '/feedback', label: t('nav.feedback'), show: true },
    { to: '/impact', label: t('nav.impact'), show: true },
    {
      to: '/admin',
      label: t('nav.admin'),
      show: isAuthenticated && (hasRole('ADMIN') || hasRole('SUPER_ADMIN') || hasRole('MODERATOR')),
    },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5 text-blood-700 dark:text-blood-500">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blood-600 text-white">
            <HeartHandshake className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-lg font-black leading-none">{t('app.name')}</span>
            <span className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
              {t('app.tagline')}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main Navigation" className="hidden xl:flex flex-wrap items-center gap-1">
          {links
            .filter((l) => l.show)
            .map((l) => {
              const active = location.pathname === l.to;
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition ${
                    active
                      ? 'bg-blood-600 text-white'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/sos"
            className="lb-touch-target inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs sm:text-sm font-black text-white shadow hover:bg-red-700"
          >
            <Siren className="h-4 w-4" aria-hidden="true" />
            <span>{t('nav.sos')}</span>
          </Link>

          {isAuthenticated && (
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Notifications"
              className="lb-touch-target relative rounded-xl border border-slate-300 p-2 text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -end-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blood-600 px-1 text-[10px] font-black text-white">
                  {unreadNotifications}
                </span>
              )}
            </button>
          )}

          {isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/profile"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 dark:border-slate-700 dark:text-white"
              >
                <UserCircle2 className="h-4 w-4 text-blood-600" />
                <span>{user?.fullName.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-white"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('nav.logout')}</span>
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="hidden sm:inline-flex rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-extrabold text-white dark:bg-white dark:text-slate-900"
            >
              {t('nav.login')} / {t('nav.signup')}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label="Toggle Menu"
            className="xl:hidden lb-touch-target rounded-xl border border-slate-300 p-2 dark:border-slate-700"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="grid grid-cols-2 gap-2">
            {links
              .filter((l) => l.show)
              .map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMenuOpen(false)}
                  className="lb-touch-target flex items-center rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold dark:border-slate-700"
                >
                  {l.label}
                </Link>
              ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {isAuthenticated ? (
              <>
                <Link to="/profile" onClick={() => setMenuOpen(false)} className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold dark:bg-slate-800">
                  {t('nav.profile')}
                </Link>
                <button type="button" onClick={() => void logout()} className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <Link to="/auth" onClick={() => setMenuOpen(false)} className="rounded-xl bg-blood-600 px-4 py-2 text-sm font-bold text-white">
                {t('nav.login')} / {t('nav.signup')}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
