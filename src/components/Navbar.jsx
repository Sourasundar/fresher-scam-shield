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
  Menu,
  X,
  Info,
  UserCheck,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home Scanner', icon: Search },
    { to: '/directory', label: 'Scam Board', icon: Database },
    { to: '/report', label: 'Report Scam', icon: Flag },
    { to: '/admin', label: 'Admin', icon: Lock },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all min-h-[42px] ${
      isActive
        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#0B1120]/90 backdrop-blur-md text-white border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 group shrink-0"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-indigo-500 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div className="leading-tight min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm sm:text-lg tracking-tight text-white truncate">
                    Fresher Scam Shield
                  </span>
                  <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    IN
                  </span>
                </div>
                <p className="text-[11px] text-indigo-300 hidden sm:block">
                  Student &amp; Fresher Safety Radar
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1.5">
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

            {/* Desktop Auth + Mobile Toggle */}
            <div className="flex items-center gap-2">
              {user ? (
                <div className="hidden md:flex items-center gap-2.5">
                  <div className="flex items-center gap-2 bg-indigo-900/70 border border-indigo-800 rounded-full pl-2.5 pr-3 py-1">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                    )}
                    <span className="text-xs font-medium text-indigo-100 max-w-[130px] truncate">
                      {user.displayName}
                    </span>
                    {isAdmin && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                        Admin
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-900 hover:bg-rose-600/90 text-indigo-100 hover:text-white border border-indigo-800 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => login()}
                  className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-colors shadow-sm"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isLiveMode ? 'Google Login' : 'Demo Login'}</span>
                </button>
              )}

              {/* Mobile Menu Button */}
              <button
                type="button"
                aria-label="Toggle Menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="md:hidden inline-flex items-center justify-center p-2.5 rounded-lg bg-indigo-900/80 text-indigo-100 hover:bg-indigo-800 min-h-[44px] min-w-[44px]"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="md:hidden pb-4 pt-2 border-t border-indigo-900 space-y-1.5">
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

              <div className="pt-2 mt-2 border-t border-indigo-900/80">
                {user ? (
                  <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                    <div className="text-xs text-indigo-200 truncate">
                      <span className="font-semibold text-white">{user.displayName}</span>
                      {isAdmin && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[10px] font-bold">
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
        </div>
      </header>

      {/* Demo Mode Banner when .env Firebase keys are not provided */}
      {!isLiveMode && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-start sm:items-center gap-2">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                <strong>Demo Mode Active:</strong> Running cleanly on built-in JS Rule Engine &amp;
                local seed data (no Firebase <code>.env</code> keys required).
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {!user && (
                <button
                  type="button"
                  onClick={() => setDemoModalOpen(true)}
                  className="px-2.5 py-1 rounded-md bg-amber-200/80 hover:bg-amber-300 text-amber-950 font-semibold text-xs transition-colors"
                >
                  Quick Demo Sign-In
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Demo Mode Sign-In Chooser Modal */}
      {!isLiveMode && demoModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-900">Demo Mode Sign-In</h3>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              Firebase credentials are not configured in <code>.env</code>. Choose a simulated
              Google account to test reporting, upvoting, or admin moderation:
            </p>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => login('student')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all text-left"
              >
                <div>
                  <div className="font-semibold text-slate-900">Demo Student Account</div>
                  <div className="text-xs text-slate-500">
                    Can submit reports &amp; upvote verified scams (Access Denied on /admin)
                  </div>
                </div>
                <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">
                  Student
                </span>
              </button>

              <button
                type="button"
                onClick={() => login('admin')}
                className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-left"
              >
                <div>
                  <div className="font-semibold text-slate-900">Demo Admin Account</div>
                  <div className="text-xs text-slate-500">
                    Email: <code>{adminEmail}</code> — Full access to /admin moderation
                  </div>
                </div>
                <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">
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
