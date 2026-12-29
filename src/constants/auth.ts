import type { UserRole } from '@/types/auth';

export const APP_ROUTES = {
  LOGIN: '/login',
  WORKSPACE: '/workspace',
  ADMIN: '/admin',
} as const;

export const DEMO_ACCOUNTS = {
  ADMIN_EMAIL: 'admin@dispatch.demo',
  DRIVER_EMAIL: 'driver@dispatch.demo',
} as const;

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin: Dispatch Manager',
  user: 'Normal User: Delivery Driver',
};

export function resolveUserRole(email: string): UserRole {
  return email.trim().toLowerCase() === DEMO_ACCOUNTS.ADMIN_EMAIL ? 'admin' : 'user';
}

export function getDefaultRouteForRole(role: UserRole): string {
  return role === 'admin' ? APP_ROUTES.ADMIN : APP_ROUTES.WORKSPACE;
}
