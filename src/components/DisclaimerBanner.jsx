import { Scale } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

export default function DisclaimerBanner({ variant = 'card', isVisible = true }) {
  const { language } = usePreferences();
  const isFooter = variant === 'footer';

  const text =
    language === 'bn'
      ? 'Fresher Scam Shield কমিউনিটি রিপোর্ট এবং স্বয়ংক্রিয় প্যাটার্ন বিশ্লেষণের ওপর ভিত্তি করে প্রাথমিক সতর্কতা দেয়। এটি কোনো আইনি রায় বা সরকারি যাচাইকরণ নয়। কোনো টাকা পরিশোধ করার আগে নিজ দায়িত্বে কোম্পানি যাচাই করুন।'
      : 'Fresher Scam Shield provides preliminary warnings based on community reports and automated pattern analysis. This is not a legal verdict or government verification. Always verify a company independently before making any payment.';

  const label = language === 'bn' ? 'ডিসক্লেমার:' : 'Disclaimer:';

  return (
    <div
      className={
        isFooter
          ? `fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#080C16]/95 backdrop-blur-md text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 transition-all duration-300 ${
              isVisible
                ? 'translate-y-0 opacity-100'
                : 'translate-y-full opacity-0 pointer-events-none'
            }`
          : 'rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 p-4'
      }
    >
      <div
        className={
          isFooter ? 'max-w-6xl mx-auto px-4 sm:px-6 py-2.5 sm:py-3 space-y-1.5' : 'flex items-start gap-3'
        }
      >
        <div className="flex items-start gap-2.5">
          <Scale
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              isFooter ? 'text-amber-500 dark:text-amber-400' : 'text-indigo-500 dark:text-indigo-400'
            }`}
          />
          <p className="text-[11px] sm:text-xs leading-relaxed">
            <strong className="text-slate-900 dark:text-slate-100">{label}</strong> {text}
          </p>
        </div>

        {isFooter && (
          <div className="hidden sm:flex pt-1.5 border-t border-slate-200 dark:border-slate-800/80 items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              {language === 'bn'
                ? 'Fresher Scam Shield v2.0 — ভারতীয় কলেজ স্টুডেন্ট ও ফ্রেশারদের জন্য নির্মিত'
                : 'Fresher Scam Shield v2.0 — Built for Indian College Students & Freshers'}
            </span>
            <span>
              {language === 'bn'
                ? 'জাতীয় সাইবার ক্রাইম হেল্পলাইন: ১৯৩০ | cybercrime.gov.in'
                : 'National Cyber Crime Helpline: 1930 | cybercrime.gov.in'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
