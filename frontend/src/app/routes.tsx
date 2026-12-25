import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { Skeleton } from '@/shared/ui/Skeleton';
import { ROUTES } from '@/shared/config/routes';

const OrdersPage = lazy(() =>
  import('@/pages/OrdersPage').then((module) => ({
    default: module.OrdersPage,
  })),
);
const SavedPage = lazy(() => import('@/pages/SavedPage'));
const OrderDetailPage = lazy(() =>
  import('@/pages/OrderDetailPage').then((module) => ({
    default: module.OrderDetailPage,
  })),
);
const ProfilesPage = lazy(() =>
  import('@/pages/ProfilesPage').then((module) => ({
    default: module.ProfilesPage,
  })),
);
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((module) => ({
    default: module.ProfilePage,
  })),
);
const MapPage = lazy(() =>
  import('@/pages/MapPage').then((module) => ({
    default: module.MapPage,
  })),
);
const OrderEditorPage = lazy(() => import('@/pages/OrderEditorPage'));
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((module) => ({
    default: module.SettingsPage,
  })),
);
const ActivityPage = lazy(() =>
  import('@/pages/ActivityPage').then((module) => ({
    default: module.ActivityPage,
  })),
);
const LoginPage = lazy(() =>
  import('@/pages/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
);

function RouteFallback() {
  return (
    <div
      className='mx-auto max-w-3xl space-y-4 py-4'
      role='status'
      aria-label='Загрузка страницы'
    >
      <Skeleton className='h-8 w-1/3' />
      <Skeleton className='h-36 w-full rounded-3xl' />
      <Skeleton className='h-24 w-full' />
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route
          path={ROUTES.home}
          element={<Navigate to={ROUTES.orders} replace />}
        />
        <Route path={ROUTES.orders} element={<OrdersPage />} />
        <Route path={ROUTES.saved} element={<SavedPage />} />
        <Route path={ROUTES.profiles} element={<ProfilesPage />} />
        <Route path={ROUTES.map} element={<MapPage />} />
        <Route path={ROUTES.orderPattern} element={<OrderDetailPage />} />
        <Route
          path={ROUTES.profilePattern}
          element={
            <RequireAuth>
              <ProfilePage />
            </RequireAuth>
          }
        />
        {[ROUTES.create, ROUTES.editOrderPattern].map((path) => (
          <Route
            key={path}
            path={path}
            element={
              <RequireAuth>
                <OrderEditorPage />
              </RequireAuth>
            }
          />
        ))}
        <Route
          path={ROUTES.settings}
          element={
            <RequireAuth>
              <SettingsPage />
            </RequireAuth>
          }
        />
        <Route
          path={ROUTES.activity}
          element={
            <RequireAuth>
              <ActivityPage />
            </RequireAuth>
          }
        />
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route path='*' element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
