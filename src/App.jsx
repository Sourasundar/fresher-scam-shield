import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import DisclaimerBanner from './components/DisclaimerBanner';
import HomeScanner from './pages/HomeScanner';
import ScamDirectory from './pages/ScamDirectory';
import SubmitReport from './pages/SubmitReport';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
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
        <div className="min-h-screen flex flex-col bg-[#0B1120] text-slate-100">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomeScanner />} />
              <Route path="/directory" element={<ScamDirectory />} />
              <Route path="/report" element={<SubmitReport />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <DisclaimerBanner variant="footer" />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
