import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

export const useEmulators = import.meta.env.VITE_USE_EMULATORS === 'true';

const envConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

export const isFirebaseConfigured = Boolean(
  useEmulators || (envConfig.apiKey && envConfig.authDomain && envConfig.projectId && envConfig.appId)
);

const resolvedConfig = useEmulators
  ? {
      apiKey: envConfig.apiKey || 'demo-hmfk-local-api-key',
      authDomain: envConfig.authDomain || 'demo-hmfk-local.firebaseapp.com',
      projectId: envConfig.projectId || 'demo-hmfk-local',
      storageBucket: envConfig.storageBucket || 'demo-hmfk-local.appspot.com',
      messagingSenderId: envConfig.messagingSenderId || '123456789012',
      appId: envConfig.appId || '1:123456789012:web:demohmfklocal',
    }
  : envConfig;

let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(resolvedConfig);
  auth = getAuth(app);
  auth.languageCode = 'es';
  db = getFirestore(app);

  if (useEmulators && !globalThis.__HMFK_EMULATORS_CONNECTED__) {
    const authUrl = import.meta.env.VITE_AUTH_EMULATOR_URL || 'http://127.0.0.1:9199';
    const firestoreHost = import.meta.env.VITE_FIRESTORE_EMULATOR_HOST || '127.0.0.1';
    const firestorePort = Number(import.meta.env.VITE_FIRESTORE_EMULATOR_PORT || 8180);

    connectAuthEmulator(auth, authUrl, { disableWarnings: true });
    connectFirestoreEmulator(db, firestoreHost, firestorePort);
    globalThis.__HMFK_EMULATORS_CONNECTED__ = true;
  }
}

export { app, auth, db };
