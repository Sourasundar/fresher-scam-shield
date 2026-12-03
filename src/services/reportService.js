import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  runTransaction,
} from 'firebase/firestore';
import { db, isLiveFirebaseReady } from '../config/firebase';
import {
  SEED_SCAM_REPORTS,
  SEED_PENDING_REPORTS,
  getDemoReportsFromStorage,
  saveDemoReportsToStorage,
} from '../utils/seedData';

const COLLECTION_NAME = 'scam_reports';

export function normalizeCompanyName(name = '') {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

function sortByNewest(items) {
  return [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function filterReports(reports, { category = 'All', searchTerm = '' } = {}) {
  const normalizedSearch = normalizeCompanyName(searchTerm);
  return reports.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    if (!matchesCategory) return false;

    if (!normalizedSearch) return true;
    const haystack = [
      item.normalizedName,
      item.companyName,
      item.contactInfo,
      item.websiteUrl,
      item.category,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedSearch);
  });
}

/**
 * Fetches verified public scam reports for the Community Board (/directory).
 */
export async function getVerifiedReports({ category = 'All', searchTerm = '' } = {}) {
  if (isLiveFirebaseReady && db) {
    const q = query(collection(db, COLLECTION_NAME), where('status', '==', 'verified'));
    const snapshot = await getDocs(q);
    const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    return sortByNewest(filterReports(docs, { category, searchTerm }));
  }

  const demoReports = getDemoReportsFromStorage().filter((r) => r.status === 'verified');
  return sortByNewest(filterReports(demoReports, { category, searchTerm }));
}

/**
 * Searches verified community reports by company name, email, or URL (Feature 2 Quick-Check).
 */
export async function searchCompanyReports(queryText = '') {
  const normalizedQuery = normalizeCompanyName(queryText);
  if (!normalizedQuery) {
    return { matches: [], totalReports: 0, totalUpvotes: 0, normalizedQuery: '' };
  }

  const verifiedReports = await getVerifiedReports();
  const matches = verifiedReports.filter((item) => {
    const targetName = item.normalizedName || normalizeCompanyName(item.companyName);
    const contact = (item.contactInfo || '').toLowerCase();
    const url = (item.websiteUrl || '').toLowerCase();

    return (
      targetName.includes(normalizedQuery) ||
      normalizedQuery.includes(targetName) ||
      contact.includes(normalizedQuery) ||
      url.includes(normalizedQuery)
    );
  });

  const totalUpvotes = matches.reduce((sum, r) => sum + (Number(r.upvotes) || 0), 0);

  return {
    matches,
    totalReports: matches.length,
    totalUpvotes,
    normalizedQuery,
  };
}

/**
 * Submits a new scam report with status: 'pending' for Admin moderation.
 */
export async function submitScamReport(reportData, currentUser) {
  if (!currentUser?.uid) {
    throw new Error('Authentication required to submit a scam report.');
  }

  const now = new Date().toISOString();
  const payload = {
    companyName: reportData.companyName.trim(),
    normalizedName: normalizeCompanyName(reportData.companyName),
    category: reportData.category,
    contactInfo: reportData.contactInfo.trim(),
    websiteUrl: (reportData.websiteUrl || '').trim(),
    amountDemanded: Math.max(0, Number(reportData.amountDemanded) || 0),
    redFlags: Array.isArray(reportData.redFlags) ? reportData.redFlags : [],
    description: reportData.description.trim(),
    status: 'pending',
    upvotes: 0,
    upvotedBy: [],
    reporterUid: currentUser.uid,
    reporterName: currentUser.displayName || 'Student User',
    reporterEmail: currentUser.email || '',
    createdAt: now,
    updatedAt: now,
  };

  if (isLiveFirebaseReady && db) {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), payload);
    return { id: docRef.id, ...payload };
  }

  const existing = getDemoReportsFromStorage();
  const created = { id: `demo-report-${Date.now()}`, ...payload };
  saveDemoReportsToStorage([created, ...existing]);
  return created;
}

/**
 * Increments report upvote once per authenticated user.
 */
export async function upvoteReport(reportId, userUid) {
  if (!userUid) {
    throw new Error('Please sign in with Google to upvote a report.');
  }

  if (isLiveFirebaseReady && db) {
    const reportRef = doc(db, COLLECTION_NAME, reportId);
    const updated = await runTransaction(db, async (tx) => {
      const snap = await tx.get(reportRef);
      if (!snap.exists()) {
        throw new Error('Report not found.');
      }
      const data = snap.data();
      const upvotedBy = Array.isArray(data.upvotedBy) ? data.upvotedBy : [];
      if (upvotedBy.includes(userUid)) {
        throw new Error('You have already upvoted this report.');
      }

      const nextUpvotes = (Number(data.upvotes) || 0) + 1;
      const nextUpvotedBy = [...upvotedBy, userUid];
      const updatedAt = new Date().toISOString();

      tx.update(reportRef, {
        upvotes: nextUpvotes,
        upvotedBy: nextUpvotedBy,
        updatedAt,
      });

      return { id: snap.id, ...data, upvotes: nextUpvotes, upvotedBy: nextUpvotedBy, updatedAt };
    });
    return updated;
  }

  const reports = getDemoReportsFromStorage();
  const targetIndex = reports.findIndex((r) => r.id === reportId);
  if (targetIndex === -1) {
    throw new Error('Report not found.');
  }

  const target = reports[targetIndex];
  const upvotedBy = Array.isArray(target.upvotedBy) ? target.upvotedBy : [];
  if (upvotedBy.includes(userUid)) {
    throw new Error('You have already upvoted this report.');
  }

  const updated = {
    ...target,
    upvotes: (Number(target.upvotes) || 0) + 1,
    upvotedBy: [...upvotedBy, userUid],
    updatedAt: new Date().toISOString(),
  };

  reports[targetIndex] = updated;
  saveDemoReportsToStorage(reports);
  return updated;
}

/**
 * Fetches reports submitted by a specific authenticated user (for /my-reports).
 */
export async function getUserReports(userUid) {
  if (!userUid) return [];

  if (isLiveFirebaseReady && db) {
    const q = query(collection(db, COLLECTION_NAME), where('reporterUid', '==', userUid));
    const snapshot = await getDocs(q);
    const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    return sortByNewest(docs);
  }

  return sortByNewest(
    getDemoReportsFromStorage().filter((r) => r.reporterUid === userUid)
  );
}

/**
 * Admin: Fetches all reports across pending, verified, and rejected statuses.
 */
export async function getAdminReports() {
  if (isLiveFirebaseReady && db) {
    const snapshot = await getDocs(collection(db, COLLECTION_NAME));
    const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    return sortByNewest(docs);
  }

  return sortByNewest(getDemoReportsFromStorage());
}

/**
 * Admin: Approves ('verified') or rejects ('rejected') a report.
 */
export async function moderateReport(reportId, newStatus) {
  if (!['verified', 'rejected', 'pending'].includes(newStatus)) {
    throw new Error('Invalid moderation status.');
  }

  const updatedAt = new Date().toISOString();

  if (isLiveFirebaseReady && db) {
    const reportRef = doc(db, COLLECTION_NAME, reportId);
    await updateDoc(reportRef, { status: newStatus, updatedAt });
    return { id: reportId, status: newStatus, updatedAt };
  }

  const reports = getDemoReportsFromStorage();
  const nextReports = reports.map((r) =>
    r.id === reportId ? { ...r, status: newStatus, updatedAt } : r
  );
  saveDemoReportsToStorage(nextReports);
  return { id: reportId, status: newStatus, updatedAt };
}

/**
 * Admin: Seeds 5 realistic Indian scam reports (plus 1 pending sample in demo mode)
 * without duplicating existing normalized company entries.
 */
export async function seedDemoReports(currentUser) {
  const samples = SEED_SCAM_REPORTS;

  if (isLiveFirebaseReady && db) {
    const existingSnap = await getDocs(collection(db, COLLECTION_NAME));
    const existingNames = new Set(
      existingSnap.docs.map((d) => normalizeCompanyName(d.data().normalizedName || d.data().companyName))
    );

    let addedCount = 0;
    for (const sample of samples) {
      if (existingNames.has(sample.normalizedName)) continue;
      const { id: _unusedId, ...rest } = sample;
      await addDoc(collection(db, COLLECTION_NAME), {
        ...rest,
        reporterUid: currentUser?.uid || rest.reporterUid,
        updatedAt: new Date().toISOString(),
      });
      addedCount += 1;
    }
    return { addedCount };
  }

  const current = getDemoReportsFromStorage();
  const existingNames = new Set(current.map((r) => normalizeCompanyName(r.normalizedName || r.companyName)));
  const toAdd = [...samples, ...SEED_PENDING_REPORTS].filter(
    (s) => !existingNames.has(normalizeCompanyName(s.companyName))
  );

  if (toAdd.length > 0) {
    saveDemoReportsToStorage([...toAdd, ...current]);
  }
  return { addedCount: toAdd.length };
}
