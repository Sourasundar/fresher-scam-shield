import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Shield,
  Sparkles,
  Search,
  Link2,
  FileText,
  Languages,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Flag,
  Building2,
  ArrowRight,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  SAMPLE_TESTS,
  analyzeScamText,
  analyzeDomainOrUrl,
  buildHighlightedSegments,
} from '../utils/scamEngine';
import { searchCompanyReports } from '../services/reportService';
import { logScanResult } from '../services/scanService';
import { getAiScamExplanation, isGeminiConfigured } from '../services/aiService';
import TrustScoreGauge from '../components/TrustScoreGauge';
import RedFlagList from '../components/RedFlagList';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function HomeScanner() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Feature 1 state
  const [activeTab, setActiveTab] = useState('message'); // 'message' | 'url'
  const [inputText, setInputText] = useState('');
  const [language, setLanguage] = useState('bn'); // 'bn' | 'en'
  const [scanResult, setScanResult] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Feature 2 state (Company & Domain Quick-Check)
  const [companyQuery, setCompanyQuery] = useState('');
  const [companyLoading, setCompanyLoading] = useState(false);
  const [companyResult, setCompanyResult] = useState(null);

  const runScan = async (textToScan = inputText, mode = activeTab) => {
    const trimmed = textToScan.trim();
    if (!trimmed) {
      toast.error(
        language === 'bn'
          ? 'স্ক্যান করার জন্য কোনো মেসেজ, অফার লেটার বা লিংক পেস্ট করুন।'
          : 'Please paste a message, offer letter, or URL to scan.'
      );
      return;
    }

    const result = analyzeScamText(trimmed, mode);
    if (!result) return;

    setScanResult({ ...result, scannedText: trimmed });
    setAiResult(null);

    let usedAi = false;
    if (isGeminiConfigured()) {
      setAiLoading(true);
      const aiData = await getAiScamExplanation({
        text: trimmed,
        ruleResult: result,
        language,
      });
      setAiLoading(false);
      if (aiData?.available) {
        usedAi = true;
        setAiResult(aiData);
      }
    }

    // Background log to scan_logs collection
    logScanResult({
      inputType: mode,
      rawInput: trimmed,
      trustScore: result.score,
      riskLevel: result.riskLevel,
      matchedFlagIds: result.matchedFlags.map((f) => f.id),
      language,
      usedAi,
      userUid: user?.uid || null,
    });
  };

  const handleSampleClick = (sample) => {
    setActiveTab(sample.inputType);
    setInputText(sample.text);
    runScan(sample.text, sample.inputType);
  };

  const handleLanguageToggle = async (nextLang) => {
    setLanguage(nextLang);
    if (scanResult && isGeminiConfigured()) {
      setAiLoading(true);
      const aiData = await getAiScamExplanation({
        text: scanResult.scannedText,
        ruleResult: scanResult,
        language: nextLang,
      });
      setAiLoading(false);
      if (aiData?.available) {
        setAiResult(aiData);
      }
    }
  };

  const handleReportFromScan = () => {
    if (!scanResult) return;
    const meta = scanResult.extractedMeta || {};
    const detectedLabels = scanResult.matchedFlags
      .map((f) => f.checklistLabel)
      .filter(Boolean);

    navigate('/report', {
      state: {
        prefill: {
          companyName: meta.companyName || '',
          contactInfo: meta.contactInfo || '',
          websiteUrl:
            meta.websiteUrl || (scanResult.inputType === 'url' ? scanResult.scannedText : ''),
          amountDemanded: meta.amountDemanded || 0,
          redFlags: detectedLabels,
          description: `Scanned message/link flagged with Trust Score ${scanResult.score}/100:\n\n${scanResult.scannedText.slice(0, 450)}`,
        },
      },
    });
  };

  const handleCompanyCheck = async (e) => {
    e.preventDefault();
    const q = companyQuery.trim();
    if (!q) {
      toast.error('Please enter a company name, HR email, or website URL.');
      return;
    }

    setCompanyLoading(true);
    try {
      const dbSearch = await searchCompanyReports(q);
      const looksLikeUrlOrEmail = q.includes('@') || q.includes('.') || /^https?:\/\//i.test(q);
      const domainCheck = looksLikeUrlOrEmail ? analyzeDomainOrUrl(q) : null;
      setCompanyResult({
        query: q,
        ...dbSearch,
        domainCheck,
      });
    } catch (error) {
      toast.error(error?.message || 'Could not search company records.');
    } finally {
      setCompanyLoading(false);
    }
  };

  const highlightedSegments = scanResult
    ? buildHighlightedSegments(scanResult.scannedText, scanResult.matchedTerms)
    : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white p-6 sm:p-9 shadow-lg border border-indigo-800/60">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            <span>100% Free Student Protection Radar • India</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {language === 'bn'
              ? 'ভুয়ো ইন্টার্নশিপ, জব ও টেলিগ্রাম টাস্ক স্ক্যাম মুহূর্তেই চিনুন'
              : 'Detect Fake Internships, Job Offers & Telegram Task Scams Instantly'}
          </h1>

          <p className="text-sm sm:text-base text-indigo-100/90 leading-relaxed">
            {language === 'bn'
              ? 'WhatsApp, LinkedIn বা ইমেইলে পাওয়া যেকোনো অফার লেটার বা লিংক এখানে পেস্ট করুন। সাথে সাথে Trust Score (০–১০০), Red Flags এবং কমিউনিটি স্ক্যাম রিপোর্ট দেখুন।'
              : 'Paste any suspicious WhatsApp message, offer letter, HR email, or URL below to get an instant 0–100 Trust Score, highlighted red flags, and verified community reports.'}
          </p>
        </div>
      </section>

      {/* FEATURE 1: Message, Link & Offer Letter Scanner */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Search className="w-5 h-5 text-indigo-600" />
              <span>
                {language === 'bn'
                  ? 'মেসেজ, লিংক ও অফার লেটার স্ক্যানার'
                  : 'Message, Link & Offer Letter Scanner'}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {language === 'bn'
                ? 'বিল্ট-ইন জাভাস্ক্রিপ্ট রুল ইঞ্জিন দিয়ে তাৎক্ষণিক বিশ্লেষণ'
                : 'Instant analysis powered by our built-in rule engine'}
              {isGeminiConfigured() ? ' + Gemini AI Insights' : ''}
            </p>
          </div>

          {/* Language Toggle */}
          <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start">
            <Languages className="w-4 h-4 text-slate-500 ml-2" />
            <button
              type="button"
              onClick={() => handleLanguageToggle('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                language === 'en'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleLanguageToggle('bn')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                language === 'bn'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        {/* Input Tabs */}
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('message')}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all min-h-[44px] ${
              activeTab === 'message'
                ? 'bg-indigo-50 border-indigo-300 text-indigo-800 shadow-sm'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>মেসেজ / অফার লেটার পেস্ট করুন</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all min-h-[44px] ${
              activeTab === 'url'
                ? 'bg-indigo-50 border-indigo-300 text-indigo-800 shadow-sm'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Link2 className="w-4 h-4 shrink-0" />
            <span>URL / ইমেইল চেক করুন</span>
          </button>
        </div>

        {/* One-Click Demo Sample Buttons */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {language === 'bn' ? '১ ক্লিকে ডেমো টেস্ট করুন:' : 'One-Click Demo Samples:'}
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_TESTS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleSampleClick(sample)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all active:scale-[0.98] min-h-[40px] ${
                  sample.id === 'legit-offer'
                    ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200'
                }`}
              >
                {sample.label[language]}
              </button>
            ))}
          </div>
        </div>

        {/* Input Box + Scan CTA */}
        <div className="space-y-3">
          {activeTab === 'message' ? (
            <textarea
              rows={6}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                language === 'bn'
                  ? 'এখানে WhatsApp মেসেজ, ইন্টার্নশিপ অফার লেটার বা চাকরির বিবরণ পেস্ট করুন...'
                  : 'Paste WhatsApp message, internship offer letter, or job details here...'
              }
              className="w-full rounded-2xl border border-slate-300 bg-slate-50/70 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 p-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all"
            />
          ) : (
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                language === 'bn'
                  ? 'উদাহরণ: hr.company@gmail.com বা https://bit.ly/job-offer বা http://company.blogspot.com'
                  : 'e.g., hr.company@gmail.com or https://bit.ly/job-offer or http://company.blogspot.com'
              }
              className="w-full rounded-2xl border border-slate-300 bg-slate-50/70 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-all"
            />
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => runScan(inputText, activeTab)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm sm:text-base shadow-sm transition-all active:scale-[0.99] min-h-[48px]"
            >
              <Shield className="w-5 h-5" />
              <span>{language === 'bn' ? 'এখনই স্ক্যান করুন' : 'Analyze & Check Trust Score'}</span>
            </button>

            {inputText && (
              <button
                type="button"
                onClick={() => {
                  setInputText('');
                  setScanResult(null);
                  setAiResult(null);
                }}
                className="text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800 px-3 py-2"
              >
                {language === 'bn' ? 'ক্লিয়ার করুন' : 'Clear input'}
              </button>
            )}
          </div>
        </div>

        {/* SCAN RESULTS */}
        {scanResult && (
          <div className="pt-4 border-t border-slate-200 space-y-6">
            {/* Gauge */}
            <TrustScoreGauge
              score={scanResult.score}
              riskLevel={scanResult.riskLevel}
              riskBadge={scanResult.riskBadge}
              summary={scanResult.summary}
              language={language}
            />

            {/* Optional Layer 2 Gemini AI Card */}
            {(aiLoading || aiResult) && (
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm sm:text-base">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <span>
                    {language === 'bn'
                      ? 'Gemini AI কনটেক্সট বিশ্লেষণ ও পরামর্শ'
                      : 'Gemini AI Contextual Analysis & Advice'}
                  </span>
                </div>

                {aiLoading ? (
                  <div className="flex items-center gap-2 text-sm text-indigo-700 py-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      {language === 'bn'
                        ? 'AI দিয়ে গভীর বিশ্লেষণ তৈরি হচ্ছে...'
                        : 'Generating AI contextual explanation...'}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm text-slate-800 leading-relaxed">
                    <p>{aiResult.explanation}</p>
                    {aiResult.nextSteps && (
                      <p className="pt-2 border-t border-indigo-200/70">
                        <strong className="text-indigo-900">
                          {language === 'bn' ? 'এখন কী করা উচিত: ' : 'What to do now: '}
                        </strong>
                        {aiResult.nextSteps}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Domain / URL Inspection Card (for URL tab) */}
            {scanResult.domainInspection && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-3">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base flex flex-wrap items-center gap-2">
                  <Link2 className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>
                    {language === 'bn' ? 'ডোমেইন ও লিংক নিরাপত্তা যাচাই' : 'Domain & Link Inspection'}
                    : <code className="text-indigo-700 break-all">{scanResult.domainInspection.target}</code>
                  </span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {scanResult.domainInspection.checks.map((chk) => (
                    <div
                      key={chk.id}
                      className={`rounded-xl border p-3.5 bg-white ${
                        chk.status === 'danger' ? 'border-rose-200' : 'border-emerald-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
                        {chk.status === 'danger' ? (
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        <span
                          className={
                            chk.status === 'danger' ? 'text-rose-800' : 'text-emerald-800'
                          }
                        >
                          {chk.label[language]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {chk.detail[language]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Highlighted Text View */}
            {scanResult.matchedTerms.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2">
                <h4 className="text-sm font-bold text-slate-900">
                  {language === 'bn'
                    ? 'মেসেজে ঝুঁকিপূর্ণ শব্দ হাইলাইট করা হয়েছে:'
                    : 'Highlighted Risky Phrases in Your Text:'}
                </h4>
                <div className="rounded-xl bg-white border border-slate-200 p-4 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">
                  {highlightedSegments.map((seg, idx) =>
                    seg.highlighted ? (
                      <mark
                        key={idx}
                        className="bg-rose-200/90 text-rose-950 font-semibold px-1 py-0.5 rounded"
                      >
                        {seg.text}
                      </mark>
                    ) : (
                      <span key={idx}>{seg.text}</span>
                    )
                  )}
                </div>
              </div>
            )}

            {/* Red Flag List */}
            <RedFlagList flags={scanResult.matchedFlags} language={language} />

            {/* Action Bar: Quick Report to Community */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 sm:p-5">
              <div className="space-y-1">
                <h4 className="font-bold text-indigo-950 text-sm sm:text-base">
                  {language === 'bn'
                    ? 'অন্যান্য স্টুডেন্টদের সতর্ক করতে চান?'
                    : 'Want to warn other students about this offer?'}
                </h4>
                <p className="text-xs sm:text-sm text-indigo-800/80">
                  {language === 'bn'
                    ? 'স্ক্যান করা তথ্য অটো-ফিল করে এক ক্লিকেই কমিউনিটি বোর্ডে রিপোর্ট করুন।'
                    : 'Auto-fill your scanned details and submit a verified community warning.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleReportFromScan}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-sm transition-colors shrink-0 min-h-[44px]"
              >
                <Flag className="w-4 h-4" />
                <span>কমিউনিটিতে এই স্ক্যামটি রিপোর্ট করুন</span>
              </button>
            </div>

            {/* Mandatory Disclaimer directly below scan results */}
            <DisclaimerBanner />
          </div>
        )}
      </section>

      {/* FEATURE 2: Company & Domain Quick-Check + Official MCA Verification Guide */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Company & Domain Quick-Check */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-600" />
              <span>কোম্পানি ও ডোমেইন কুইক-চেক (Company Quick-Check)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              যেকোনো কোম্পানির নাম, HR ইমেইল বা ওয়েবসাইট URL লিখে ভেরিফায়েড স্ক্যাম রিপোর্ট খুঁজুন।
            </p>
          </div>

          <form onSubmit={handleCompanyCheck} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={companyQuery}
              onChange={(e) => setCompanyQuery(e.target.value)}
              placeholder="e.g., ApexByte Solutions, hr@gmail.com, bit.ly/..."
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 px-4 py-3 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={companyLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors min-h-[46px] shrink-0"
            >
              {companyLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>Search &amp; Verify</span>
            </button>
          </form>

          {companyResult && (
            <div className="space-y-4">
              {companyResult.totalReports > 0 ? (
                <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h3 className="font-bold text-rose-900 text-sm sm:text-base">
                        সতর্কবার্তা! &ldquo;{companyResult.query}&rdquo; নামে{' '}
                        {companyResult.totalReports}টি ভেরিফায়েড স্ক্যাম রিপোর্ট পাওয়া গেছে!
                      </h3>
                      <p className="text-xs sm:text-sm text-rose-800">
                        মোট নিশ্চিতকরণ (Upvotes):{' '}
                        <strong>{companyResult.totalUpvotes}</strong> জন স্টুডেন্ট এটি স্ক্যাম
                        হিসেবে নিশ্চিত করেছেন।
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {companyResult.matches.slice(0, 2).map((m) => (
                      <div
                        key={m.id}
                        className="rounded-lg bg-white border border-rose-200 p-3 text-xs sm:text-sm"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                          <span>{m.companyName}</span>
                          <span className="text-rose-700">{m.category}</span>
                        </div>
                        <p className="text-slate-600 mt-1 line-clamp-2">{m.description}</p>
                      </div>
                    ))}
                  </div>

                  <Link
                    to={`/directory?q=${encodeURIComponent(companyResult.query)}`}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-rose-700 hover:text-rose-900"
                  >
                    <span>সব ভেরিফায়েড রিপোর্ট বোর্ডে দেখুন</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm text-emerald-900 space-y-1">
                    <p className="font-bold">
                      &ldquo;{companyResult.query}&rdquo; নামে কোনো ভেরিফায়েড স্ক্যাম রিপোর্ট পাওয়া যায়নি।
                    </p>
                    <p className="text-emerald-800/90">
                      তবে এটি নতুন স্ক্যামও হতে পারে — নিচের সরকারি MCA গাইড দেখে কোম্পানি যাচাই করুন।
                    </p>
                  </div>
                </div>
              )}

              {companyResult.domainCheck && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {companyResult.domainCheck.checks.map((chk) => (
                    <div
                      key={chk.id}
                      className={`rounded-xl border p-3 text-xs ${
                        chk.status === 'danger'
                          ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                          : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="font-bold">{chk.label[language]}</div>
                      <p className="mt-1 text-slate-600">{chk.detail[language]}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Official MCA Verification Guide Card */}
        <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-1 rounded-full bg-indigo-500/25 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
              Official Govt Verification
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-bold">
            ভারত সরকারের MCA পোর্টালে কোম্পানি যাচাই করুন
          </h3>
          <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed">
            যেকোনো Pvt Ltd বা LLP কোম্পানি আসল কি না তা Ministry of Corporate Affairs (MCA)-এর
            অফিশিয়াল পোর্টালে CIN/LLPIN দিয়ে বিনামূল্যে যাচাই করা যায়:
          </p>

          <ol className="space-y-2.5 text-xs sm:text-sm text-indigo-100">
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                1
              </span>
              <span>নিচের বাটনে ক্লিক করে অফিশিয়াল MCA Master Data পেজ খুলুন।</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                2
              </span>
              <span>সার্চ বক্সে কোম্পানির নাম অথবা অফার লেটারের CIN/LLPIN নম্বর লিখুন।</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                3
              </span>
              <span>
                কোম্পানির স্ট্যাটাস <strong>&ldquo;Active&rdquo;</strong> কি না এবং রেজিস্ট্রেশনের
                তারিখ মিলিয়ে দেখুন। স্ট্যাটাস না থাকলে বা Strike Off হলে সতর্ক থাকুন।
              </span>
            </li>
          </ol>

          <a
            href="https://www.mca.gov.in/mcafoportal/viewCompanyMasterData.do"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors min-h-[44px]"
          >
            <span>MCA অফিশিয়াল পোর্টাল খুলুন</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
