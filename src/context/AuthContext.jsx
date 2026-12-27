import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth, isFirebaseConfigured, useEmulators } from '../firebase/config';
import { ensureUserProfile } from '../firebase/firestoreService';

const AuthContext = createContext(null);

function getContinueUrl(path = '/login') {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${path}`;
  }
  const fallback = import.meta.env.VITE_APP_URL || 'http://hmfk.moreausoft.com';
  return `${fallback.replace(/\/$/, '')}${path}`;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        if (firebaseUser.emailVerified) {
          try {
            await ensureUserProfile(firebaseUser.uid, firebaseUser.email);
          } catch (profileErr) {
            console.error('No se pudo inicializar el perfil de usuario:', profileErr);
          }
        }
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          emailVerified: firebaseUser.emailVerified,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email, password) => {
    if (!auth) throw new Error('Firebase no está configurado.');
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (credential.user.emailVerified) {
      await ensureUserProfile(credential.user.uid, credential.user.email);
    }
    setUser({
      uid: credential.user.uid,
      email: credential.user.email,
      emailVerified: credential.user.emailVerified,
    });
    return credential.user;
  }, []);

  const register = useCallback(async (email, password) => {
    if (!auth) throw new Error('Firebase no está configurado.');
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await sendEmailVerification(credential.user, {
      url: getContinueUrl('/login'),
    });
    setUser({
      uid: credential.user.uid,
      email: credential.user.email,
      emailVerified: credential.user.emailVerified,
    });
    return credential.user;
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth?.currentUser) {
      throw new Error('No hay una sesión activa para reenviar el correo de verificación.');
    }
    await sendEmailVerification(auth.currentUser, {
      url: getContinueUrl('/login'),
    });
  }, []);

  const refreshVerificationStatus = useCallback(async () => {
    if (!auth?.currentUser) return false;
    await auth.currentUser.reload();
    // Fuerza renovación del token JWT para que Firestore Rules reciba email_verified == true de inmediato
    await auth.currentUser.getIdToken(true);
    const updatedUser = auth.currentUser;
    if (updatedUser.emailVerified) {
      await ensureUserProfile(updatedUser.uid, updatedUser.email);
    }
    setUser({
      uid: updatedUser.uid,
      email: updatedUser.email,
      emailVerified: updatedUser.emailVerified,
    });
    return updatedUser.emailVerified;
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (!auth) throw new Error('Firebase no está configurado.');
    await sendPasswordResetEmail(auth, email.trim(), {
      url: getContinueUrl('/login'),
    });
  }, []);

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user && user.emailVerified),
      isUnverified: Boolean(user && !user.emailVerified),
      isFirebaseConfigured,
      useEmulators,
      login,
      register,
      resendVerificationEmail,
      refreshVerificationStatus,
      resetPassword,
      logout,
    }),
    [
      user,
      loading,
      login,
      register,
      resendVerificationEmail,
      refreshVerificationStatus,
      resetPassword,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  }
  return ctx;
}
