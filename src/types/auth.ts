export type UserRole = 'admin' | 'user';

export interface AuthUser {
  uid: string;
  email: string;
  role: UserRole;
}

export interface AuthState {
  user: AuthUser | null;
  isInitialized: boolean;
  loading: boolean;
  error: string | null;
}
