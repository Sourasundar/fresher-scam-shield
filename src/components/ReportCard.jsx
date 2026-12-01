import {
  ShieldAlert,
  ThumbsUp,
  IndianRupee,
  Mail,
  Globe,
  Calendar,
  CheckCircle2,
} from 'lucide-react';

const CATEGORY_COLORS = {
  'Fake Internship': 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  'WFH / Task Scam': 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  'Training Fee Trap': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'Fake Job Offer': 'bg-orange-500/15 text-orange-300 border-orange-500/30',
};

export default function ReportCard({ report, currentUserId, onUpvote, upvotingId }) {
  const hasUpvoted = Boolean(currentUserId && report.upvotedBy?.includes(currentUserId));
  const isUpvoting = upvotingId === report.id;
  const formattedDate = report.createdAt
    ? new Date(report.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Recent';

  const categoryClass =
    CATEGORY_COLORS[report.category] || 'bg-slate-800 text-slate-300 border-slate-700';

  return (
    <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-2xl hover:shadow-indigo-500/15 hover:border-indigo-500/50 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {report.companyName}
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 border dark:border-emerald-500/30">
                <CheckCircle2 className="w-3 h-3" />
                Verified Report
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Reported on {formattedDate}</span>
            </div>
          </div>

          <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${categoryClass}`}>
            {report.category}
          </span>
        </div>

        {/* Amount Demanded Banner */}
        {Number(report.amountDemanded) > 0 && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs sm:text-sm font-bold">
            <IndianRupee className="w-3.5 h-3.5" />
            <span>Demanded ₹{Number(report.amountDemanded).toLocaleString('en-IN')}</span>
          </div>
        )}

        {/* Description */}
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{report.description}</p>

        {/* Contact & URL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
          <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300 break-all">
            <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-900 dark:text-slate-100">Contact:</strong> {report.contactInfo || 'N/A'}
            </span>
          </div>
          {report.websiteUrl && (
            <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300 break-all">
              <Globe className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900 dark:text-slate-100">Link:</strong> {report.websiteUrl}
              </span>
            </div>
          )}
        </div>

        {/* Red Flags */}
        {report.redFlags && report.redFlags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {report.redFlags.map((flag, idx) => (
              <span
                key={`${report.id}-flag-${idx}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30"
              >
                <ShieldAlert className="w-3 h-3 text-amber-400" />
                {flag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Upvote Row */}
      <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-400">
          Reported by <strong className="text-slate-200">{report.reporterName || 'Student'}</strong>
        </span>

        <button
          type="button"
          disabled={hasUpvoted || isUpvoting}
          onClick={() => onUpvote(report.id)}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[44px] ${
            hasUpvoted
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 cursor-default'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm active:scale-[0.98]'
          }`}
        >
          <ThumbsUp className={`w-4 h-4 ${hasUpvoted ? 'fill-indigo-400 text-indigo-400' : ''}`} />
          <span>
            {hasUpvoted ? 'নিশ্চিত করেছেন (Confirmed)' : 'আমার সাথেও হয়েছে / নিশ্চিত করছি'}
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-white/15 text-current border border-white/15">
            {report.upvotes || 0}
          </span>
        </button>
      </div>
    </article>
  );
}
