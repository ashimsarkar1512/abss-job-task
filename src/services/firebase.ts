import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import type { AuthUser, UserRole } from '../types/auth';
import { loadDriverProfile, saveDriverProfile } from './storage';

export const DEMO_ACCOUNTS = {
  adminEmail: (import.meta.env.VITE_ADMIN_EMAIL || 'admin@dispatch.demo').trim().toLowerCase(),
  driverEmail: (import.meta.env.VITE_DRIVER_EMAIL || 'driver@dispatch.demo').trim().toLowerCase(),
  driverFallbackId: 'driver-demo-uid',
};

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

function isValidEnvValue(value: string): boolean {
  return Boolean(value) && !value.startsWith('your_');
}

export const isFirebaseConfigured: boolean =
  isValidEnvValue(firebaseConfig.apiKey) &&
  isValidEnvValue(firebaseConfig.authDomain) &&
  isValidEnvValue(firebaseConfig.projectId) &&
  isValidEnvValue(firebaseConfig.appId);

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;

export function getFirebaseAuth(): Auth | null {
  if (!isFirebaseConfigured) {
    return null;
  }

  if (!firebaseApp) {
    firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }

  if (!firebaseAuth) {
    firebaseAuth = getAuth(firebaseApp);
    void setPersistence(firebaseAuth, browserLocalPersistence).catch(() => {
      // Persistence may fail in restricted private browsing modes; Firebase falls back safely.
    });
  }

  return firebaseAuth;
}

export function resolveUserRole(email: string | null | undefined): UserRole {
  const normalized = (email || '').trim().toLowerCase();
  if (normalized === DEMO_ACCOUNTS.adminEmail || normalized.startsWith('admin@')) {
    return 'admin';
  }
  return 'user';
}

export function mapFirebaseUser(user: User): AuthUser {
  const email = user.email || '';
  const role = resolveUserRole(email);
  const displayName =
    user.displayName || (role === 'admin' ? 'Dispatch Manager' : 'Delivery Driver');

  if (role === 'user') {
    saveDriverProfile({ uid: user.uid, email });
  }

  return {
    uid: user.uid,
    email,
    displayName,
    role,
  };
}

export function resolveActiveDriverId(): string {
  const envDriverUid = import.meta.env.VITE_DRIVER_UID?.trim();
  if (envDriverUid) {
    return envDriverUid;
  }
  const storedDriver = loadDriverProfile();
  if (storedDriver?.uid) {
    return storedDriver.uid;
  }
  return DEMO_ACCOUNTS.driverFallbackId;
}

export function formatFirebaseAuthError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code: unknown }).code);
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please verify your Firebase demo account credentials.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/user-disabled':
        return 'This account has been disabled in Firebase Authentication.';
      case 'auth/too-many-requests':
        return 'Too many failed sign-in attempts. Please wait a moment before retrying.';
      case 'auth/network-request-failed':
        return 'Network error while contacting Firebase Authentication. Check your connection.';
      case 'auth/operation-not-allowed':
        return 'Email/Password sign-in is not enabled in Firebase Authentication Console.';
      case 'auth/unauthorized-domain':
        return 'This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.';
      case 'auth/invalid-api-key':
        return 'Invalid Firebase API key in environment configuration (.env).';
      default:
        break;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Authentication failed. Please try again.';
}

export async function loginWithFirebaseEmailPassword(
  email: string,
  password: string,
): Promise<AuthUser> {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env and provide valid VITE_FIREBASE_* keys.',
    );
  }
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  return mapFirebaseUser(credential.user);
}

export async function logoutFromFirebase(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return;
  }
  await signOut(auth);
}

export function subscribeToFirebaseAuth(
  callback: (user: AuthUser | null) => void,
): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => undefined;
  }

  return onAuthStateChanged(auth, (firebaseUser) => {
    if (!firebaseUser) {
      callback(null);
      return;
    }
    callback(mapFirebaseUser(firebaseUser));
  });
}
