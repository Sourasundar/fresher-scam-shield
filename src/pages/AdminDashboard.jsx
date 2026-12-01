import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Clock,
  Activity,
  Database,
  Loader2,
  Lock,
  Sparkles,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getAdminReports,
  moderateReport,
  seedDemoReports,
} from '../services/reportService';
import { getScanStats } from '../services/scanService';

export default function AdminDashboard() {
  const { user, loading: authLoading, isAdmin, isLiveMode, adminEmail, login } = useAuth();

  const [reports, setReports] = useState([]);
  const [scanStats, setScanStats] = useState({ totalScans: 0, highRiskScans: 0, recentScans: [] });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [busyId, setBusyId] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const fetchDashboardData = async () => {
    const [allReports, stats] = await Promise.all([getAdminReports(), getScanStats()]);
    return { allReports, stats };
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const { allReports, stats } = await fetchDashboardData();
      setReports(allReports);
      setScanStats(stats);
    } catch (error) {
      toast.error(error?.message || 'Could not load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    if (!isAdmin) return undefined;

    fetchDashboardData()
      .then(({ allReports, stats }) => {
        if (!active) return;
        setReports(allReports);
        setScanStats(stats);
      })
      .catch((error) => {
        if (active) toast.error(error?.message || 'Could not load admin dashboard data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAdmin]);

  const handleModerate = async (reportId, nextStatus) => {
    setBusyId(reportId);
    try {
      await moderateReport(reportId, nextStatus);
      setReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: nextStatus } : r))
      );
      toast.success(
        nextStatus === 'verified'
          ? 'রিপোর্ট Approved (Verified) হয়েছে!'
          : 'রিপোর্ট Rejected করা হয়েছে।'
      );
    } catch (error) {
      toast.error(error?.message || 'Moderation action failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedDemoData = async () => {
    setSeeding(true);
    try {
      const { addedCount } = await seedDemoReports(user);
      if (addedCount > 0) {
        toast.success(`${addedCount}টি স্যাম্পল ডেমো রিপোর্ট সফলভাবে লোড হয়েছে!`);
      } else {
        toast('সব স্যাম্পল ডেমো রিপোর্ট ইতিমধ্যেই লোড করা আছে।');
      }
      await loadDashboardData();
    } catch (error) {
      toast.error(error?.message || 'Failed to seed sample demo reports.');
    } finally {
      setSeeding(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  // Protected Route Guard
  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-3xl bg-slate-900/90 border border-rose-500/30 shadow-xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-rose-400" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Access Denied</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            এই অ্যাডমিন ড্যাশবোর্ডটি শুধুমাত্র অনুমোদিত মডারেটরের জন্য সংরক্ষিত।
            {user ? (
              <>
                {' '}
                বর্তমান লগইন করা ইমেইল: <code className="text-rose-300">{user.email}</code>
              </>
            ) : (
              ' অনুগ্রহ করে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।'
            )}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            {!user && (
              <button
                type="button"
                onClick={() => login(isLiveMode ? undefined : 'admin')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm min-h-[44px]"
              >
                <LogIn className="w-4 h-4" />
                <span>{isLiveMode ? 'Google Sign-In' : `Sign in as Demo Admin (${adminEmail})`}</span>
              </button>
            )}
            {user && !isLiveMode && (
              <button
                type="button"
                onClick={() => login('admin')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm min-h-[44px]"
              >
                <span>Switch to Demo Admin</span>
              </button>
            )}
            <Link
              to="/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold text-sm min-h-[44px]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = reports.filter((r) => r.status === 'pending').length;
  const verifiedCount = reports.filter((r) => r.status === 'verified').length;
  const rejectedCount = reports.filter((r) => r.status === 'rejected').length;

  const filteredReports =
    statusFilter === 'all' ? reports : reports.filter((r) => r.status === statusFilter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      {/* Header + 1-Click Seed Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Protected Moderation Panel</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            অ্যাডমিন মডারেশন ড্যাশবোর্ড
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Pending রিপোর্ট যাচাই করে Approve অথবা Reject করুন।
          </p>
        </div>

        <button
          type="button"
          disabled={seeding}
          onClick={handleSeedDemoData}
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm shadow-sm transition-colors min-h-[44px] shrink-0"
        >
          {seeding ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>৫টি স্যাম্পল ডেমো রিপোর্ট লোড করুন</span>
        </button>
      </div>

      {/* Live Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>মোট স্ক্যান (Total Scans)</span>
            <Activity className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            {scanStats.totalScans}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            High Risk: {scanStats.highRiskScans}
          </div>
        </div>

        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 p-4 sm:p-5 shadow-lg">
          <div className="flex items-center justify-between text-amber-800 dark:text-amber-300 text-xs font-semibold">
            <span>পেন্ডিং রিপোর্ট (Pending)</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-900 dark:text-amber-300 mt-2">
            {pendingCount}
          </div>
          <div className="text-xs text-amber-700 dark:text-amber-400/80 mt-1">Awaiting review</div>
        </div>

        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 p-4 sm:p-5 shadow-lg">
          <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
            <span>ভেরিফায়েড রিপোর্ট (Verified)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-900 dark:text-emerald-300 mt-2">
            {verifiedCount}
          </div>
          <div className="text-xs text-emerald-700 dark:text-emerald-400/80 mt-1">Live on Scam Board</div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-lg">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold">
            <span>বাতিল রিপোর্ট (Rejected)</span>
            <Database className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            {rejectedCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Filtered out</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'pending', label: `Pending (${pendingCount})` },
          { key: 'verified', label: `Verified (${verifiedCount})` },
          { key: 'rejected', label: `Rejected (${rejectedCount})` },
          { key: 'all', label: `All (${reports.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors min-h-[40px] ${
              statusFilter === tab.key
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Moderation Queue */}
      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-12 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 dark:text-indigo-400" />
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          এই ক্যাটাগরিতে কোনো রিপোর্ট নেই।
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:scale-[1.005] hover:shadow-2xl hover:shadow-indigo-500/15 hover:border-indigo-500/50 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {report.companyName}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    {report.category}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                      report.status === 'verified'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : report.status === 'rejected'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {report.status}
                  </span>
                  {Number(report.amountDemanded) > 0 && (
                    <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-xs font-bold">
                      ₹{report.amountDemanded}
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{report.description}</p>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 [overflow-wrap:anywhere]">
                  <span>
                    <strong className="text-slate-200">Contact:</strong> {report.contactInfo}
                  </span>
                  {report.websiteUrl && (
                    <span>
                      <strong className="text-slate-200">URL:</strong> {report.websiteUrl}
                    </span>
                  )}
                  <span>
                    <strong className="text-slate-200">Reporter:</strong> {report.reporterName} (
                    {report.reporterEmail || 'N/A'})
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 w-full lg:w-auto">
                {report.status !== 'verified' && (
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleModerate(report.id, 'verified')}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm min-h-[44px]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve</span>
                  </button>
                )}

                {report.status !== 'rejected' && (
                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleModerate(report.id, 'rejected')}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm min-h-[44px]"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
