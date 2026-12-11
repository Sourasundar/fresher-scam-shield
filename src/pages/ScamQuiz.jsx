import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BrainCircuit,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: {
      en: 'An HR emails you from "hr.tcs.hiring2026@gmail.com" offering direct internship selection if you pay ₹1,200 for an ISO certificate. What is this?',
      bn: 'একজন HR "hr.tcs.hiring2026@gmail.com" থেকে মেইল করে কোনো ইন্টারভিউ ছাড়াই ₹১,২০০ সার্টিফিকেট ফি চাইছে। এটি কী?',
    },
    options: [
      { en: 'A genuine MNC fast-track offer', bn: 'আসল MNC ফাস্ট-ট্র্যাক অফার' },
      { en: '100% Fake Internship Scam', bn: '১০০% ভুয়ো ইন্টার্নশিপ স্ক্যাম' },
      { en: 'Normal government verification fee', bn: 'সাধারণ সরকারি ভেরিফিকেশন ফি' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Legitimate companies never use free @gmail.com addresses for official hiring and never charge upfront fees.',
      bn: 'আসল কোম্পানি কখনোই @gmail.com দিয়ে অফিশিয়াল নিয়োগ করে না এবং চাকরির আগে কোনো টাকা চায় না।',
    },
  },
  {
    id: 2,
    question: {
      en: 'Someone on WhatsApp offers ₹3,000/day for liking YouTube videos and asks you to join a Telegram group and deposit ₹1,000 for "merchant tasks".',
      bn: 'WhatsApp-এ কেউ YouTube ভিডিও লাইক করে প্রতিদিন ₹৩,০০০ আয়ের অফার দিয়ে Telegram-এ ₹১,০০০ ডিপোজিট করতে বলছে।',
    },
    options: [
      { en: 'Telegram Task Scam — Block & Report', bn: 'টেলিগ্রাম টাস্ক স্ক্যাম — ব্লক ও রিপোর্ট করুন' },
      { en: 'Legitimate digital marketing freelance gig', bn: 'বৈধ ডিজিটাল মার্কেটিং ফ্রিল্যান্স কাজ' },
      { en: 'Safe part-time student job', bn: 'নিরাপদ পার্ট-টাইম স্টুডেন্ট জব' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Prepaid "task scams" pay small amounts at first to build trust, then trap students into depositing larger sums.',
      bn: 'টাস্ক স্ক্যামাররা শুরুতে সামান্য টাকা দিয়ে বিশ্বাস জন্মায়, তারপর বড় ডিপোজিট নিয়ে টাকা মেরে দেয়।',
    },
  },
  {
    id: 3,
    question: {
      en: 'Which official Indian government portal lets you verify whether a Pvt Ltd or LLP company is legally registered?',
      bn: 'ভারত সরকারের কোন অফিশিয়াল পোর্টালে কোনো Pvt Ltd বা LLP কোম্পানির আসল রেজিস্ট্রেশন যাচাই করা যায়?',
    },
    options: [
      { en: 'Any random Blogspot career page', bn: 'যেকোনো Blogspot ক্যারিয়ার পেজ' },
      { en: 'Ministry of Corporate Affairs (MCA) Portal', bn: 'Ministry of Corporate Affairs (MCA) পোর্টাল' },
      { en: 'A Telegram channel admin', bn: 'টেলিগ্রাম চ্যানেল অ্যাডমিন' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Always verify CIN/LLPIN and "Active" company status on mca.gov.in before trusting an unknown company.',
      bn: 'অজানা কোম্পানির ক্ষেত্রে সবসময় mca.gov.in-এ গিয়ে CIN/LLPIN ও "Active" স্ট্যাটাস যাচাই করবেন।',
    },
  },
  {
    id: 4,
    question: {
      en: 'An offer letter link uses "http://company-jobs.wixsite.com/pay" and demands payment within 2 hours. Which red flags are present?',
      bn: 'একটি অফার লেটারে "http://company-jobs.wixsite.com/pay" লিংক দিয়ে ২ ঘণ্টার মধ্যে টাকা দিতে বলা হয়েছে। এখানে কী কী রেড ফ্ল্যাগ আছে?',
    },
    options: [
      { en: 'Non-HTTPS, free site builder & artificial urgency', bn: 'অনিরাপদ HTTP, ফ্রি সাইট বিল্ডার ও তাড়াহুড়োর চাপ' },
      { en: 'Nothing suspicious — standard HR portal', bn: 'সন্দেহজনক কিছু নেই — সাধারণ HR পোর্টাল' },
      { en: 'Only a minor typo', bn: 'শুধুমাত্র সামান্য টাইপো' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Established companies do not host hiring portals on free wixsite/blogspot subdomains or force 2-hour payment deadlines.',
      bn: 'বৈধ কোম্পানি কখনোই ফ্রি wixsite/blogspot সাবডোমেইনে নিয়োগ পোর্টাল চালায় না বা ২ ঘণ্টার ডেডলাইন দেয় না।',
    },
  },
  {
    id: 5,
    question: {
      en: 'If you have already been cheated financially by a fake job or internship scam in India, where should you report immediately?',
      bn: 'ভারতে ভুয়ো চাকরি বা ইন্টার্নশিপ স্ক্যামে টাকা খোয়ালে সাথে সাথে কোথায় অভিযোগ জানাবেন?',
    },
    options: [
      { en: 'Ignore it and delete the chat', bn: 'চ্যাট ডিলিট করে চুপ থাকবেন' },
      { en: 'Call 1930 & report on cybercrime.gov.in', bn: '১৯৩০ নম্বরে কল করুন এবং cybercrime.gov.in-এ রিপোর্ট করুন' },
      { en: 'Pay more money to recover it', bn: 'টাকা ফেরত পেতে আরও টাকা পাঠাবেন' },
    ],
    correctIndex: 1,
    explanation: {
      en: 'Calling 1930 quickly helps freeze fraudulent bank/UPI accounts, and reporting on Fresher Scam Shield warns other students.',
      bn: 'দ্রুত ১৯৩০-এ কল করলে প্রতারকের ব্যাংক/UPI অ্যাকাউন্ট ফ্রিজ করা যায় এবং আমাদের বোর্ডে রিপোর্ট করলে অন্য স্টুডেন্টরাও বাঁচবে।',
    },
  },
];

export default function ScamQuiz() {
  const { language } = usePreferences();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQ = QUIZ_QUESTIONS[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQ.correctIndex;

  const handleSelect = (idx) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    if (idx === currentQ.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold mb-2">
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>v2.0 Interactive Awareness</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          {language === 'bn' ? 'স্ক্যাম সচেতনতা কুইজ (Scam Quiz)' : 'Scam Awareness Quiz'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {language === 'bn'
            ? '৫টি বাস্তবসম্মত প্রশ্নের উত্তর দিয়ে যাচাই করুন আপনি ভুয়ো অফার চিনতে পারেন কি না।'
            : 'Test your ability to spot fake internships, Telegram task scams, and phishing links in 5 questions.'}
        </p>
      </div>

      {finished ? (
        <div className="rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xl p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            {language === 'bn'
              ? `আপনার স্কোর: ${score} / ${QUIZ_QUESTIONS.length}`
              : `Your Score: ${score} / ${QUIZ_QUESTIONS.length}`}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {score >= 4
              ? language === 'bn'
                ? 'দারুণ! আপনি বেশিরভাগ জব ও ইন্টার্নশিপ স্ক্যাম সহজেই ধরতে পারবেন।'
                : 'Awesome! You have sharp instincts for spotting fake internship & job scams.'
              : language === 'bn'
              ? 'আরও সতর্ক থাকুন! যেকোনো অফার পেলে আগে আমাদের স্ক্যানারে যাচাই করে নিন।'
              : 'Stay alert! Always run suspicious messages through our Scanner before trusting them.'}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{language === 'bn' ? 'আবার খেলুন' : 'Retake Quiz'}</span>
            </button>
            <Link
              to="/scanner"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm min-h-[44px]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{language === 'bn' ? 'স্ক্যানারে যান' : 'Go to Scanner'}</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xl p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
            <span>
              Question {currentIndex + 1} of {QUIZ_QUESTIONS.length}
            </span>
            <span>Score: {score}</span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
            {currentQ.question[language]}
          </h2>

          <div className="space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              let btnStyle =
                'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-indigo-500/50';
              if (isAnswered) {
                if (idx === currentQ.correctIndex) {
                  btnStyle =
                    'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-300 font-semibold';
                } else if (idx === selectedOption) {
                  btnStyle =
                    'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-900 dark:text-rose-300';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelect(idx)}
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-all flex items-center justify-between gap-3 min-h-[48px] ${btnStyle}`}
                >
                  <span>{opt[language]}</span>
                  {isAnswered && idx === currentQ.correctIndex && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                  )}
                  {isAnswered && idx === selectedOption && idx !== currentQ.correctIndex && (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-3">
              <p
                className={`text-xs sm:text-sm font-bold ${
                  isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {isCorrect
                  ? language === 'bn'
                    ? 'সঠিক উত্তর!'
                    : 'Correct!'
                  : language === 'bn'
                  ? 'ভুল উত্তর!'
                  : 'Not quite!'}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {currentQ.explanation[language]}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm min-h-[42px]"
              >
                <span>
                  {currentIndex + 1 < QUIZ_QUESTIONS.length
                    ? language === 'bn'
                      ? 'পরবর্তী প্রশ্ন'
                      : 'Next Question'
                    : language === 'bn'
                    ? 'ফলাফল দেখুন'
                    : 'See Results'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
