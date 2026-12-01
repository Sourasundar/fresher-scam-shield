import { Scale } from 'lucide-react';

export default function DisclaimerBanner({ variant = 'card' }) {
  const isFooter = variant === 'footer';

  return (
    <div
      className={
        isFooter
          ? 'bg-slate-900 text-slate-300 border-t border-slate-800'
          : 'rounded-xl border border-slate-200 bg-slate-100/90 text-slate-700 p-4'
      }
    >
      <div
        className={
          isFooter ? 'max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-3' : 'flex items-start gap-3'
        }
      >
        <div className={isFooter ? 'flex items-start gap-3' : 'flex items-start gap-3'}>
          <Scale
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              isFooter ? 'text-amber-400' : 'text-indigo-600'
            }`}
          />
          <p className="text-xs sm:text-sm leading-relaxed">
            <strong className={isFooter ? 'text-white' : 'text-slate-900'}>
              ডিসক্লেমার:
            </strong>{' '}
            Fresher Scam Shield কমিউনিটি রিপোর্ট এবং স্বয়ংক্রিয় প্যাটার্ন বিশ্লেষণের ওপর ভিত্তি করে
            প্রাথমিক সতর্কতা দেয়। এটি কোনো আইনি রায় বা সরকারি যাচাইকরণ নয়। কোনো টাকা পরিশোধ করার আগে
            নিজ দায়িত্বে কোম্পানি যাচাই করুন।
          </p>
        </div>

        {isFooter && (
          <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-400">
            <span>Fresher Scam Shield — Built for Indian College Students &amp; Freshers</span>
            <span>National Cyber Crime Helpline: 1930 | cybercrime.gov.in</span>
          </div>
        )}
      </div>
    </div>
  );
}
