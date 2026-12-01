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
  'Fake Internship': 'bg-rose-100 text-rose-800 border-rose-200',
  'WFH / Task Scam': 'bg-purple-100 text-purple-800 border-purple-200',
  'Training Fee Trap': 'bg-amber-100 text-amber-900 border-amber-200',
  'Fake Job Offer': 'bg-orange-100 text-orange-800 border-orange-200',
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
    CATEGORY_COLORS[report.category] || 'bg-slate-100 text-slate-800 border-slate-200';

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4">
      <div className="space-y-3">
        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                {report.companyName}
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" />
                Verified Report
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold">
            <IndianRupee className="w-3.5 h-3.5" />
            <span>Demanded ₹{Number(report.amountDemanded).toLocaleString('en-IN')}</span>
          </div>
        )}

        {/* Description */}
        <p className="text-sm text-slate-700 leading-relaxed">{report.description}</p>

        {/* Contact & URL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-slate-50 border border-slate-200/80 rounded-xl p-3">
          <div className="flex items-start gap-2 text-slate-700 break-all">
            <Mail className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-900">Contact:</strong> {report.contactInfo || 'N/A'}
            </span>
          </div>
          {report.websiteUrl && (
            <div className="flex items-start gap-2 text-slate-700 break-all">
              <Globe className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-900">Link:</strong> {report.websiteUrl}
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
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200"
              >
                <ShieldAlert className="w-3 h-3 text-amber-600" />
                {flag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Upvote Row */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500">
          Reported by <strong className="text-slate-700">{report.reporterName || 'Student'}</strong>
        </span>

        <button
          type="button"
          disabled={hasUpvoted || isUpvoting}
          onClick={() => onUpvote(report.id)}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[44px] ${
            hasUpvoted
              ? 'bg-indigo-100 text-indigo-800 border border-indigo-200 cursor-default'
              : 'bg-slate-900 hover:bg-indigo-700 text-white shadow-sm active:scale-[0.98]'
          }`}
        >
          <ThumbsUp className={`w-4 h-4 ${hasUpvoted ? 'fill-indigo-600 text-indigo-600' : ''}`} />
          <span>
            {hasUpvoted ? 'নিশ্চিত করেছেন (Confirmed)' : 'আমার সাথেও হয়েছে / নিশ্চিত করছি'}
          </span>
          <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-white/20 text-current border border-current/20">
            {report.upvotes || 0}
          </span>
        </button>
      </div>
    </article>
  );
}
