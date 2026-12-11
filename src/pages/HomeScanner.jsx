import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Shield,
  Sparkles,
  Search,
  Link2,
  FileText,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Flag,
  Building2,
  ArrowRight,
  Loader2,
  ShieldAlert,
  Zap,
  TrendingUp,
  Share2,
  ImagePlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import {
  SAMPLE_TESTS,
  analyzeScamText,
  analyzeDomainOrUrl,
  buildHighlightedSegments,
} from '../utils/scamEngine';
import { getVerifiedReports, searchCompanyReports } from '../services/reportService';
import { getScanStats, logScanResult } from '../services/scanService';
import { getAiScamExplanation, isGeminiConfigured } from '../services/aiService';
import TrustScoreGauge from '../components/TrustScoreGauge';
import RedFlagList from '../components/RedFlagList';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function HomeScanner() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { language } = usePreferences();

  // Feature 1 state
  const [activeTab, setActiveTab] = useState('message'); // 'message' | 'url'
  const [inputText, setInputText] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);

  // Feature 2 state (Company & Domain Quick-Check)
  const [companyQuery, setCompanyQuery] = useState('');
  const [companyLoading, setCompanyLoading] = useState(false);
  const [companyResult, setCompanyResult] = useState(null);

  // Dynamic Live Radar & Recent Alerts state
  const [liveStats, setLiveStats] = useState({
    totalScans: 0,
    highRiskScans: 0,
    verifiedReports: 0,
    totalConfirmations: 0,
    recentScores: [35, 60, 25, 80, 15],
  });
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [radarLoading, setRadarLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([getVerifiedReports(), getScanStats().catch(() => ({ totalScans: 0, highRiskScans: 0, recentScans: [] }))])
      .then(([verifiedList, scanData]) => {
        if (!active) return;
        const totalConfirmations = verifiedList.reduce(
          (sum, item) => sum + (Number(item.upvotes) || 0),
          0
        );
        const scores = (scanData.recentScans || [])
          .slice(0, 6)
          .map((s) => Math.max(12, Number(s.trustScore) || 20))
          .reverse();

        setLiveStats({
          totalScans: scanData.totalScans || 0,
          highRiskScans: scanData.highRiskScans || 0,
          verifiedReports: verifiedList.length,
          totalConfirmations,
          recentScores: scores.length > 0 ? scores : [20, 50, 15, 85, 10],
        });
        setRecentAlerts(verifiedList.slice(0, 3));
      })
      .finally(() => {
        if (active) setRadarLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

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

    // Update live stats & dynamic chart immediately
    setLiveStats((prev) => ({
      ...prev,
      totalScans: prev.totalScans + 1,
      highRiskScans: prev.highRiskScans + (result.riskLevel === 'HIGH' ? 1 : 0),
      recentScores: [...prev.recentScores.slice(-5), Math.max(12, result.score)],
    }));
  };

  const handleSampleClick = (sample) => {
    setActiveTab(sample.inputType);
    setInputText(sample.text);
    runScan(sample.text, sample.inputType);
  };

  const handleScreenshotUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOcrLoading(true);
    try {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng');
      const {
        data: { text },
      } = await worker.recognize(file);
      await worker.terminate();

      const cleaned = (text || '').trim();
      if (!cleaned) {
        toast.error(
          language === 'bn'
            ? 'ছবি থেকে কোনো লেখা পড়া যায়নি। পরিষ্কার স্ক্রিনশট দিন।'
            : 'Could not read text from image. Please try a clearer screenshot.'
        );
        return;
      }

      setActiveTab('message');
      setInputText(cleaned);
      toast.success(language === 'bn' ? 'স্ক্রিনশট থেকে টেক্সট স্ক্যান হয়েছে!' : 'Text extracted from screenshot!');
      runScan(cleaned, 'message');
    } catch {
      toast.error(language === 'bn' ? 'স্ক্রিনশট স্ক্যান করা যায়নি।' : 'Failed to scan screenshot.');
    } finally {
      setOcrLoading(false);
      e.target.value = '';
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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-8">
      {/* Hero Section */}
      <section className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          <Shield className="w-3.5 h-3.5" />
          <span>100% Free Student Protection Radar • India</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white">
          <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 dark:from-blue-400 dark:via-cyan-300 dark:to-emerald-300 bg-clip-text text-transparent">
            {language === 'bn' ? 'ভুয়ো ইন্টার্নশিপ,' : 'Detect Fake Internships,'}
          </span>{' '}
          {language === 'bn'
            ? 'জব ও টেলিগ্রাম টাস্ক স্ক্যাম মুহূর্তেই চিনুন'
            : 'Job Offers & Telegram Task Scams Instantly'}
        </h1>

        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {language === 'bn'
            ? 'WhatsApp, LinkedIn বা ইমেইলে পাওয়া যেকোনো অফার লেটার বা লিংক নিচে পেস্ট করুন। সাথে সাথে Trust Score (০–১০০), Red Flags এবং কমিউনিটি স্ক্যাম রিপোর্ট দেখুন।'
            : 'Paste any suspicious WhatsApp message, offer letter, HR email, or URL below to get an instant AI-powered Trust Score, highlighted red flags, and verified community reports.'}
        </p>
      </section>

      {/* Main Grid: Scanner (8 cols) + Live Stats Sidebar (4 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* FEATURE 1: Message, Link & Offer Letter Scanner */}
        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/15 hover:border-indigo-500/50 p-5 sm:p-6 space-y-5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
              <span>
                {language === 'bn'
                  ? 'মেসেজ, লিংক ও অফার লেটার স্ক্যানার'
                  : 'Message, Link & Offer Letter Scanner'}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              {language === 'bn'
                ? 'বিল্ট-ইন জাভাস্ক্রিপ্ট রুল ইঞ্জিন দিয়ে তাৎক্ষণিক বিশ্লেষণ'
                : 'Instant analysis powered by Rule Engine'}
              {isGeminiConfigured() ? ' + Gemini AI Insights' : ''}
            </p>
          </div>

          {/* Input Tabs */}
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('message')}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all min-h-[44px] ${
                activeTab === 'message'
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm shadow-indigo-500/20'
                  : 'bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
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
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm shadow-indigo-500/20'
                  : 'bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Link2 className="w-4 h-4 shrink-0" />
              <span>URL / ইমেইল চেক করুন</span>
            </button>

            <label
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border cursor-pointer transition-all min-h-[44px] ${
                ocrLoading
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-700 dark:text-amber-300'
                  : 'bg-slate-100 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {ocrLoading ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <ImagePlus className="w-4 h-4 shrink-0" />
              )}
              <span>
                {ocrLoading
                  ? language === 'bn'
                    ? 'স্ক্রিনশট পড়া হচ্ছে...'
                    : 'Reading Screenshot...'
                  : language === 'bn'
                  ? 'স্ক্রিনশট আপলোড (OCR)'
                  : 'Upload Screenshot (OCR)'}
              </span>
              <input
                type="file"
                accept="image/*"
                disabled={ocrLoading}
                onChange={handleScreenshotUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* One-Click Demo Sample Buttons */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {language === 'bn' ? '১ ক্লিকে ডেমো টেস্ট করুন:' : 'One-Click Demo Samples:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_TESTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleSampleClick(sample)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all active:scale-[0.98] min-h-[38px] ${
                    sample.id === 'legit-offer'
                      ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:text-emerald-300 dark:border-emerald-500/30'
                      : sample.id === 'telegram-task'
                      ? 'bg-purple-100 hover:bg-purple-200 text-purple-800 border-purple-300 dark:bg-purple-500/15 dark:hover:bg-purple-500/25 dark:text-purple-300 dark:border-purple-500/30'
                      : 'bg-rose-100 hover:bg-rose-200 text-rose-800 border-rose-300 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 dark:text-rose-300 dark:border-rose-500/30'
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
                rows={5}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'এখানে WhatsApp মেসেজ, ইন্টার্নশিপ অফার লেটার বা চাকরির বিবরণ পেস্ট করুন...'
                    : 'Paste WhatsApp message, internship offer letter, or job details here...'
                }
                className="w-full rounded-2xl border border-indigo-300 dark:border-indigo-500/40 bg-slate-50 dark:bg-slate-950/70 focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 p-4 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition-all"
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
                className="w-full rounded-2xl border border-indigo-300 dark:border-indigo-500/40 bg-slate-50 dark:bg-slate-950/70 focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-500 dark:focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30 px-4 py-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none transition-all"
              />
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => runScan(inputText, activeTab)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 transition-all active:scale-[0.99] min-h-[46px]"
                >
                  <Shield className="w-4 h-4" />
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
                    className="text-xs sm:text-sm font-semibold text-slate-400 hover:text-white px-2 py-2"
                  >
                    {language === 'bn' ? 'ক্লিয়ার' : 'Clear'}
                  </button>
                )}
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Instant 0–100 Trust Score &amp; Red Flag Analysis</span>
              </span>
            </div>
          </div>

          {/* SCAN RESULTS */}
          {scanResult && (
            <div className="pt-5 border-t border-slate-800 space-y-6">
              <TrustScoreGauge
                score={scanResult.score}
                riskLevel={scanResult.riskLevel}
                riskBadge={scanResult.riskBadge}
                summary={scanResult.summary}
                language={language}
              />

              {/* Optional Layer 2 Gemini AI Card */}
              {(aiLoading || aiResult) && (
                <div className="rounded-2xl border border-indigo-500/30 bg-indigo-950/40 p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm sm:text-base">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    <span>
                      {language === 'bn'
                        ? 'Gemini AI কনটেক্সট বিশ্লেষণ ও পরামর্শ'
                        : 'Gemini AI Contextual Analysis & Advice'}
                    </span>
                  </div>

                  {aiLoading ? (
                    <div className="flex items-center gap-2 text-sm text-indigo-300 py-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {language === 'bn'
                          ? 'AI দিয়ে গভীর বিশ্লেষণ তৈরি হচ্ছে...'
                          : 'Generating AI contextual explanation...'}
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2 text-sm text-slate-200 leading-relaxed">
                      <p>{aiResult.explanation}</p>
                      {aiResult.nextSteps && (
                        <p className="pt-2 border-t border-indigo-500/20">
                          <strong className="text-indigo-300">
                            {language === 'bn' ? 'এখন কী করা উচিত: ' : 'What to do now: '}
                          </strong>
                          {aiResult.nextSteps}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Domain / URL Inspection Card */}
              {scanResult.domainInspection && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:p-5 space-y-3">
                  <h4 className="font-bold text-white text-sm sm:text-base flex flex-wrap items-center gap-2">
                    <Link2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>
                      {language === 'bn' ? 'ডোমেইন ও লিংক নিরাপত্তা যাচাই' : 'Domain & Link Inspection'}
                      : <code className="text-indigo-300 break-all">{scanResult.domainInspection.target}</code>
                    </span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {scanResult.domainInspection.checks.map((chk) => (
                      <div
                        key={chk.id}
                        className={`rounded-xl border p-3.5 bg-slate-900/80 ${
                          chk.status === 'danger' ? 'border-rose-500/30' : 'border-emerald-500/30'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
                          {chk.status === 'danger' ? (
                            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          )}
                          <span
                            className={
                              chk.status === 'danger' ? 'text-rose-300' : 'text-emerald-300'
                            }
                          >
                            {chk.label[language]}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                          {chk.detail[language]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Highlighted Text View */}
              {scanResult.matchedTerms.length > 0 && (
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:p-5 space-y-2">
                  <h4 className="text-sm font-bold text-white">
                    {language === 'bn'
                      ? 'মেসেজে ঝুঁকিপূর্ণ শব্দ হাইলাইট করা হয়েছে:'
                      : 'Highlighted Risky Phrases in Your Text:'}
                  </h4>
                  <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 text-sm text-slate-200 whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">
                    {highlightedSegments.map((seg, idx) =>
                      seg.highlighted ? (
                        <mark
                          key={idx}
                          className="bg-rose-500/30 text-rose-200 border border-rose-500/40 font-semibold px-1 py-0.5 rounded"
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

              <RedFlagList flags={scanResult.matchedFlags} language={language} />

              {/* Quick Report CTA */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-950/40 p-4 sm:p-5">
                <div className="space-y-1">
                  <h4 className="font-bold text-white text-sm sm:text-base">
                    {language === 'bn'
                      ? 'অন্যান্য স্টুডেন্টদের সতর্ক করতে চান?'
                      : 'Want to warn other students about this offer?'}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-300">
                    {language === 'bn'
                      ? 'স্ক্যান করা তথ্য অটো-ফিল করে এক ক্লিকেই কমিউনিটি বোর্ডে রিপোর্ট করুন।'
                      : 'Auto-fill your scanned details and submit a verified community warning.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `⚠️ *Fresher Scam Shield Alert*\nTrust Score: ${scanResult.score}/100 (${scanResult.riskLevel} RISK)\nFlags: ${scanResult.matchedFlags.map((f) => f.title.en).join(', ') || 'Suspicious pattern'}\nAlways verify before paying any fee!`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-sm transition-colors min-h-[44px]"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>{language === 'bn' ? 'WhatsApp শেয়ার' : 'WhatsApp'}</span>
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                      window.location.origin
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-sm transition-colors min-h-[44px]"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>LinkedIn</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleReportFromScan}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm shadow-sm transition-colors min-h-[44px]"
                  >
                    <Flag className="w-4 h-4" />
                    <span>কমিউনিটিতে এই স্ক্যামটি রিপোর্ট করুন</span>
                  </button>
                </div>
              </div>

              <DisclaimerBanner />
            </div>
          )}
        </div>

        {/* Right Sidebar: Dynamic Immediate Live Stats */}
        <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-800/90 shadow-xl dark:shadow-2xl dark:shadow-black/40 hover:-translate-y-1 hover:shadow-indigo-500/15 hover:border-indigo-500/50 transition-all duration-300 p-5 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-rose-500 dark:bg-rose-400 animate-pulse" />
            <span>Live Scam Radar</span>
          </div>

          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Immediate Live Stats</h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                {radarLoading ? '...' : liveStats.totalScans}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Total Scans</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="text-xl font-extrabold text-rose-600 dark:text-rose-400">
                {radarLoading ? '...' : liveStats.highRiskScans}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">High Risk Flagged</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {radarLoading ? '...' : liveStats.verifiedReports}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Verified Scams</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400">
                {radarLoading ? '...' : liveStats.totalConfirmations}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Student Upvotes</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">Recent Scores</span>
              </div>
              <div className="h-9 flex items-end gap-1.5">
                {liveStats.recentScores.map((val, idx) => (
                  <span
                    key={idx}
                    title={`Trust Score: ${val}`}
                    style={{ height: `${Math.max(20, val)}%` }}
                    className={`flex-1 rounded-sm transition-all duration-300 ${
                      val <= 39
                        ? 'bg-rose-500/80'
                        : val <= 69
                        ? 'bg-amber-400/80'
                        : 'bg-emerald-500/90 dark:bg-emerald-400/90'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 p-3 flex flex-col justify-center">
              <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Verified Radar</span>
              </div>
              <p className="text-[11px] text-emerald-800/80 dark:text-slate-300 mt-1">Real-Time Community Data</p>
            </div>
          </div>
        </aside>
      </section>

      {/* Bottom 3-Column Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Col 1: Company & Domain Quick-Check */}
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-800/90 shadow-xl dark:shadow-2xl dark:shadow-black/40 transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-indigo-500/15 hover:border-indigo-500/50 p-5 space-y-4 flex flex-col">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0" />
              <span>Company, UPI &amp; Phone Check</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Verify company name, HR email, UPI ID, phone number, or website URL instantly.
            </p>
          </div>

          <form onSubmit={handleCompanyCheck} className="space-y-2.5">
            <input
              type="text"
              value={companyQuery}
              onChange={(e) => setCompanyQuery(e.target.value)}
              placeholder="e.g., ApexByte, +919876543210, hr@gmail.com"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/70 focus:bg-white dark:focus:bg-slate-950 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none"
            />
            <button
              type="submit"
              disabled={companyLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-indigo-600 text-white font-semibold text-sm border border-slate-700 transition-colors min-h-[42px]"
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
            <div className="space-y-3 pt-1">
              {companyResult.totalReports > 0 ? (
                <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 space-y-2">
                  <div className="flex items-start gap-2">
                    <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <p className="font-bold text-rose-200">
                        সতর্কবার্তা! {companyResult.totalReports}টি ভেরিফায়েড স্ক্যাম রিপোর্ট পাওয়া গেছে!
                      </p>
                      <p className="text-rose-300">
                        Total Upvotes: <strong>{companyResult.totalUpvotes}</strong>
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/directory?q=${encodeURIComponent(companyResult.query)}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-300 hover:text-white"
                  >
                    <span>সব রিপোর্ট বোর্ডে দেখুন</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 flex items-start gap-2 text-xs text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>কোনো ভেরিফায়েড স্ক্যাম রিপোর্ট পাওয়া যায়নি। তবুও MCA-তে যাচাই করুন।</span>
                </div>
              )}

              {companyResult.domainCheck && (
                <div className="space-y-2">
                  {companyResult.domainCheck.checks.map((chk) => (
                    <div
                      key={chk.id}
                      className={`rounded-lg border p-2.5 text-xs ${
                        chk.status === 'danger'
                          ? 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                          : 'bg-slate-950/50 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="font-bold">{chk.label[language]}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Col 2: Official MCA Verification */}
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-800/90 shadow-xl dark:shadow-2xl dark:shadow-black/40 transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-indigo-500/15 hover:border-indigo-500/50 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Official Govt Verification</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold">
                MCA Portal Check
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              যেকোনো Pvt Ltd বা LLP কোম্পানি আসল কি না তা Ministry of Corporate Affairs (MCA)-এর
              অফিশিয়াল পোর্টালে CIN/LLPIN দিয়ে যাচাই করুন:
            </p>

            <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                  1
                </span>
                <span>Open MCA Master Data</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                  2
                </span>
                <span>Search CIN/LLPIN from offer letter</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                  3
                </span>
                <span>Check &ldquo;Active&rdquo; registration status</span>
              </li>
            </ol>
          </div>

          <a
            href="https://www.mca.gov.in/mcafoportal/viewCompanyMasterData.do"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-emerald-600 text-white font-semibold text-xs sm:text-sm border border-slate-700 transition-colors min-h-[42px]"
          >
            <span>Open MCA Official Portal</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Col 3: Dynamic Recent Scam Alerts */}
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-800/90 shadow-xl dark:shadow-2xl dark:shadow-black/40 hover:-translate-y-1.5 hover:scale-[1.01] hover:shadow-indigo-500/15 hover:border-indigo-500/50 transition-all duration-300 p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Recent Scam Alerts</h3>

            {radarLoading ? (
              <div className="flex items-center justify-center py-8 text-slate-500 dark:text-slate-400 text-xs gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-500 dark:text-indigo-400" />
                <span>Loading alerts...</span>
              </div>
            ) : recentAlerts.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4">No verified alerts yet.</p>
            ) : (
              <div className="space-y-2.5">
                {recentAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 hover:border-indigo-400/50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-900 dark:text-white">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                        <span className="truncate">{alert.companyName}</span>
                      </div>
                      {Number(alert.amountDemanded) > 0 && (
                        <span className="text-rose-400 shrink-0">₹{alert.amountDemanded}</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 truncate">
                      {alert.category} • {alert.upvotes || 0} upvotes
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/directory"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-indigo-400 hover:text-indigo-300"
          >
            <span>View All Reports</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
