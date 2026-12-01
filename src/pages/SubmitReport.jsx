import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Flag,
  Lock,
  LogIn,
  CheckCircle2,
  Loader2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { REPORT_CATEGORIES, COMMON_RED_FLAGS } from '../utils/seedData';
import { submitScamReport } from '../services/reportService';

export default function SubmitReport() {
  const location = useLocation();
  const prefill = location.state?.prefill || {};
  const { user, loading: authLoading, isLiveMode, login } = useAuth();

  const [formData, setFormData] = useState({
    companyName: prefill.companyName || '',
    category: REPORT_CATEGORIES[0],
    contactInfo: prefill.contactInfo || '',
    websiteUrl: prefill.websiteUrl || '',
    amountDemanded: prefill.amountDemanded ?? '',
    redFlags: Array.isArray(prefill.redFlags) ? prefill.redFlags : [],
    description: prefill.description || '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toggleRedFlag = (flagLabel) => {
    setFormData((prev) => {
      const exists = prev.redFlags.includes(flagLabel);
      return {
        ...prev,
        redFlags: exists
          ? prev.redFlags.filter((f) => f !== flagLabel)
          : [...prev.redFlags, flagLabel],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in first.');
      return;
    }
    if (formData.companyName.trim().length < 2) {
      toast.error('কোম্পানি বা প্রতিষ্ঠানের সঠিক নাম লিখুন।');
      return;
    }
    if (!formData.contactInfo.trim()) {
      toast.error('ব্যবহৃত ইমেইল, ফোন নম্বর বা টেলিগ্রাম হ্যান্ডেল দিন।');
      return;
    }
    if (formData.description.trim().length < 10) {
      toast.error('ঘটনার সংক্ষিপ্ত বিবরণ অন্তত ১০ অক্ষরের লিখুন।');
      return;
    }

    setSubmitting(true);
    try {
      await submitScamReport(formData, user);
      setSubmitted(true);
      toast.success('রিপোর্ট জমা হয়েছে! অ্যাডমিন যাচাই করার পর এটি পাবলিক বোর্ডে দেখা যাবে।');
    } catch (error) {
      toast.error(error?.message || 'রিপোর্ট সাবমিট করা যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setFormData({
      companyName: '',
      category: REPORT_CATEGORIES[0],
      contactInfo: '',
      websiteUrl: '',
      amountDemanded: '',
      redFlags: [],
      description: '',
    });
  };

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">
            রিপোর্ট জমা দিতে Google Sign-In প্রয়োজন
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            ভুয়ো বা স্প্যাম রিপোর্ট আটকাতে এবং কমিউনিটি ডেটাবেস নিরাপদ রাখতে সাইন-ইন বাধ্যতামূলক।
            আপনার রিপোর্ট অ্যাডমিন যাচাইয়ের পর পাবলিক বোর্ডে প্রকাশিত হবে।
          </p>
          <button
            type="button"
            onClick={() => login()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-sm min-h-[48px]"
          >
            <LogIn className="w-4 h-4" />
            <span>{isLiveMode ? 'Sign in with Google' : 'Demo Sign In to Submit Report'}</span>
          </button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-3xl bg-slate-900/90 border border-emerald-500/30 shadow-xl p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">রিপোর্ট জমা হয়েছে!</h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            রিপোর্ট জমা হয়েছে! অ্যাডমিন যাচাই করার পর এটি পাবলিক বোর্ডে দেখা যাবে।
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              to="/directory"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm min-h-[44px]"
            >
              <span>পাবলিক স্ক্যাম বোর্ড দেখুন</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold text-sm min-h-[44px]"
            >
              আরেকটি রিপোর্ট জমা দিন
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
          <Flag className="w-7 h-7 text-rose-600 dark:text-rose-400" />
          <span>নতুন স্ক্যাম রিপোর্ট করুন</span>
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          সঠিক তথ্য দিয়ে অন্যান্য স্টুডেন্টদের ভুয়ো ইন্টার্নশিপ ও চাকরির প্রতারণা থেকে বাঁচান।
        </p>
      </div>

      <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/30 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
        <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <span>
          সাবমিট করার পর আপনার রিপোর্টটি <strong>Pending</strong> অবস্থায় থাকবে। অ্যাডমিন যাচাই
          করে Approve করলে তবেই এটি পাবলিক বোর্ডে দেখা যাবে।
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xl p-5 sm:p-7 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              কোম্পানির নাম (Company Name) *
            </label>
            <input
              type="text"
              required
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              placeholder="e.g., ApexByte Solutions Pvt Ltd"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              স্ক্যাম ক্যাটাগরি (Category) *
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 outline-none"
            >
              {REPORT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              ব্যবহৃত ইমেইল / ফোন / টেলিগ্রাম *
            </label>
            <input
              type="text"
              required
              value={formData.contactInfo}
              onChange={(e) => setFormData({ ...formData, contactInfo: e.target.value })}
              placeholder="e.g., hr.fake@gmail.com / @telegram_id"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
              কত টাকা চেয়েছিল (₹)
            </label>
            <input
              type="number"
              min="0"
              value={formData.amountDemanded}
              onChange={(e) => setFormData({ ...formData, amountDemanded: e.target.value })}
              placeholder="e.g., 1499 (0 if none)"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            ওয়েবসাইট / ফর্ম লিংক (Optional)
          </label>
          <input
            type="text"
            value={formData.websiteUrl}
            onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
            placeholder="e.g., http://fake-company.blogspot.com or https://bit.ly/..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 outline-none"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            শনাক্ত হওয়া রেড ফ্ল্যাগস (Red Flags)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {COMMON_RED_FLAGS.map((flagLabel) => {
              const checked = formData.redFlags.includes(flagLabel);
              return (
                <label
                  key={flagLabel}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs sm:text-sm transition-colors ${
                    checked
                      ? 'bg-rose-50 border-rose-300 text-rose-900 dark:bg-rose-500/15 dark:border-rose-500/40 dark:text-rose-200 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-950/60 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRedFlag(flagLabel)}
                    className="w-4 h-4 accent-rose-500 rounded"
                  />
                  <span>{flagLabel}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
            ঘটনার সংক্ষিপ্ত বিবরণ (Description) *
          </label>
          <textarea
            rows={4}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="কীভাবে আপনার সাথে যোগাযোগ করেছিল এবং কেন এটি স্ক্যাম মনে হয়েছে তা সংক্ষেপে লিখুন..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm sm:text-base shadow-sm transition-colors min-h-[48px]"
        >
          {submitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>জমা হচ্ছে...</span>
            </>
          ) : (
            <>
              <Flag className="w-5 h-5" />
              <span>রিপোর্ট সাবমিট করুন</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
