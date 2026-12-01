import { useEffect, useState } from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function TrustScoreGauge({ score = 0, riskLevel = 'HIGH', riskBadge, summary, language = 'en' }) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    let frameId;
    const duration = 650;
    const startTime = performance.now();
    const target = Math.max(0, Math.min(100, Number(score) || 0));

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [score]);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayScore / 100) * circumference;

  const theme =
    riskLevel === 'LOW'
      ? {
          stroke: '#10b981',
          track: '#d1fae5',
          panelBg: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-500/30',
          textColor: 'text-emerald-700 dark:text-emerald-400',
          Icon: ShieldCheck,
        }
      : riskLevel === 'MEDIUM'
      ? {
          stroke: '#f59e0b',
          track: '#fef3c7',
          panelBg: 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-500/30',
          textColor: 'text-amber-700 dark:text-amber-400',
          Icon: AlertTriangle,
        }
      : {
          stroke: '#f43f5e',
          track: '#ffe4e6',
          panelBg: 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-500/30',
          textColor: 'text-rose-700 dark:text-rose-400',
          Icon: ShieldAlert,
        };

  const StatusIcon = theme.Icon;
  const badgeText = riskBadge?.[language] || riskBadge?.en || `${riskLevel} RISK`;
  const summaryText = summary?.[language] || summary?.en || '';

  return (
    <div className={`rounded-2xl border p-5 sm:p-6 ${theme.panelBg} transition-colors`}>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Radial SVG Gauge */}
        <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140" aria-label={`Trust Score ${displayScore} out of 100`}>
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="transparent"
              stroke={theme.track}
              strokeWidth="12"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="transparent"
              stroke={theme.stroke}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 80ms linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className={`text-3xl font-extrabold tracking-tight ${theme.textColor}`}>
              {displayScore}
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Trust / 100
            </span>
          </div>
        </div>

        {/* Verdict Details */}
        <div className="flex-1 text-center sm:text-left space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs sm:text-sm font-bold border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/90">
            <StatusIcon className={`w-4 h-4 ${theme.textColor}`} />
            <span className={theme.textColor}>{badgeText}</span>
          </div>

          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {language === 'bn' ? 'স্ক্যাম রিস্ক বিশ্লেষণ ফলাফল' : 'Scam Risk Analysis Verdict'}
          </h3>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{summaryText}</p>
        </div>
      </div>
    </div>
  );
}
