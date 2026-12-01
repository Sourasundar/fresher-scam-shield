import { Scale } from 'lucide-react';

export default function DisclaimerBanner({ variant = 'card' }) {
  const isFooter = variant === 'footer';

  return (
    <div
      className={
        isFooter
          ? 'shrink-0 z-30 bg-white/95 dark:bg-[#080C16]/95 backdrop-blur-md text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 transition-colors'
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
            <strong className="text-slate-900 dark:text-slate-100">ডিসক্লেমার:</strong>{' '}
            Fresher Scam Shield কমিউনিটি রিপোর্ট এবং স্বয়ংক্রিয় প্যাটার্ন বিশ্লেষণের ওপর ভিত্তি করে
            প্রাথমিক সতর্কতা দেয়। এটি কোনো আইনি রায় বা সরকারি যাচাইকরণ নয়। কোনো টাকা পরিশোধ করার আগে
            নিজ দায়িত্বে কোম্পানি যাচাই করুন।
          </p>
        </div>

        {isFooter && (
          <div className="hidden sm:flex pt-1.5 border-t border-slate-200 dark:border-slate-800/80 items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>Fresher Scam Shield — Built for Indian College Students &amp; Freshers</span>
            <span>National Cyber Crime Helpline: 1930 | cybercrime.gov.in</span>
          </div>
        )}
      </div>
    </div>
  );
}
