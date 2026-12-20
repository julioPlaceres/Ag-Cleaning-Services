import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { auth, googleProvider, OWNER_BOOTSTRAP_EMAIL } from '../config/firebase';
import { ensureUserProfile, saveUserProfile } from '../services/dataService';

/**
 * @typedef {Object} AuthUser
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} address
 * @property {'customer' | 'owner'} role
 * @property {string} [photoURL]
 */

/**
 * @typedef {Object} AuthContextValue
 * @property {AuthUser | null} user
 * @property {'guest' | 'customer' | 'owner'} role
 * @property {boolean} loading
 * @property {boolean} authReady
 * @property {boolean} isAuthenticated
 * @property {boolean} isOwner
 * @property {() => Promise<AuthUser | null>} signInWithGoogle
 * @property {() => Promise<void>} logout
 * @property {(profileData: { name: string; email: string; address: string }) => Promise<AuthUser | null>} updateCurrentUserProfile
 * @property {boolean} authModalOpen
 * @property {(onSuccess?: (user: AuthUser) => void) => void} openAuthModal
 * @property {() => void} closeAuthModal
 * @property {Array<{ id: string; message: string; type: string }>} toasts
 * @property {(message: string, type?: string) => void} showToast
 * @property {(id: string) => void} dismissToast
 */

const AuthContext = createContext(/** @type {AuthContextValue | null} */ (null));

/**
 * @param {import('firebase/auth').User} fbUser
 * @returns {Promise<AuthUser>}
 */
async function resolveUserFromFirebase(fbUser) {
  const email = (fbUser.email || '').trim();
  const isBootstrappedOwner =
    email.toLowerCase() === OWNER_BOOTSTRAP_EMAIL.toLowerCase() && Boolean(fbUser.emailVerified);

  try {
    const profile = await ensureUserProfile(fbUser.uid, {
      name: fbUser.displayName || 'Customer',
      email: email || 'user@example.com',
      address: '',
      role: isBootstrappedOwner ? 'owner' : 'customer',
    });

    const resolvedRole =
      isBootstrappedOwner || profile?.role === 'owner' ? 'owner' : 'customer';

    return {
      id: fbUser.uid,
      email: profile?.email || email,
      name: profile?.name || fbUser.displayName || 'Customer',
      address: profile?.address || '',
      role: resolvedRole,
      photoURL: fbUser.photoURL || '',
    };
  } catch (err) {
    console.error('Failed to ensure Firestore user profile:', err);
    return {
      id: fbUser.uid,
      email,
      name: fbUser.displayName || 'Customer',
      address: '',
      role: isBootstrappedOwner ? 'owner' : 'customer',
      photoURL: fbUser.photoURL || '',
    };
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(/** @type {AuthUser | null} */ (null));
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const authModalCallbackRef = useRef(/** @type {((user: AuthUser) => void) | null} */ (null));
  const [toasts, setToasts] = useState(
    /** @type {Array<{ id: string; message: string; type: string }>} */ ([])
  );

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        setAuthReady(true);
        return;
      }
      const resolved = await resolveUserFromFirebase(fbUser);
      if (!active) return;
      setUser(resolved);
      setLoading(false);
      setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const openAuthModal = useCallback((onSuccess) => {
    authModalCallbackRef.current = onSuccess || null;
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    authModalCallbackRef.current = null;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedIn = await resolveUserFromFirebase(cred.user);
      setUser(signedIn);
      setAuthReady(true);
      setLoading(false);
      showToast(
        signedIn.role === 'owner'
          ? `Welcome back, ${signedIn.name} (Owner)`
          : `Welcome, ${signedIn.name}`,
        'success'
      );
      const cb = authModalCallbackRef.current;
      closeAuthModal();
      if (cb) cb(signedIn);
      return signedIn;
    } catch (err) {
      const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return null;
      }
      if (code === 'auth/popup-blocked') {
        throw new Error('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      }
      throw new Error(
        err instanceof Error ? err.message : 'Unable to sign in with Google right now.'
      );
    }
  }, [closeAuthModal, showToast]);

  const logout = useCallback(async () => {
    await firebaseSignOut(auth);
    setUser(null);
    showToast('Signed out', 'info');
  }, [showToast]);

  const updateCurrentUserProfile = useCallback(
    async (profileData) => {
      if (!user) return null;
      const updated = await saveUserProfile(user.id, {
        ...profileData,
        role: user.role,
      });
      const merged = { ...user, ...updated };
      setUser(merged);
      showToast('Profile details saved', 'success');
      return merged;
    },
    [user, showToast]
  );

  const role = user?.role || 'guest';

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        loading,
        authReady,
        isAuthenticated: Boolean(user),
        isOwner: role === 'owner',
        signInWithGoogle,
        logout,
        updateCurrentUserProfile,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
