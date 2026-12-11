import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  Database,
  Flag,
  Lock,
  LogIn,
  LogOut,
  MoreVertical,
  X,
  Info,
  UserCheck,
  ShieldAlert,
  Sun,
  Moon,
  FileCheck2,
  BrainCircuit,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

export default function Navbar() {
  const {
    user,
    isAdmin,
    isLiveMode,
    login,
    logout,
    demoModalOpen,
    setDemoModalOpen,
    adminEmail,
  } = useAuth();
  const { language, setLanguage, theme, toggleTheme } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: user ? '/' : '/scanner', label: 'Home Scanner', icon: Search },
    { to: '/directory', label: 'Scam Board', icon: Database },
    { to: '/report', label: 'Report Scam', icon: Flag },
    { to: '/quiz', label: 'Scam Quiz', icon: BrainCircuit },
    ...(user ? [{ to: '/my-reports', label: 'My Reports', icon: FileCheck2 }] : []),
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', icon: Lock }] : []),
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all min-h-[40px] ${
      isActive
        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
        : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
    }`;

  return (
    <>
      <header className="relative shrink-0 z-40 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800/80 transition-colors">
        <div className="max-w-6xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-2">
            {/* Brand */}
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 group shrink-0 min-w-0"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-indigo-500 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div className="leading-tight min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm sm:text-base tracking-tight truncate">
                    Fresher Scam Shield
                  </span>
                  <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                    IN
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                  Student &amp; Fresher Safety Radar
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === '/'}>
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {/* Right Corner Controls: Language + Theme + Auth + Mobile 3-dot Menu */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Language Toggle in Top Corner */}
              <div className="inline-flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    language === 'en'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('bn')}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    language === 'bn'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  বাংলা
                </button>
              </div>

              {/* Dark / Light Mode Toggle */}
              <button
                type="button"
                aria-label="Toggle Dark or Light Mode"
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-amber-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Desktop Auth */}
              {user ? (
                <div className="hidden lg:flex items-center gap-2">
                  <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full pl-2 pr-3 py-1">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <UserCheck className="w-4 h-4 text-emerald-500" />
                    )}
                    <span className="text-xs font-medium max-w-[110px] truncate">
                      {user.displayName}
                    </span>
                    {isAdmin && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-400/30">
                        Admin
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-200 hover:bg-rose-600 text-slate-800 hover:text-white dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-rose-600 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => login()}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-sm"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{isLiveMode ? 'Google Login' : 'Demo Login'}</span>
                </button>
              )}

              {/* Mobile 3-dot Menu Button */}
              <button
                type="button"
                aria-label="Toggle Menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 min-h-[40px] min-w-[40px]"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <MoreVertical className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Fixed Overlay Mobile Dropdown (never scrolls with page) */}
        {mobileOpen && (
          <div className="lg:hidden absolute top-16 inset-x-0 z-50 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-2xl px-4 py-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={linkClass}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800">
              {user ? (
                <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                  <div className="text-xs truncate">
                    <span className="font-semibold">{user.displayName}</span>
                    {isAdmin && (
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-rose-600 text-white min-h-[40px]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    login();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-emerald-500 text-slate-950 min-h-[44px]"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isLiveMode ? 'Sign in with Google' : 'Demo Sign In'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Demo Mode Banner when .env Firebase keys are not provided */}
      {!isLiveMode && (
        <div className="shrink-0 bg-amber-500/10 border-b border-amber-500/30 text-amber-800 dark:text-amber-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 truncate">
              <Info className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="truncate">
                <strong>Demo Mode:</strong> Running on local seed data (no <code>.env</code> required).
              </span>
            </div>
            {!user && (
              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/30 font-semibold text-xs shrink-0"
              >
                Demo Sign-In
              </button>
            )}
          </div>
        </div>
      )}

      {/* Demo Mode Sign-In Chooser Modal */}
      {!isLiveMode && demoModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-indigo-500" />
                <h3 className="text-lg font-bold">Demo Mode Sign-In</h3>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
              Choose a simulated Google account to test reporting, upvoting, or admin moderation:
            </p>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => login('student')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition-all text-left"
              >
                <div>
                  <div className="font-semibold">Demo Student Account</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Submit reports &amp; upvote verified scams
                  </div>
                </div>
                <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                  Student
                </span>
              </button>

              <button
                type="button"
                onClick={() => login('admin')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition-all text-left"
              >
                <div>
                  <div className="font-semibold">Demo Admin Account</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Email: <code>{adminEmail}</code>
                  </div>
                </div>
                <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                  Admin
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
