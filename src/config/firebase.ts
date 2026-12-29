import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

const REQUIRED_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

type FirebaseEnvKey = (typeof REQUIRED_ENV_KEYS)[number];

const PLACEHOLDER_PREFIX = 'your_';

function readEnvValue(key: FirebaseEnvKey): string {
  const rawValue = import.meta.env[key];
  return typeof rawValue === 'string' ? rawValue.trim() : '';
}

export const missingFirebaseEnvKeys: FirebaseEnvKey[] = REQUIRED_ENV_KEYS.filter((key) => {
  const value = readEnvValue(key);
  return value.length === 0 || value.startsWith(PLACEHOLDER_PREFIX);
});

export const isFirebaseConfigured = missingFirebaseEnvKeys.length === 0;

const firebaseConfig: FirebaseOptions = {
  apiKey: readEnvValue('VITE_FIREBASE_API_KEY'),
  authDomain: readEnvValue('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: readEnvValue('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: readEnvValue('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: readEnvValue('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: readEnvValue('VITE_FIREBASE_APP_ID'),
};

let initializedApp: FirebaseApp | null = null;
let initializedAuth: Auth | null = null;

if (isFirebaseConfigured) {
  initializedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  initializedAuth = getAuth(initializedApp);
} else if (import.meta.env.DEV) {
  console.warn(
    `[Firebase] Incomplete environment configuration. Copy .env.example to .env and set: ${missingFirebaseEnvKeys.join(', ')}`,
  );
}

export const firebaseApp: FirebaseApp | null = initializedApp;
export const auth: Auth | null = initializedAuth;

/**
 * Returns the initialized Firebase Auth instance or throws a clear error
 * listing any missing Vite environment variables.
 */
export function getFirebaseAuth(): Auth {
  if (!auth) {
    throw new Error(
      `Firebase Auth is not configured. Please define the following variables in your .env file: ${missingFirebaseEnvKeys.join(', ')}`,
    );
  }
  return auth;
}
