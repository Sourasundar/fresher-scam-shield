import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { isLiveFirebaseReady } from '../config/firebase';
import {
  subscribeToAuthState,
  loginWithGoogle,
  logoutUser,
  getAdminEmail,
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((normalizedUser) => {
      setUser(normalizedUser);
      setLoading(false);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const login = async (demoRole) => {
    if (!isLiveFirebaseReady && !demoRole) {
      setDemoModalOpen(true);
      return null;
    }

    try {
      const loggedInUser = await loginWithGoogle(demoRole || 'student');
      setDemoModalOpen(false);
      toast.success(
        loggedInUser?.isAdmin
          ? `Signed in as Admin (${loggedInUser.email})`
          : `Welcome, ${loggedInUser?.displayName || 'Student'}!`
      );
      return loggedInUser;
    } catch (error) {
      toast.error(error?.message || 'Sign-in failed. Please try again.');
      return null;
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error(error?.message || 'Could not sign out.');
    }
  };

  const value = {
    user,
    loading,
    isAdmin: Boolean(user?.isAdmin),
    isLiveMode: isLiveFirebaseReady,
    adminEmail: getAdminEmail(),
    login,
    logout,
    demoModalOpen,
    setDemoModalOpen,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
