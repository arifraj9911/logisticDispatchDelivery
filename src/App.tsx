import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { FullScreenLoader } from '@/components/FullScreenLoader';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { APP_ROUTES, getDefaultRouteForRole } from '@/constants/auth';
import { subscribeToAuthChanges } from '@/services/authService';
import { setAuthUser } from '@/store/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAuthState } from '@/store/selectors';
import { fetchInitialShipments } from '@/store/shipmentsSlice';

const LoginPage = lazy(() => import('@/pages/LoginPage'));
const WorkspacePage = lazy(() => import('@/pages/WorkspacePage'));
const AdminPage = lazy(() => import('@/pages/AdminPage'));

function RootRedirect() {
  const { user, isInitialized } = useAppSelector(selectAuthState);

  if (!isInitialized) {
    return <FullScreenLoader message="Checking authentication session…" />;
  }

  return (
    <Navigate to={user ? getDefaultRouteForRole(user.role) : APP_ROUTES.LOGIN} replace />
  );
}

function AppBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((authUser) => {
      dispatch(setAuthUser(authUser));
    });

    void dispatch(fetchInitialShipments());

    return unsubscribe;
  }, [dispatch]);

  return (
    <Suspense fallback={<FullScreenLoader message="Loading workspace…" />}>
      <Routes>
        <Route path={APP_ROUTES.LOGIN} element={<LoginPage />} />
        <Route
          path={APP_ROUTES.WORKSPACE}
          element={
            <ProtectedRoute allowedRole="user">
              <WorkspacePage />
            </ProtectedRoute>
          }
        />
        <Route
          path={APP_ROUTES.ADMIN}
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<RootRedirect />} />
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </Suspense>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppBootstrap />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
