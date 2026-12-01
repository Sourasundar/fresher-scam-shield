import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isLiveFirebaseReady } from '../config/firebase';

const DEMO_USER_STORAGE_KEY = 'fss_demo_auth_user_v1';
const DEMO_AUTH_EVENT = 'fss-demo-auth-change';

export function getAdminEmail() {
  return (import.meta.env.VITE_ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
}

export function isAdminEmail(email = '') {
  const configured = getAdminEmail();
  return Boolean(email && configured && email.trim().toLowerCase() === configured);
}

function normalizeUser(rawUser, isDemo = false) {
  if (!rawUser) return null;
  const email = rawUser.email || '';
  return {
    uid: rawUser.uid,
    displayName: rawUser.displayName || 'Student User',
    email,
    photoURL: rawUser.photoURL || '',
    isAdmin: isAdminEmail(email),
    isDemo,
  };
}

async function syncUserProfileToFirestore(user) {
  if (!isLiveFirebaseReady || !user?.uid) return;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const now = new Date().toISOString();

    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        role: user.isAdmin ? 'admin' : 'user',
        createdAt: now,
        lastLoginAt: now,
      });
    } else {
      await setDoc(
        userRef,
        {
          displayName: user.displayName,
          photoURL: user.photoURL,
          lastLoginAt: now,
        },
        { merge: true }
      );
    }
  } catch (error) {
    // Non-blocking: user auth still succeeds even if profile sync fails
    console.warn('Could not sync user profile to Firestore:', error);
  }
}

function getStoredDemoUser() {
  try {
    const raw = localStorage.getItem(DEMO_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function subscribeToAuthState(callback) {
  if (isLiveFirebaseReady && auth) {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        callback(null);
        return;
      }
      const normalized = normalizeUser(firebaseUser, false);
      await syncUserProfileToFirestore(normalized);
      callback(normalized);
    });
  }

  // Demo Mode subscription
  const emitDemoUser = () => {
    const stored = getStoredDemoUser();
    callback(stored ? normalizeUser(stored, true) : null);
  };

  emitDemoUser();
  window.addEventListener(DEMO_AUTH_EVENT, emitDemoUser);
  window.addEventListener('storage', emitDemoUser);

  return () => {
    window.removeEventListener(DEMO_AUTH_EVENT, emitDemoUser);
    window.removeEventListener('storage', emitDemoUser);
  };
}

export async function loginWithGoogle(demoRole = 'student') {
  if (isLiveFirebaseReady && auth && googleProvider) {
    const result = await signInWithPopup(auth, googleProvider);
    const normalized = normalizeUser(result.user, false);
    await syncUserProfileToFirestore(normalized);
    return normalized;
  }

  // Demo Mode Google Sign-In simulation
  const adminEmail = getAdminEmail();
  const demoProfile =
    demoRole === 'admin'
      ? {
          uid: 'demo-admin-uid',
          displayName: 'Demo Moderator (Admin)',
          email: adminEmail,
          photoURL: '',
        }
      : {
          uid: 'demo-student-uid',
          displayName: 'Aarav Sen (Demo Student)',
          email: 'aarav.student@college.edu.in',
          photoURL: '',
        };

  localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(demoProfile));
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT));
  return normalizeUser(demoProfile, true);
}

export async function logoutUser() {
  if (isLiveFirebaseReady && auth) {
    await signOut(auth);
    return;
  }

  localStorage.removeItem(DEMO_USER_STORAGE_KEY);
  window.dispatchEvent(new Event(DEMO_AUTH_EVENT));
}
