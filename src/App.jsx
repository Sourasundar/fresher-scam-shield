import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PreferencesProvider } from './context/PreferencesContext';
import Navbar from './components/Navbar';
import DisclaimerBanner from './components/DisclaimerBanner';
import LandingPage from './pages/LandingPage';
import HomeScanner from './pages/HomeScanner';
import ScamDirectory from './pages/ScamDirectory';
import SubmitReport from './pages/SubmitReport';
import MyReports from './pages/MyReports';
import ScamQuiz from './pages/ScamQuiz';
import AdminDashboard from './pages/AdminDashboard';

function AppShell() {
  const location = useLocation();
  const { user } = useAuth();
  const mainRef = useRef(null);
  const [showFooter, setShowFooter] = useState(false);

  const checkScrollPosition = () => {
    const el = mainRef.current;
    if (!el) return;
    const isShortPage = el.scrollHeight <= el.clientHeight + 40;
    const isNearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 100;
    setShowFooter(isShortPage || isNearBottom);
  };

  useEffect(() => {
    const timer = setTimeout(checkScrollPosition, 120);
    window.addEventListener('resize', checkScrollPosition);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, [location.pathname]);

  return (
    <div className="relative h-dvh flex flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 transition-colors duration-300">
      {/* Ambient Spatial Depth Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-indigo-500/10 dark:bg-indigo-600/15 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-emerald-500/10 dark:bg-emerald-500/10 blur-3xl" />
      </div>
      <Navbar />
      <main
        ref={mainRef}
        onScroll={checkScrollPosition}
        className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain no-scrollbar pb-20"
      >
        <div key={location.pathname} className="animate-page-slide">
          <Routes location={location}>
            <Route path="/" element={user ? <HomeScanner /> : <LandingPage />} />
            <Route path="/scanner" element={<HomeScanner />} />
            <Route path="/directory" element={<ScamDirectory />} />
            <Route path="/report" element={<SubmitReport />} />
            <Route path="/my-reports" element={<MyReports />} />
            <Route path="/quiz" element={<ScamQuiz />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
      <DisclaimerBanner variant="footer" isVisible={showFooter} />
    </div>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3500,
              style: {
                borderRadius: '12px',
                background: '#0f172a',
                color: '#f8fafc',
                fontSize: '14px',
              },
            }}
          />
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </PreferencesProvider>
  );
}
