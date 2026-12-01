import { AlertOctagon, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function RedFlagList({ flags = [], language = 'en' }) {
  if (!flags || flags.length === 0) {
    return (
      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 p-5">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white text-base">
              {language === 'bn'
                ? 'কোনো বড় রেড ফ্ল্যাগ পাওয়া যায়নি'
                : 'No Rule-Based Red Flags Found'}
            </h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
              {language === 'bn'
                ? 'এই মেসেজে টাকা চাওয়া, ফ্রি ইমেইল বা ভুয়ো তাড়াহুড়োর মতো সাধারণ স্ক্যাম প্যাটার্ন পাওয়া যায়নি। তবুও অফিশিয়াল ওয়েবসাইটে যাচাই করুন।'
                : 'This text did not trigger our rules for upfront fees, personal HR emails, or high-pressure tactics. Still verify through official company channels.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-base">
          <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400" />
          <span>
            {language === 'bn'
              ? `শনাক্ত হওয়া রেড ফ্ল্যাগ (${flags.length}টি)`
              : `Detected Red Flags (${flags.length})`}
          </span>
        </h4>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {flags.map((flag) => {
          const isCritical = flag.severity === 'critical';
          const isHigh = flag.severity === 'high';
          const borderStyle = isCritical
            ? 'border-rose-200 bg-rose-50/70 dark:border-rose-500/30 dark:bg-rose-950/25'
            : isHigh
            ? 'border-orange-200 bg-orange-50/70 dark:border-orange-500/30 dark:bg-orange-950/25'
            : 'border-amber-200 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-950/25';
          const badgeStyle = isCritical
            ? 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30'
            : isHigh
            ? 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/20 dark:text-orange-300 dark:border-orange-500/30'
            : 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30';
          const Icon = isCritical ? AlertOctagon : AlertTriangle;

          return (
            <div key={flag.id} className={`rounded-xl border p-4 ${borderStyle}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Icon
                    className={`w-5 h-5 shrink-0 ${
                      isCritical ? 'text-rose-600 dark:text-rose-400' : isHigh ? 'text-orange-600 dark:text-orange-400' : 'text-amber-600 dark:text-amber-400'
                    }`}
                  />
                  <h5 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    {flag.title?.[language] || flag.title?.en}
                  </h5>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeStyle}`}>
                  -{flag.penalty} pts
                </span>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
                {flag.explanation?.[language] || flag.explanation?.en}
              </p>

              {flag.matches && flag.matches.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-3">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {language === 'bn' ? 'শনাক্ত শব্দ:' : 'Matched:'}
                  </span>
                  {flag.matches.map((match, idx) => (
                    <span
                      key={`${flag.id}-${idx}`}
                      className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 font-mono text-xs border dark:border-rose-500/30"
                    >
                      {match}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {language === 'bn' ? 'সতর্কতা পরামর্শ: ' : 'Safety Tip: '}
                </span>
                {flag.tip?.[language] || flag.tip?.en}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
