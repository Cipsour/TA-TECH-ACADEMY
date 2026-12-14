import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router';
import { AppShell } from './components/AppShell';
import { Spinner } from './components/ui';
import { RequireAuth } from './features/auth/RequireAuth';
import { LoginPage } from './features/auth/LoginPage';
import { ChangePasswordPage } from './features/auth/ChangePasswordPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { t } from './i18n';

// Trang chỉ GV dùng → tách bundle để HS tải ít JS hơn (JS ban đầu ≤ 200 KB gzip).
const ClassPage = lazy(() => import('./features/classes/ClassPage').then((m) => ({ default: m.ClassPage })));
const CreateClassPage = lazy(() => import('./features/classes/CreateClassPage').then((m) => ({ default: m.CreateClassPage })));
const JoinByLinkPage = lazy(() => import('./features/classes/JoinByLinkPage').then((m) => ({ default: m.JoinByLinkPage })));
const ImportStudentsPage = lazy(() => import('./features/accounts/ImportStudentsPage').then((m) => ({ default: m.ImportStudentsPage })));
const LoginSlipsPage = lazy(() => import('./features/accounts/LoginSlipsPage').then((m) => ({ default: m.LoginSlipsPage })));

function Protected() {
  return (
    <RequireAuth>
      <AppShell>
        <Suspense fallback={<Spinner label={t('common.loading')} />}>
          <Outlet />
        </Suspense>
      </AppShell>
    </RequireAuth>
  );
}

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <Protected />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/doi-mat-khau', element: <ChangePasswordPage /> },
      { path: '/lop/tao-moi', element: <RequireAuth roles={['ADMIN']}><CreateClassPage /></RequireAuth> },
      { path: '/lop/:id', element: <ClassPage /> },
      { path: '/vao-lop/:code', element: <JoinByLinkPage /> },
      { path: '/hoc-sinh/them', element: <RequireAuth roles={['ADMIN']}><ImportStudentsPage /></RequireAuth> },
      { path: '/phieu-dang-nhap', element: <RequireAuth roles={['ADMIN']}><LoginSlipsPage /></RequireAuth> }
    ]
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> }
]);

export function App() {
  return <RouterProvider router={router} />;
}
