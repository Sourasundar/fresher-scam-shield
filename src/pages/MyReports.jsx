import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FileCheck2,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Lock,
  LogIn,
  Flag,
  Inbox,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { getUserReports } from '../services/reportService';

export default function MyReports() {
  const { user, loading: authLoading, isLiveMode, login } = useAuth();
  const { language } = usePreferences();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!user?.uid) {
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    getUserReports(user.uid)
      .then((data) => {
        if (active) setReports(data);
      })
      .catch((error) => {
        if (active) toast.error(error?.message || 'Could not load your reports.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.uid]);

  if (authLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-indigo-500 dark:text-indigo-400" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {language === 'bn' ? 'আপনার রিপোর্ট দেখতে সাইন-ইন করুন' : 'Sign In to View Your Reports'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {language === 'bn'
              ? 'আপনি যে স্ক্যাম রিপোর্টগুলো জমা দিয়েছেন, সেগুলোর বর্তমান অবস্থা (Pending / Verified / Rejected) এখানে দেখতে পাবেন।'
              : 'Track the moderation status (Pending, Verified, or Rejected) of the scam reports you submitted.'}
          </p>
          <button
            type="button"
            onClick={() => login()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm min-h-[46px]"
          >
            <LogIn className="w-4 h-4" />
            <span>{isLiveMode ? 'Sign in with Google' : 'Demo Sign In'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <FileCheck2 className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            <span>{language === 'bn' ? 'আমার জমা দেওয়া রিপোর্টসমূহ' : 'My Submitted Reports'}</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {language === 'bn'
              ? 'আপনার রিপোর্টগুলো অ্যাডমিন যাচাইয়ের পর পাবলিক বোর্ডে প্রকাশিত হয়।'
              : 'Track the approval status of every scam report you submitted.'}
          </p>
        </div>

        <Link
          to="/report"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm min-h-[44px] shrink-0"
        >
          <Flag className="w-4 h-4" />
          <span>{language === 'bn' ? 'নতুন রিপোর্ট' : 'New Report'}</span>
        </Link>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-12 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <Inbox className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {language === 'bn' ? 'এখনো কোনো রিপোর্ট জমা দেননি' : 'No Reports Submitted Yet'}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {language === 'bn'
              ? 'কোনো ভুয়ো অফার বা স্ক্যাম পেলে রিপোর্ট করে অন্য স্টুডেন্টদের সাহায্য করুন।'
              : 'Help fellow students by reporting fake internships or job scams.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const statusConfig =
              report.status === 'verified'
                ? {
                    label: 'Verified',
                    Icon: CheckCircle2,
                    cls: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30',
                  }
                : report.status === 'rejected'
                ? {
                    label: 'Rejected',
                    Icon: XCircle,
                    cls: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30',
                  }
                : {
                    label: 'Pending Review',
                    Icon: Clock,
                    cls: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30',
                  };
            const StatusIcon = statusConfig.Icon;

            return (
              <div
                key={report.id}
                className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-indigo-500/15 hover:border-indigo-500/50 p-5 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {report.companyName}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {report.category}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusConfig.cls}`}
                  >
                    <StatusIcon className="w-3.5 h-3.5" />
                    <span>{statusConfig.label}</span>
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {report.description}
                </p>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Submitted on{' '}
                  {report.createdAt
                    ? new Date(report.createdAt).toLocaleDateString('en-IN')
                    : 'Recent'}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
