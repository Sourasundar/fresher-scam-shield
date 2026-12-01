import { collection, addDoc, getDocs } from 'firebase/firestore';
import { db, isLiveFirebaseReady } from '../config/firebase';
import { getDemoScansFromStorage, saveDemoScansToStorage } from '../utils/seedData';

const COLLECTION_NAME = 'scan_logs';

/**
 * Logs each completed message/URL scan in the background to the flat `scan_logs` collection.
 * Never throws to avoid interrupting the user experience.
 */
export async function logScanResult({
  inputType = 'message',
  rawInput = '',
  trustScore = 0,
  riskLevel = 'MEDIUM',
  matchedFlagIds = [],
  language = 'en',
  usedAi = false,
  userUid = null,
}) {
  const snippet = rawInput.trim().slice(0, 220);
  const payload = {
    inputType: inputType === 'url' ? 'url' : 'message',
    snippet,
    trustScore: Math.max(0, Math.min(100, Number(trustScore) || 0)),
    riskLevel,
    matchedFlagIds: Array.isArray(matchedFlagIds) ? matchedFlagIds : [],
    language: language === 'bn' ? 'bn' : 'en',
    usedAi: Boolean(usedAi),
    userUid: userUid || null,
    createdAt: new Date().toISOString(),
  };

  try {
    if (isLiveFirebaseReady && db) {
      const docRef = await addDoc(collection(db, COLLECTION_NAME), payload);
      return { id: docRef.id, ...payload };
    }

    const existing = getDemoScansFromStorage();
    const created = { id: `demo-scan-${Date.now()}`, ...payload };
    saveDemoScansToStorage([created, ...existing].slice(0, 100));
    return created;
  } catch (error) {
    console.warn('Background scan log skipped:', error);
    return null;
  }
}

/**
 * Admin: Returns aggregate scan statistics and recent scan logs.
 */
export async function getScanStats() {
  let logs = [];
  if (isLiveFirebaseReady && db) {
    const snap = await getDocs(collection(db, COLLECTION_NAME));
    logs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } else {
    logs = getDemoScansFromStorage();
  }

  const sorted = [...logs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return {
    totalScans: sorted.length,
    highRiskScans: sorted.filter((l) => l.riskLevel === 'HIGH').length,
    recentScans: sorted.slice(0, 10),
  };
}
