import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from 'react-router';
import { AppShell } from './components/AppShell';
import { Spinner } from './components/ui';
import { RequireAuth } from './features/auth/RequireAuth';
import { LoginPage } from './features/auth/LoginPage';
import { ChangePasswordPage } from './features/auth/ChangePasswordPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { PrivacyPage } from './features/legal/PrivacyPage';
import { t } from './i18n';

// Trang chỉ GV dùng → tách bundle để HS tải ít JS hơn (JS ban đầu ≤ 200 KB gzip).
const ClassPage = lazy(() => import('./features/classes/ClassPage').then((m) => ({ default: m.ClassPage })));
const CreateClassPage = lazy(() => import('./features/classes/CreateClassPage').then((m) => ({ default: m.CreateClassPage })));
const JoinByLinkPage = lazy(() => import('./features/classes/JoinByLinkPage').then((m) => ({ default: m.JoinByLinkPage })));
const ImportStudentsPage = lazy(() => import('./features/accounts/ImportStudentsPage').then((m) => ({ default: m.ImportStudentsPage })));
const AssignmentsPage = lazy(() => import('./features/assignments/AssignmentsPage').then((m) => ({ default: m.AssignmentsPage })));
const TargetPage = lazy(() => import('./features/assignments/TargetPage').then((m) => ({ default: m.TargetPage })));
const OpenSpacePage = lazy(() => import('./features/assignments/OpenSpacePage').then((m) => ({ default: m.OpenSpacePage })));
const NotificationsPage = lazy(() => import('./features/notifications/NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
const MyGradesPage = lazy(() => import('./features/grading/MyGradesPage').then((m) => ({ default: m.MyGradesPage })));
const CoursePage = lazy(() => import('./features/learning/CoursePage').then((m) => ({ default: m.CoursePage })));
const LessonPage = lazy(() => import('./features/learning/LessonPage').then((m) => ({ default: m.LessonPage })));
const CreateAssignmentPage = lazy(() => import('./features/assignments/CreateAssignmentPage').then((m) => ({ default: m.CreateAssignmentPage })));
const SubmissionsPage = lazy(() => import('./features/grading/SubmissionsPage').then((m) => ({ default: m.SubmissionsPage })));
const GradingPage = lazy(() => import('./features/grading/GradingPage').then((m) => ({ default: m.GradingPage })));
const GradebookPage = lazy(() => import('./features/grading/GradebookPage').then((m) => ({ default: m.GradebookPage })));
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
  { path: '/quyen-rieng-tu', element: <PrivacyPage /> },
  {
    element: <Protected />,
    children: [
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/doi-mat-khau', element: <ChangePasswordPage /> },
      { path: '/lop/tao-moi', element: <RequireAuth roles={['ADMIN']}><CreateClassPage /></RequireAuth> },
      { path: '/lop/:id', element: <ClassPage /> },
      { path: '/lop/:id/bang-diem', element: <GradebookPage /> },
      { path: '/khoa/:id', element: <CoursePage /> },
      { path: '/bai-hoc/:id', element: <LessonPage /> },
      { path: '/bai-tap', element: <AssignmentsPage /> },
      { path: '/bai-tap/tao-moi', element: <RequireAuth roles={['ADMIN']}><CreateAssignmentPage /></RequireAuth> },
      { path: '/bai-tap/:id', element: <TargetPage /> },
      { path: '/bai-tap/:id/nop', element: <SubmissionsPage /> },
      { path: '/bai-tap/:id/cham/:studentId', element: <GradingPage /> },
      { path: '/bai-mo', element: <OpenSpacePage /> },
      { path: '/diem-cua-em', element: <MyGradesPage /> },
      { path: '/thong-bao', element: <NotificationsPage /> },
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
