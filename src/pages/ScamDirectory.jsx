import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Database,
  Search,
  Flag,
  Loader2,
  ShieldCheck,
  Inbox,
  Filter,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { REPORT_CATEGORIES } from '../utils/seedData';
import { getVerifiedReports, upvoteReport } from '../services/reportService';
import ReportCard from '../components/ReportCard';

const FILTER_TABS = ['All', ...REPORT_CATEGORIES];

export default function ScamDirectory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, login } = useAuth();

  const urlQuery = searchParams.get('q') || '';
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const [upvotingId, setUpvotingId] = useState(null);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setSearchTerm(urlQuery);
    setLoading(true);
  }

  useEffect(() => {
    let active = true;
    getVerifiedReports({ category: selectedCategory, searchTerm: urlQuery })
      .then((data) => {
        if (active) setReports(data);
      })
      .catch((error) => {
        if (active) toast.error(error?.message || 'Failed to load verified scam reports.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, urlQuery]);

  const handleCategoryChange = (cat) => {
    setLoading(true);
    setSelectedCategory(cat);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    if (searchTerm.trim()) {
      setSearchParams({ q: searchTerm.trim() });
    } else {
      setSearchParams({});
    }
  };

  const handleClearSearch = () => {
    setLoading(true);
    setSearchTerm('');
    setSearchParams({});
  };

  const handleUpvote = async (reportId) => {
    if (!user) {
      toast('অপভোট করতে অনুগ্রহ করে সাইন-ইন করুন (Sign in to confirm this scam)');
      await login();
      return;
    }

    setUpvotingId(reportId);
    try {
      const updated = await upvoteReport(reportId, user.uid);
      setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
      toast.success('আপনার নিশ্চিতকরণ (Upvote) যোগ হয়েছে!');
    } catch (error) {
      toast.error(error?.message || 'Could not upvote report.');
    } finally {
      setUpvotingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin-Verified Community Database</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Database className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
            <span>কমিউনিটি স্ক্যাম রিপোর্ট বোর্ড</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            এখানে শুধুমাত্র অ্যাডমিন-ভেরিফায়েড স্ক্যাম রিপোর্টগুলো দেখানো হয়, যাতে কেউ ভুয়ো বদনাম না ছড়াতে পারে।
          </p>
        </div>

        <Link
          to="/report"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-sm transition-colors shrink-0 min-h-[44px]"
        >
          <Flag className="w-4 h-4" />
          <span>নতুন স্ক্যাম রিপোর্ট করুন</span>
        </Link>
      </div>

      {/* Search & Category Filters */}
      <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-lg p-4 sm:p-5 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="কোম্পানির নাম, ইমেইল বা লিংক দিয়ে খুঁজুন..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm min-h-[44px]"
          >
            Search
          </button>
          {searchTerm && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm min-h-[44px]"
            >
              Reset
            </button>
          )}
        </form>

        <div className="flex items-center gap-2 flex-wrap pt-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Category:
          </span>
          {FILTER_TABS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors min-h-[36px] ${
                selectedCategory === cat
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Trusted Legit Portals Whitelist */}
      <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>নিরাপদ ও ভেরিফায়েড পোর্টাল (Trusted Portals)</span>
            </h2>
            <p className="text-xs text-emerald-800/80 dark:text-slate-300 mt-0.5">
              ইন্টার্নশিপ বা চাকরির জন্য সবসময় সরকারি ও ভেরিফায়েড প্ল্যাটফর্ম ব্যবহার করুন:
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { name: 'AICTE Internship', url: 'https://internship.aicte-india.org/' },
              { name: 'NAPS India', url: 'https://www.apprenticeshipindia.gov.in/' },
              { name: 'Internshala', url: 'https://internshala.com/' },
            ].map((portal) => (
              <a
                key={portal.name}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
              >
                {portal.name} ↗
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Results Area */}
      {loading ? (
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-12 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
          <p className="text-sm font-medium">ভেরিফায়েড স্ক্যাম রিপোর্ট লোড হচ্ছে...</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-12 text-center space-y-3">
          <Inbox className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">কোনো ভেরিফায়েড রিপোর্ট পাওয়া যায়নি</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            এই ফিল্টার বা সার্চ অনুযায়ী এখনো কোনো রিপোর্ট নেই। নতুন কোনো স্ক্যামের সম্মুখীন হলে কমিউনিটিতে রিপোর্ট করুন।
          </p>
          <div className="pt-2">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
            >
              <Flag className="w-4 h-4" />
              <span>Report a Scam</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              currentUserId={user?.uid}
              onUpvote={handleUpvote}
              upvotingId={upvotingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
