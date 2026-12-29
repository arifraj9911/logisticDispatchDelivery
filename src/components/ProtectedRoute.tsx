import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { FullScreenLoader } from '@/components/FullScreenLoader';
import { APP_ROUTES, getDefaultRouteForRole } from '@/constants/auth';
import { useAppSelector } from '@/store/hooks';
import { selectAuthState } from '@/store/selectors';
import type { UserRole } from '@/types/auth';

interface ProtectedRouteProps {
  allowedRole?: UserRole;
  children?: ReactNode;
}

/**
 * Waits for Firebase auth initialization before enforcing authentication and
 * strict role-based redirects between `/admin` and `/workspace`.
 */
export function ProtectedRoute({ allowedRole, children }: ProtectedRouteProps) {
  const { user, isInitialized } = useAppSelector(selectAuthState);

  if (!isInitialized) {
    return <FullScreenLoader message="Checking authentication session…" />;
  }

  if (!user) {
    return <Navigate to={APP_ROUTES.LOGIN} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
