import { FirebaseError } from 'firebase/app';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { auth, getFirebaseAuth, isFirebaseConfigured, missingFirebaseEnvKeys } from '@/config/firebase';
import { resolveUserRole } from '@/constants/auth';
import type { AuthUser } from '@/types/auth';

export function mapFirebaseUserToAuthUser(user: User): AuthUser {
  const email = user.email ?? '';
  return {
    uid: user.uid,
    email,
    role: resolveUserRole(email),
  };
}

export function mapFirebaseAuthError(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please check your credentials and try again.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/user-disabled':
        return 'This account has been disabled. Contact your dispatch administrator.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Network error. Please verify your internet connection and try again.';
      case 'auth/operation-not-allowed':
        return 'Email/Password sign-in is not enabled in your Firebase project.';
      case 'auth/configuration-not-found':
        return 'Firebase Authentication is not configured yet for this project.';
      default:
        return error.message || 'Authentication failed. Please try again.';
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected authentication error occurred.';
}

export function getFirebaseConfigurationError(): string | null {
  if (isFirebaseConfigured) {
    return null;
  }
  return `Firebase is not configured. Please update .env with: ${missingFirebaseEnvKeys.join(', ')}.`;
}

export async function signInWithEmail(email: string, password: string): Promise<AuthUser> {
  const firebaseAuth = getFirebaseAuth();
  const credential = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
  return mapFirebaseUserToAuthUser(credential.user);
}

export async function signOutCurrentUser(): Promise<void> {
  if (!auth) {
    return;
  }
  await signOut(auth);
}

export function subscribeToAuthChanges(onChange: (user: AuthUser | null) => void): Unsubscribe {
  if (!auth) {
    onChange(null);
    return () => undefined;
  }

  return onAuthStateChanged(auth, (firebaseUser) => {
    onChange(firebaseUser ? mapFirebaseUserToAuthUser(firebaseUser) : null);
  });
}
