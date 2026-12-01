/**
 * Fresher Scam Shield — Core JavaScript Rule-Based Scam Detection & Scoring Engine
 * Layer 1 (100% Free, Instant, Works Offline / Without API Keys)
 */

const NEGATED_FEE_REGEX =
  /\b(?:no|zero|never\s+ask(?:s|ing)?\s+for|without\s+any|do\s+not\s+pay)\s+(?:any\s+)?(?:registration\s+fee|security\s+deposit|training\s+fee|certificate\s+charge|fee|fees|deposit|money|payment)\b/i;

const RULES = [
  {
    id: 'upfront_fee',
    penalty: 40,
    severity: 'critical',
    title: {
      en: 'Upfront Fee or Payment Demanded',
      bn: 'অগ্রিম টাকা বা ফি চাওয়া হয়েছে',
    },
    explanation: {
      en: 'Genuine companies and legitimate internships in India NEVER ask candidates to pay registration fees, security deposits, or certificate charges.',
      bn: 'বৈধ কোনো কোম্পানি বা আসল ইন্টার্নশিপে চাকরির আগে রেজিস্ট্রেশন ফি, সিকিউরিটি ডিপোজিট বা সার্টিফিকেটের জন্য টাকা চায় না।',
    },
    tip: {
      en: 'Never transfer money via UPI, GPay, PhonePe, or QR codes for an internship or job offer.',
      bn: 'ইন্টার্নশিপ বা চাকরির জন্য কখনোই UPI, GPay, PhonePe বা QR কোডে টাকা পাঠাবেন না।',
    },
    checklistLabel: 'Upfront Fee / Certificate Charge',
    patterns: [
      /\bregistration\s*fees?\b/gi,
      /\bsecurity\s*deposits?\b/gi,
      /\btraining\s*fees?\b/gi,
      /\bcertificate\s*(?:charge|charges|fee|fees|cost)\b/gi,
      /\brefundable\s*deposits?\b/gi,
      /\bpay\s*(?:₹|rs\.?|inr)\s*\d+/gi,
      /(?:₹|rs\.?)\s*\d{2,6}/gi,
      /\bupi\b/gi,
      /\bgpay\b/gi,
      /\bgoogle\s*pay\b/gi,
      /\bphonepe\b/gi,
      /\bpaytm\b/gi,
      /\bprocessing\s*fees?\b/gi,
    ],
    guard: (text, matches) => {
      // Avoid penalizing legitimate notices that explicitly state "no registration fee"
      if (NEGATED_FEE_REGEX.test(text) && matches.every((m) => /fee|deposit/i.test(m))) {
        return false;
      }
      return matches.length > 0;
    },
  },
  {
    id: 'free_email',
    penalty: 25,
    severity: 'high',
    title: {
      en: 'Free Personal Email Used as Official HR',
      bn: 'অফিশিয়াল HR হিসেবে ফ্রি ব্যক্তিগত ইমেইল ব্যবহার',
    },
    explanation: {
      en: 'Recruiters using @gmail.com, @yahoo.com, @outlook.com, or @hotmail.com instead of an official company domain (e.g., hr@company.com) are a classic red flag.',
      bn: 'কোম্পানির নিজস্ব ডোমেইন ইমেইল (যেমন hr@company.com) বাদ দিয়ে @gmail.com, @yahoo.com বা @outlook.com ব্যবহার করা ভুয়ো নিয়োগের বড় লক্ষণ।',
    },
    tip: {
      en: 'Check the sender email domain carefully and verify recruiters via the official company careers page or LinkedIn.',
      bn: 'প্রেরকের ইমেইল ডোমেইন ভালো করে দেখুন এবং কোম্পানির অফিশিয়াল ওয়েবসাইট বা LinkedIn থেকে HR-এর পরিচয় যাচাই করুন।',
    },
    checklistLabel: 'Free HR Email (Gmail/Yahoo)',
    patterns: [
      /[a-z0-9._%+-]+@(?:gmail\.com|yahoo\.com|yahoo\.in|outlook\.com|hotmail\.com)/gi,
      /@gmail\.com\b/gi,
      /@yahoo\.(?:com|in)\b/gi,
      /@outlook\.com\b/gi,
      /@hotmail\.com\b/gi,
    ],
  },
  {
    id: 'risky_messaging',
    penalty: 20,
    severity: 'high',
    title: {
      en: 'Risky Messaging Channel (WhatsApp / Telegram Only)',
      bn: 'ঝুঁকিপূর্ণ মেসেজিং মাধ্যম (শুধুমাত্র WhatsApp / Telegram)',
    },
    explanation: {
      en: 'Task scammers and fake recruiters push students to Telegram or WhatsApp-only chats so there is no official audit trail.',
      bn: 'স্ক্যামাররা সাধারণত অফিশিয়াল ইমেইল বা পোর্টাল এড়িয়ে সরাসরি WhatsApp বা Telegram-এ কথা বলতে বলে যাতে কোনো প্রমাণ না থাকে।',
    },
    tip: {
      en: 'Be extra cautious of unsolicited WhatsApp/Telegram job offers, especially "like/review tasks" or "DM on Telegram" instructions.',
      bn: 'অপরিচিত WhatsApp বা Telegram নম্বর থেকে আসা কাজের অফার বা টাস্কের প্রলোভন থেকে দূরে থাকুন।',
    },
    checklistLabel: 'WhatsApp / Telegram Only Contact',
    patterns: [
      /\bwhatsapp\s*only\b/gi,
      /\bdm\s*(?:on|us\s*on)?\s*telegram\b/gi,
      /\btelegram\b/gi,
      /wa\.me\/[a-z0-9_+-]*/gi,
      /t\.me\/[a-z0-9_+-]*/gi,
      /\bwhatsapp\s*(?:hr|group|number|msg|message)\b/gi,
    ],
  },
  {
    id: 'unrealistic_pressure',
    penalty: 15,
    severity: 'medium',
    title: {
      en: 'Unrealistic Promises & Urgency Pressure',
      bn: 'অবাস্তব দাবি ও তাড়াহুড়োর চাপ',
    },
    explanation: {
      en: 'Claims like "no interview", "direct selection", "100% placement guarantee", high daily earnings, or artificial deadlines ("pay within 2 hours") are used to stop you from thinking critically.',
      bn: 'কোনো ইন্টারভিউ ছাড়াই সরাসরি সিলেকশন, ১০০% প্লেসমেন্ট গ্যারান্টি, প্রতিদিন হাজার হাজার টাকা আয় বা ২ ঘণ্টার মধ্যে টাকা দেওয়ার চাপ স্ক্যামারদের সাধারণ কৌশল।',
    },
    tip: {
      en: 'Legitimate hiring always involves interviews or assessments and gives candidates reasonable time to decide.',
      bn: 'আসল চাকরিতে অবশ্যই ইন্টারভিউ বা স্কিল টেস্ট হয় এবং সিদ্ধান্ত নেওয়ার জন্য পর্যাপ্ত সময় দেওয়া হয়।',
    },
    checklistLabel: 'No Interview / Direct Selection',
    patterns: [
      /\bno\s*interview\b/gi,
      /\bdirect\s*selection\b/gi,
      /\b100%\s*(?:placement|job)\s*guarantee\b/gi,
      /\bearn\s*(?:₹|rs\.?|inr)?\s*\d{3,6}\s*(?:daily|per\s*day|\/day)\b/gi,
      /\blimited\s*seats?\b/gi,
      /\bpay\s*within\s*\d+\s*(?:hours?|hrs?|minutes?|mins?)\b/gi,
      /\burgent\s*joining\b/gi,
      /\bdirect\s*offer\s*letter\b/gi,
    ],
  },
  {
    id: 'suspicious_link',
    penalty: 15,
    severity: 'medium',
    title: {
      en: 'Suspicious Link, URL Shortener, or Free Subdomain',
      bn: 'সন্দেহজনক লিংক, URL শর্টনার বা ফ্রি সাবডোমেইন',
    },
    explanation: {
      en: 'Scammers hide destination addresses using URL shorteners (bit.ly, tinyurl), insecure http:// links, free blog/site builders (.blogspot, .wixsite, .wordpress), or payment-collecting Google Forms.',
      bn: 'স্ক্যামাররা আসল ওয়েবসাইট লুকাতে bit.ly/tinyurl শর্ট লিংক, অনিরাপদ http:// লিংক, ফ্রি সাবডোমেইন (.blogspot, .wixsite, .wordpress) বা টাকা চাওয়া Google Form ব্যবহার করে।',
    },
    tip: {
      en: 'Inspect the full URL domain before clicking and never submit payment proofs or Aadhaar/PAN details on unverified forms.',
      bn: 'যেকোনো লিংকে ক্লিক করার আগে আসল ডোমেইন যাচাই করুন এবং অজানা ফর্মে টাকা বা ব্যক্তিগত কাগজপত্র দেবেন না।',
    },
    checklistLabel: 'Shortened or Fake Subdomain Link',
    patterns: [
      /(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|rb\.gy|shorturl\.at|cutt\.ly|t\.ly)\/[a-z0-9_-]*/gi,
      /http:\/\/[^\s"'<>]+/gi,
      /[a-z0-9-]+\.(?:blogspot\.com|wixsite\.com|wordpress\.com|weebly\.com)[^\s"'<>]*/gi,
      /(?:https?:\/\/)?forms\.gle\/[a-z0-9_-]*/gi,
    ],
    guard: (text, matches) => {
      if (matches.length === 0) return false;
      // If only forms.gle matched, flag it when money/fee/urgency context or URL scan is present
      const onlyFormsGle = matches.every((m) => /forms\.gle/i.test(m));
      if (!onlyFormsGle) return true;
      const hasMoneyOrSuspiciousContext =
        /(?:fee|pay|upi|deposit|₹|rs\.?|gpay|phonepe|direct|guarantee|whatsapp|telegram)/i.test(text);
      return hasMoneyOrSuspiciousContext || text.trim().split(/\s+/).length <= 3;
    },
  },
];

export const SAMPLE_TESTS = [
  {
    id: 'fake-internship',
    label: {
      en: 'Test Fake Internship',
      bn: 'Fake Internship টেস্ট করুন',
    },
    inputType: 'message',
    text: `Congratulations! You are selected for Remote Web Development Internship at ApexByte Tech Pvt Ltd.
No interview required — Direct selection based on your resume! Stipend: ₹18,000/month.
HR Contact: hr.apexbytetech@gmail.com | WhatsApp Only: wa.me/919876543210
To confirm your limited seats and receive your ISO certificate kit, pay ₹1,499 registration fee via GPay / PhonePe within 2 hours at: http://apexbyte-apply.blogspot.com`,
  },
  {
    id: 'telegram-task',
    label: {
      en: 'Test Telegram Task Scam',
      bn: 'Telegram Task Scam টেস্ট করুন',
    },
    inputType: 'message',
    text: `Part-Time WFH Job Alert! Earn 5000 daily by simply liking YouTube videos and rating hotels on Google Maps.
Urgent joining! 100% placement guarantee and flexible hours for college students.
DM on Telegram immediately: https://t.me/QuickEarnTaskDesk or click https://bit.ly/wfh-daily-task
Note: A small refundable deposit of Rs. 1000 via UPI is required to activate merchant tasks.`,
  },
  {
    id: 'legit-offer',
    label: {
      en: 'Test Legit Offer',
      bn: 'Legit Offer টেস্ট করুন',
    },
    inputType: 'message',
    text: `Dear Candidate,
Thank you for applying to the Software Engineer Intern (2026 Batch) position at Zoho Corporation.
Your profile has been shortlisted for Technical Assessment Round 1 scheduled for Friday at 11:00 AM IST, followed by two virtual engineering interviews.
Please review the official role details on our careers portal: https://careers.zohocorp.com/jobs
For queries, reply to campus-hiring@zohocorp.com. Note: We never ask for any registration fee or security deposit at any stage of hiring.`,
  },
];

/**
 * Extracts likely company name, HR email, website URL, and rupee amount from scanned text
 * so users can auto-fill the Community Report form in 1 click.
 */
export function extractMetadataFromText(text = '') {
  const emailMatch = text.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
  const allUrls =
    text.match(/(?:https?:\/\/|wa\.me\/|t\.me\/|bit\.ly\/|tinyurl\.com\/|forms\.gle\/)[^\s"'<>]+/gi) || [];
  const preferredUrl =
    allUrls.find((u) => !/(?:wa\.me|t\.me)\//i.test(u)) || allUrls[0] || '';

  // Prefer fee/payment amounts over stipend/salary figures
  const feeAmountMatch =
    text.match(/(?:pay|fee|deposit|charge|cost)\s*(?:of\s*)?(?:₹|rs\.?|inr)\s*([0-9,]{2,7})/i) ||
    text.match(/(?:₹|rs\.?|inr)\s*([0-9,]{2,7})(?=\s*(?:registration|security|training|certificate|fee|deposit|via|upi|gpay|phonepe))/i);
  const fallbackAmountMatch = !/stipend\s*:\s*(?:₹|rs\.?|inr)/i.test(text)
    ? text.match(/(?:₹|rs\.?|inr)\s*([0-9,]{2,7})/i)
    : null;
  const matchedAmount = feeAmountMatch || fallbackAmountMatch;

  // Attempt to guess company name after "at <Company>" or "from <Company>"
  const companyMatch = text.match(
    /(?:at|from|with)\s+([A-Z][A-Za-z0-9&.\s]{2,40}?(?:Pvt\.?\s*Ltd\.?|Solutions|Tech|Technologies|Media|Infotech|Corporation|Labs|EdTech|Digital)?)(?:[.,\n!]|$)/
  );

  const amountDemanded = matchedAmount
    ? Number(matchedAmount[1].replace(/,/g, '')) || 0
    : 0;

  return {
    companyName: companyMatch ? companyMatch[1].trim() : '',
    contactInfo: emailMatch ? emailMatch[0] : '',
    websiteUrl: preferredUrl,
    amountDemanded,
  };
}

/**
 * Inspects a URL or Email string specifically for Feature 2 (Domain & Email Quick-Check).
 */
export function analyzeDomainOrUrl(rawInput = '') {
  const value = rawInput.trim();
  if (!value) return null;

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const checks = [];

  if (isEmail) {
    const domain = value.split('@')[1].toLowerCase();
    const isFreeProvider = ['gmail.com', 'yahoo.com', 'yahoo.in', 'outlook.com', 'hotmail.com'].includes(domain);

    checks.push({
      id: 'email_domain',
      status: isFreeProvider ? 'danger' : 'safe',
      label: {
        en: isFreeProvider ? `Free Webmail Domain (@${domain})` : `Custom Corporate Domain (@${domain})`,
        bn: isFreeProvider ? `ফ্রি ইমেইল ডোমেইন (@${domain})` : `কর্পোরেট ডোমেইন (@${domain})`,
      },
      detail: {
        en: isFreeProvider
          ? 'Official company HR teams rarely use free consumer email accounts.'
          : 'Uses a custom domain; still verify it matches the company’s official website.',
        bn: isFreeProvider
          ? 'বৈধ কোম্পানির HR সাধারণত ফ্রি ব্যক্তিগত ইমেইল ব্যবহার করে না।'
          : 'কাস্টম ডোমেইন দেখা যাচ্ছে; তবে মূল কোম্পানির ওয়েবসাইটের সাথে বানান মিলিয়ে নিন।',
      },
    });

    return { type: 'email', target: domain, checks };
  }

  // Treat as URL / Domain
  const normalizedUrl = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  const explicitlyHttp = /^http:\/\//i.test(value);
  let hostname = value;
  try {
    hostname = new URL(normalizedUrl).hostname.toLowerCase();
  } catch {
    hostname = value.toLowerCase().split('/')[0];
  }

  const isShortener = /(?:bit\.ly|tinyurl\.com|rb\.gy|shorturl\.at|cutt\.ly|t\.ly|forms\.gle)$/i.test(hostname);
  const isFreeBuilder = /\.(?:blogspot\.com|wixsite\.com|wordpress\.com|weebly\.com)$/i.test(hostname);
  const isMessagingLink = /(?:wa\.me|t\.me|api\.whatsapp\.com)$/i.test(hostname);

  checks.push({
    id: 'https_check',
    status: explicitlyHttp ? 'danger' : 'safe',
    label: {
      en: explicitlyHttp ? 'Insecure HTTP Link (No SSL)' : 'HTTPS Protocol',
      bn: explicitlyHttp ? 'অনিরাপদ HTTP লিংক (SSL নেই)' : 'HTTPS প্রোটোকল',
    },
    detail: {
      en: explicitlyHttp
        ? 'Link starts with http:// instead of https:// — avoid entering personal or payment info.'
        : 'Uses encrypted HTTPS connection (note: scammers can also get free SSL, so check domain).',
      bn: explicitlyHttp
        ? 'লিংকটি http:// দিয়ে শুরু হয়েছে — এখানে কোনো ব্যক্তিগত বা পেমেন্ট তথ্য দেবেন না।'
        : 'HTTPS এনক্রিপশন আছে (তবুও ডোমেইনের নামটি আসল কি না যাচাই করুন)।',
    },
  });

  checks.push({
    id: 'shortener_or_builder',
    status: isShortener || isFreeBuilder || isMessagingLink ? 'danger' : 'safe',
    label: {
      en: isShortener
        ? 'URL Shortener / Form Redirect Detected'
        : isFreeBuilder
        ? 'Free Website Builder Subdomain'
        : isMessagingLink
        ? 'Direct Chat Redirect (WhatsApp/Telegram)'
        : 'Standard Domain Structure',
      bn: isShortener
        ? 'URL শর্টনার বা ফর্ম লিংক শনাক্ত হয়েছে'
        : isFreeBuilder
        ? 'ফ্রি সাইট বিল্ডার সাবডোমেইন'
        : isMessagingLink
        ? 'সরাসরি WhatsApp/Telegram চ্যাট লিংক'
        : 'স্বাভাবিক ডোমেইন কাঠামো',
    },
    detail: {
      en: isShortener
        ? 'URL shorteners mask the real destination. High risk in unsolicited job messages.'
        : isFreeBuilder
        ? 'Established companies do not host recruitment portals on free blogspot/wixsite/wordpress subdomains.'
        : isMessagingLink
        ? 'Legitimate companies route applications through official ATS portals, not direct chat links.'
        : `Domain "${hostname}" is not on known shortener or free blog-builder lists.`,
      bn: isShortener
        ? 'শর্ট লিংক দিয়ে আসল ওয়েবসাইট লুকানো হয়, যা জব স্ক্যামে খুব সাধারণ।'
        : isFreeBuilder
        ? 'আসল কোম্পানি কখনোই ফ্রি blogspot বা wixsite সাবডোমেইনে নিয়োগ পোর্টাল চালায় না।'
        : isMessagingLink
        ? 'বৈধ কোম্পানি সরাসরি চ্যাট লিংকের বদলে অফিশিয়াল ক্যারিয়ার পোর্টাল ব্যবহার করে।'
        : `"${hostname}" কোনো পরিচিত শর্টনার বা ফ্রি ব্লগ ডোমেইন নয়।`,
    },
  });

  return { type: 'url', target: hostname, checks };
}

/**
 * Main Layer-1 Scam Detection Engine.
 * Returns score (0-100), riskLevel, matchedFlags, highlighted terms, and bilingual summary.
 */
export function analyzeScamText(rawText = '', inputType = 'message') {
  const text = rawText.trim();
  if (!text) {
    return null;
  }

  let score = 100;
  const matchedFlags = [];
  const allMatchedTerms = new Set();

  for (const rule of RULES) {
    const ruleMatches = [];
    for (const pattern of rule.patterns) {
      const regex = new RegExp(pattern.source, pattern.flags);
      const found = text.match(regex);
      if (found) {
        for (const item of found) {
          ruleMatches.push(item.trim());
        }
      }
    }

    const uniqueMatches = [...new Set(ruleMatches)].filter(Boolean);
    const passesGuard = rule.guard ? rule.guard(text, uniqueMatches) : uniqueMatches.length > 0;

    if (passesGuard) {
      score -= rule.penalty;
      uniqueMatches.forEach((m) => allMatchedTerms.add(m));
      matchedFlags.push({
        id: rule.id,
        penalty: rule.penalty,
        severity: rule.severity,
        title: rule.title,
        explanation: rule.explanation,
        tip: rule.tip,
        checklistLabel: rule.checklistLabel,
        matches: uniqueMatches,
      });
    }
  }

  const finalScore = Math.max(0, Math.min(100, score));

  let riskLevel = 'LOW';
  let riskBadge = {
    en: 'LOW RISK — Relatively Safe',
    bn: 'LOW RISK — তুলনামূলক নিরাপদ',
  };
  let summary = {
    en: 'No major scam patterns were detected by the rule engine. However, always verify the recruiter email and company registration on official portals before sharing documents.',
    bn: 'আমাদের রুল ইঞ্জিনে বড় কোনো স্ক্যাম প্যাটার্ন পাওয়া যায়নি। তবুও কাগজপত্র শেয়ার করার আগে অফিশিয়াল ওয়েবসাইট ও ইমেইল ভালোভাবে যাচাই করে নিন।',
  };

  if (finalScore <= 39) {
    riskLevel = 'HIGH';
    riskBadge = {
      en: 'HIGH RISK — Likely Scam',
      bn: 'HIGH RISK — সম্ভাব্য স্ক্যাম',
    };
    summary = {
      en: 'Multiple critical scam indicators detected (such as upfront payment requests, unofficial channels, or fake urgency). Do NOT pay any money or share sensitive IDs.',
      bn: 'একাধিক মারাত্মক স্ক্যাম লক্ষণ শনাক্ত হয়েছে (যেমন অগ্রিম টাকা চাওয়া, ফ্রি ইমেইল বা তাড়াহুড়োর চাপ)। কোনোভাবেই টাকা পাঠাবেন না বা সংবেদনশীল তথ্য দেবেন না।',
    };
  } else if (finalScore <= 69) {
    riskLevel = 'MEDIUM';
    riskBadge = {
      en: 'MEDIUM RISK — Suspicious, Verify Carefully',
      bn: 'MEDIUM RISK — সন্দেহজনক, ভালোভাবে যাচাই করুন',
    };
    summary = {
      en: 'Some warning signs were found. Cross-check the company CIN on the MCA portal and confirm the job opening on their official website before proceeding.',
      bn: 'কিছু সন্দেহজনক লক্ষণ পাওয়া গেছে। এগোনোর আগে সরকারি MCA পোর্টালে কোম্পানির তথ্য এবং তাদের অফিশিয়াল ওয়েবসাইটে চাকরির বিজ্ঞপ্তি যাচাই করুন।',
    };
  }

  const domainInspection = inputType === 'url' ? analyzeDomainOrUrl(text) : null;
  const extractedMeta = extractMetadataFromText(text);

  return {
    score: finalScore,
    riskLevel,
    riskBadge,
    summary,
    matchedFlags,
    matchedTerms: Array.from(allMatchedTerms),
    domainInspection,
    extractedMeta,
    inputType,
    analyzedAt: new Date().toISOString(),
  };
}

/**
 * Splits text into plain and highlighted segments safely without HTML injection.
 */
export function buildHighlightedSegments(text = '', terms = []) {
  if (!text || !terms || terms.length === 0) {
    return [{ text, highlighted: false }];
  }

  const escaped = terms
    .filter((t) => t && t.length >= 2)
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (escaped.length === 0) {
    return [{ text, highlighted: false }];
  }

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  const lowerSet = new Set(terms.map((t) => t.toLowerCase()));

  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      highlighted: lowerSet.has(part.toLowerCase()),
    }));
}
