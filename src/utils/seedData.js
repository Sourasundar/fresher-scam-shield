/**
 * Flat seed documents mirroring the Firestore `scam_reports` schema
 * (and ready for 1:1 MongoDB migration).
 */

export const REPORT_CATEGORIES = [
  'Fake Internship',
  'WFH / Task Scam',
  'Training Fee Trap',
  'Fake Job Offer',
];

export const COMMON_RED_FLAGS = [
  'Upfront Fee / Certificate Charge',
  'Free HR Email (Gmail/Yahoo)',
  'WhatsApp / Telegram Only Contact',
  'No Interview / Direct Selection',
  'Unrealistic Daily Salary Promise',
  'Shortened or Fake Subdomain Link',
  'Urgent Payment Deadline',
];

export const SEED_SCAM_REPORTS = [
  {
    id: 'seed-report-1',
    companyName: 'ApexByte Solutions Pvt Ltd',
    normalizedName: 'apexbyte solutions pvt ltd',
    category: 'Fake Internship',
    contactInfo: 'hr.apexbytesolutions@gmail.com | +91-98765-43210 (WhatsApp)',
    websiteUrl: 'http://apexbyte-internships.blogspot.com',
    amountDemanded: 1499,
    redFlags: [
      'Upfront Fee / Certificate Charge',
      'Free HR Email (Gmail/Yahoo)',
      'No Interview / Direct Selection',
      'Shortened or Fake Subdomain Link',
    ],
    description:
      'Received a WhatsApp message claiming I was shortlisted for a remote Web Development internship with ₹15,000 stipend. No interview was taken, and they demanded ₹1,499 via UPI for an "ISO verified training & completion certificate kit" within 2 hours.',
    status: 'verified',
    upvotes: 42,
    upvotedBy: ['demo-u1', 'demo-u2'],
    reporterUid: 'seed-reporter-1',
    reporterName: 'Rohan Chatterjee',
    reporterEmail: 'rohan.demo@college.edu.in',
    createdAt: '2026-10-18T10:30:00.000Z',
    updatedAt: '2026-10-18T12:00:00.000Z',
  },
  {
    id: 'seed-report-2',
    companyName: 'QuickTask Digital Media',
    normalizedName: 'quicktask digital media',
    category: 'WFH / Task Scam',
    contactInfo: 't.me/QuickTask_HR_Desk',
    websiteUrl: 'https://bit.ly/quicktask-join-now',
    amountDemanded: 2000,
    redFlags: [
      'WhatsApp / Telegram Only Contact',
      'Unrealistic Daily Salary Promise',
      'Upfront Fee / Certificate Charge',
      'Shortened or Fake Subdomain Link',
    ],
    description:
      'Contacted on WhatsApp for part-time YouTube video liking and Google Maps review tasks promising ₹3,000–₹5,000 daily. Moved me to a Telegram group where they paid ₹150 initially and then demanded a ₹2,000 "merchant task deposit" to unlock higher earnings.',
    status: 'verified',
    upvotes: 67,
    upvotedBy: ['demo-u1'],
    reporterUid: 'seed-reporter-2',
    reporterName: 'Ananya Sen',
    reporterEmail: 'ananya.demo@college.edu.in',
    createdAt: '2026-10-24T14:15:00.000Z',
    updatedAt: '2026-10-24T16:40:00.000Z',
  },
  {
    id: 'seed-report-3',
    companyName: 'NextGen Cloud Careers',
    normalizedName: 'nextgen cloud careers',
    category: 'Training Fee Trap',
    contactInfo: 'placements.nextgencloud@outlook.com',
    websiteUrl: 'https://nextgencloudcareers.wixsite.com/apply',
    amountDemanded: 1850,
    redFlags: [
      'Upfront Fee / Certificate Charge',
      'Free HR Email (Gmail/Yahoo)',
      'Urgent Payment Deadline',
      'Shortened or Fake Subdomain Link',
    ],
    description:
      'Sent a bulk campus-style email offering guaranteed MNC placement after a 4-week cloud project. Required ₹1,850 refundable security deposit on GPay before issuing the offer letter and warned seats expire by 9 PM.',
    status: 'verified',
    upvotes: 29,
    upvotedBy: [],
    reporterUid: 'seed-reporter-3',
    reporterName: 'Arjun Verma',
    reporterEmail: 'arjun.demo@college.edu.in',
    createdAt: '2026-11-02T09:00:00.000Z',
    updatedAt: '2026-11-02T11:20:00.000Z',
  },
  {
    id: 'seed-report-4',
    companyName: 'Tata Consultancy Hiring Desk (Impersonator)',
    normalizedName: 'tata consultancy hiring desk (impersonator)',
    category: 'Fake Job Offer',
    contactInfo: 'tcs.careers.recruitment2026@gmail.com',
    websiteUrl: 'https://forms.gle/tcs-direct-joining-fee',
    amountDemanded: 1200,
    redFlags: [
      'Free HR Email (Gmail/Yahoo)',
      'No Interview / Direct Selection',
      'Upfront Fee / Certificate Charge',
      'Urgent Payment Deadline',
    ],
    description:
      'Fake offer letter impersonating a top Indian IT company with a copied logo. Asked for ₹1,200 towards "laptop security verification and background check" via a Google Form with UPI QR code. Real IT companies never email from @gmail.com or charge fees.',
    status: 'verified',
    upvotes: 85,
    upvotedBy: ['demo-u2'],
    reporterUid: 'seed-reporter-4',
    reporterName: 'Priya Nair',
    reporterEmail: 'priya.demo@college.edu.in',
    createdAt: '2026-11-10T16:45:00.000Z',
    updatedAt: '2026-11-10T18:10:00.000Z',
  },
  {
    id: 'seed-report-5',
    companyName: 'CodersSpark EdTech',
    normalizedName: 'codersspark edtech',
    category: 'Fake Internship',
    contactInfo: 'wa.me/919123456789 | team.codersspark@yahoo.com',
    websiteUrl: 'https://codersspark.wordpress.com',
    amountDemanded: 799,
    redFlags: [
      'Upfront Fee / Certificate Charge',
      'WhatsApp / Telegram Only Contact',
      'Free HR Email (Gmail/Yahoo)',
      'No Interview / Direct Selection',
    ],
    description:
      'Promoted a "100% placement guarantee" Python internship in college WhatsApp groups. Immediately sent a generic PDF offer letter without any coding test and asked ₹799 for registration and LMS portal access.',
    status: 'verified',
    upvotes: 34,
    upvotedBy: [],
    reporterUid: 'seed-reporter-5',
    reporterName: 'Subham Das',
    reporterEmail: 'subham.demo@college.edu.in',
    createdAt: '2026-11-15T11:10:00.000Z',
    updatedAt: '2026-11-15T13:00:00.000Z',
  },
];

export const SEED_PENDING_REPORTS = [
  {
    id: 'seed-pending-1',
    companyName: 'SkillBridge Infotech',
    normalizedName: 'skillbridge infotech',
    category: 'Training Fee Trap',
    contactInfo: 'hr.skillbridge.in@gmail.com',
    websiteUrl: 'http://skillbridge-jobs.blogspot.com',
    amountDemanded: 950,
    redFlags: [
      'Upfront Fee / Certificate Charge',
      'Free HR Email (Gmail/Yahoo)',
      'Urgent Payment Deadline',
    ],
    description:
      'Demanded ₹950 registration fee via PhonePe within 3 hours to confirm a Data Analyst trainee seat.',
    status: 'pending',
    upvotes: 0,
    upvotedBy: [],
    reporterUid: 'seed-reporter-6',
    reporterName: 'Meera Roy',
    reporterEmail: 'meera.demo@college.edu.in',
    createdAt: '2026-11-22T08:40:00.000Z',
    updatedAt: '2026-11-22T08:40:00.000Z',
  },
];

export const SEED_SCAN_LOGS = [
  {
    id: 'seed-scan-1',
    inputType: 'message',
    snippet: 'Congratulations! Direct selection for internship, pay ₹999 registration fee via UPI...',
    trustScore: 20,
    riskLevel: 'HIGH',
    matchedFlagIds: ['upfront_fee', 'free_email', 'unrealistic_pressure'],
    language: 'en',
    usedAi: false,
    userUid: null,
    createdAt: '2026-11-23T09:15:00.000Z',
  },
  {
    id: 'seed-scan-2',
    inputType: 'url',
    snippet: 'https://bit.ly/daily-task-5000-wfh',
    trustScore: 50,
    riskLevel: 'MEDIUM',
    matchedFlagIds: ['suspicious_link', 'unrealistic_pressure'],
    language: 'bn',
    usedAi: false,
    userUid: null,
    createdAt: '2026-11-24T12:30:00.000Z',
  },
];

const DEMO_REPORTS_KEY = 'fss_demo_scam_reports_v1';
const DEMO_SCANS_KEY = 'fss_demo_scan_logs_v1';

export function getDemoReportsFromStorage() {
  try {
    const raw = localStorage.getItem(DEMO_REPORTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore malformed local storage
  }
  const initial = [...SEED_SCAM_REPORTS, ...SEED_PENDING_REPORTS];
  saveDemoReportsToStorage(initial);
  return initial;
}

export function saveDemoReportsToStorage(reports) {
  try {
    localStorage.setItem(DEMO_REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function getDemoScansFromStorage() {
  try {
    const raw = localStorage.getItem(DEMO_SCANS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore malformed local storage
  }
  saveDemoScansToStorage(SEED_SCAN_LOGS);
  return [...SEED_SCAN_LOGS];
}

export function saveDemoScansToStorage(scans) {
  try {
    localStorage.setItem(DEMO_SCANS_KEY, JSON.stringify(scans));
  } catch {
    // Ignore storage quota errors
  }
}
