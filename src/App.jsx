import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { PreferencesProvider } from './context/PreferencesContext';
import Navbar from './components/Navbar';
import DisclaimerBanner from './components/DisclaimerBanner';
import HomeScanner from './pages/HomeScanner';
import ScamDirectory from './pages/ScamDirectory';
import SubmitReport from './pages/SubmitReport';
import AdminDashboard from './pages/AdminDashboard';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-page-slide">
      <Routes location={location}>
        <Route path="/" element={<HomeScanner />} />
        <Route path="/directory" element={<ScamDirectory />} />
        <Route path="/report" element={<SubmitReport />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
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
          <div className="h-dvh flex flex-col overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100 transition-colors duration-300">
            <Navbar />
            <main className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain no-scrollbar">
              <AnimatedRoutes />
            </main>
            <DisclaimerBanner variant="footer" />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </PreferencesProvider>
  );
}
