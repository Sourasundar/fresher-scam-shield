import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  ImagePlus,
  Database,
  LogIn,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Building2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';

export default function LandingPage() {
  const { user, isLiveMode, login } = useAuth();
  const { language } = usePreferences();

  const features = [
    {
      icon: Search,
      title: language === 'bn' ? 'তাৎক্ষণিক স্ক্যাম স্ক্যানার' : 'Instant Scam Scanner',
      desc:
        language === 'bn'
          ? 'WhatsApp মেসেজ, অফার লেটার ও লিংক পেস্ট করে ০–১০০ ট্রাস্ট স্কোর এবং রেড ফ্ল্যাগ দেখুন।'
          : 'Paste WhatsApp messages, offer letters, or URLs to get an instant 0–100 Trust Score and red flags.',
    },
    {
      icon: ImagePlus,
      title: language === 'bn' ? 'স্ক্রিনশট (OCR) স্ক্যান' : 'Screenshot OCR Scanner',
      desc:
        language === 'bn'
          ? 'ভুয়ো অফার লেটারের ছবি বা স্ক্রিনশট আপলোড করলেই অটোমেটিক টেক্সট বের করে স্ক্যান করবে।'
          : 'Upload any job offer screenshot and extract text automatically in your browser to detect scams.',
    },
    {
      icon: Database,
      title: language === 'bn' ? 'ভেরিফায়েড কমিউনিটি বোর্ড' : 'Verified Scam Board',
      desc:
        language === 'bn'
          ? 'অ্যাডমিন-ভেরিফায়েড স্ক্যাম রিপোর্ট খুঁজুন, Upvote দিন এবং সরকারি MCA পোর্টালে কোম্পানি যাচাই করুন।'
          : 'Search admin-verified scam reports, upvote warnings, and verify companies on the official MCA portal.',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-12">
      {/* Hero Section */}
      <section className="rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl dark:shadow-black/40 p-6 sm:p-10 md:p-12 text-center space-y-6 transition-all duration-300 hover:border-indigo-500/40">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
          <ShieldCheck className="w-4 h-4" />
          <span>100% Free Student &amp; Fresher Protection • India</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white max-w-4xl mx-auto">
          <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 dark:from-blue-400 dark:via-cyan-300 dark:to-emerald-300 bg-clip-text text-transparent">
            {language === 'bn' ? 'ভুয়ো ইন্টার্নশিপ ও জব স্ক্যাম' : 'Stop Fake Internships & Job Scams'}
          </span>{' '}
          {language === 'bn' ? 'থেকে নিজেকে সুরক্ষিত রাখুন' : 'Before You Pay a Single Rupee'}
        </h1>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          {language === 'bn'
            ? 'Fresher Scam Shield হলো কলেজ স্টুডেন্ট ও ফ্রেশারদের জন্য তৈরি একটি স্মার্ট ওয়েব প্ল্যাটফর্ম। সার্টিফিকেট ফি, টেলিগ্রাম টাস্ক স্ক্যাম বা ভুয়ো অফার লেটার মুহূর্তেই যাচাই করুন এবং কমিউনিটিকে সতর্ক করুন।'
            : 'Fresher Scam Shield helps Indian college students and freshers verify suspicious internships, Telegram WFH tasks, and offer letters using our Rule Engine, Gemini AI, and verified community reports.'}
        </p>

        {/* Google Login + Try Scanner CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {!user ? (
            <button
              type="button"
              onClick={() => login()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-indigo-600/25 transition-all active:scale-[0.99] min-h-[48px]"
            >
              <LogIn className="w-5 h-5" />
              <span>
                {isLiveMode
                  ? language === 'bn'
                    ? 'Google দিয়ে লগইন করুন'
                    : 'Sign in with Google'
                  : language === 'bn'
                  ? 'Demo Google লগইন করুন'
                  : 'Demo Google Sign-In'}
              </span>
            </button>
          ) : (
            <Link
              to="/scanner"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-indigo-600/25 transition-all min-h-[48px]"
            >
              <Sparkles className="w-5 h-5" />
              <span>{language === 'bn' ? 'স্ক্যানার ওপেন করুন' : 'Open Scam Scanner'}</span>
            </Link>
          )}

          <Link
            to="/scanner"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm sm:text-base transition-colors min-h-[48px]"
          >
            <span>{language === 'bn' ? 'লগইন ছাড়াই স্ক্যান করুন' : 'Try Scanner Without Login'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Zero-Budget Free Tier</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>English &amp; বাংলা Support</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-emerald-500" />
            <span>Official MCA Verification Guide</span>
          </span>
        </div>
      </section>

      {/* 3 Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((item, idx) => {
          const Icon = item.icon;
          const staggerCls =
            idx === 0 ? 'animate-stagger-1' : idx === 1 ? 'animate-stagger-2' : 'animate-stagger-3';
          return (
            <div
              key={item.title}
              className={`${staggerCls} rounded-2xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-2xl hover:shadow-indigo-500/15 hover:border-indigo-500/50 p-6 space-y-3`}
            >
              <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
                <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
