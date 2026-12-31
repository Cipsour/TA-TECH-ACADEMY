import React, { Suspense, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteActionsProvider, useSiteActions } from './context/SiteActions';
import { FloatingZalo } from './components/FloatingZalo';
import { LoginModal } from './components/LoginModal';
import { ZaloToast } from './components/ZaloToast';
import { SiteDialogs } from './components/dialogs/SiteDialogs';
import { HomePage } from './components/home/HomePage';
import { PublicShell } from './components/layout/PublicShell';
import { AreaPage, Loading } from './components/learn/AreaPages';
import { ErrorBoundary } from './components/learn/ErrorBoundary';
import { NotFoundPage } from './components/learn/NotFoundPage';
import { lazyPage } from './components/learn/lazyPage';
import { parseRoute, usePathname, type Route } from './lib/router';

const TracksPage = lazyPage(() => import('./components/learn/TracksPage').then((m) => m.TracksPage));
const TrackPage = lazyPage(() => import('./components/learn/TrackPage').then((m) => m.TrackPage));
const DocsPage = lazyPage(() => import('./components/learn/DocsPage').then((m) => m.DocsPage));
const DocPage = lazyPage(() => import('./components/learn/DocPage').then((m) => m.DocPage));
const LearnOnlinePage = lazyPage(() => import('./components/learn/LearnOnlinePage').then((m) => m.LearnOnlinePage));
const CareersPage = lazyPage(() => import('./components/learn/CareersPage').then((m) => m.CareersPage));

const AiLibraryPage = lazyPage(() => import('./components/ai/AiLibraryPage').then((m) => m.AiLibraryPage));
const AiLessonPage = lazyPage(() => import('./components/ai/AiLessonPage').then((m) => m.AiLessonPage));
const PracticePage = lazyPage(() => import('./components/practice/PracticePage').then((m) => m.PracticePage));
const PracticeLessonPage = lazyPage(() => import('./components/practice/PracticeLessonPage').then((m) => m.PracticeLessonPage));
const GameCoursePage = lazyPage(() => import('./components/course/GameCoursePage').then((m) => m.GameCoursePage));
const CaseStudyPage = lazyPage(() => import('./components/case-study/CaseStudyPage').then((m) => m.CaseStudyPage));
const PrivacyPage = lazyPage(() => import('./components/learn/PrivacyPage').then((m) => m.PrivacyPage));
const ResetPasswordPage = lazyPage(() => import('./components/lms/ResetPasswordPage').then((m) => m.ResetPasswordPage));
const ParentPage = lazyPage(() => import('./components/lms/ParentPage').then((m) => m.ParentPage));

/** Nạp sẵn mã và nội dung của trang đầu tiên TRƯỚC khi React thay HTML tĩnh của máy chủ (xem main.tsx). */
export async function preloadRoute(route: Route): Promise<void> {
  switch (route.page) {
    case 'tracks': return TracksPage.preload();
    case 'track': return TrackPage.preload();
    case 'docs': return DocsPage.preload();
    case 'learn-online': return LearnOnlinePage.preload();
    case 'careers': return CareersPage.preload();
    case 'ai-library': return AiLibraryPage.preload();
    case 'ai-lesson': return AiLessonPage.preload();
    case 'practice': return PracticePage.preload();
    case 'practice-lesson': return PracticeLessonPage.preload();
    case 'game-course': return GameCoursePage.preload();
    case 'case-study': return CaseStudyPage.preload();
    case 'parent': return ParentPage.preload();
    case 'privacy': return PrivacyPage.preload();
    case 'reset-password': return ResetPasswordPage.preload();
    case 'doc':
      await Promise.all([DocPage.preload(), import('./components/learn/DocPage').then((m) => m.preload(route.slug))]);
  }
}

const PublicPage: React.FC<{ route: Route }> = ({ route }) => {
  switch (route.page) {
    case 'home': return <HomePage />;
    case 'tracks': return <TracksPage />;
    case 'track': return <TrackPage slug={route.slug} />;
    case 'docs': return <DocsPage />;
    case 'doc': return <DocPage slug={route.slug} />;
    case 'learn-online': return <LearnOnlinePage />;
    case 'careers': return <CareersPage />;
    case 'ai-library': return <AiLibraryPage />;
    case 'ai-lesson': return <AiLessonPage slug={route.slug} />;
    case 'practice': return <PracticePage />;
    case 'practice-lesson': return <PracticeLessonPage slug={route.slug} />;
    case 'game-course': return <GameCoursePage />;
    case 'case-study': return <CaseStudyPage />;
    case 'parent': return <ParentPage />;
    case 'privacy': return <PrivacyPage />;
    case 'reset-password': return <ResetPasswordPage />;
    default: return <NotFoundPage />;
  }
};

const PublicSite: React.FC<{ route: Route; pageKey: string }> = ({ route, pageKey }) => {
  const { dialog, closeDialog } = useSiteActions();

  // Chuyển trang (kể cả nút Quay lại) thì đóng hộp thoại của trang cũ
  useEffect(() => closeDialog, [pageKey, closeDialog]);

  return (
    <>
      <PublicShell page={route.page}>
        <ErrorBoundary key={pageKey}>
          <Suspense fallback={<Loading />}><PublicPage route={route} /></Suspense>
        </ErrorBoundary>
      </PublicShell>
      <SiteDialogs />
      {/* Trang tài liệu, bài học thử: nút nổi che mất code và kết quả chấm; đã có lời mời ở cuối bài */}
      <FloatingZalo hidden={dialog.kind !== 'none' || route.page === 'doc' || route.page === 'practice-lesson' || route.page === 'reset-password'} />
      <ZaloToast />
    </>
  );
};

const Site: React.FC = () => {
  const { isLoginModalOpen, closeLoginModal } = useAuth();
  const pathname = usePathname();
  const route = parseRoute(pathname);

  // Mở thẳng "/#khoa-hoc": trang do React vẽ nên phải tự cuộn tới section
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink">
      {route.page === 'student' || route.page === 'staff' ? (
        <ErrorBoundary key={route.page}>
          <AreaPage page={route.page} />
        </ErrorBoundary>
      ) : (
        <SiteActionsProvider>
          <PublicSite route={route} pageKey={pathname} />
        </SiteActionsProvider>
      )}
      <LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} />
    </div>
  );
};

export const App: React.FC = () => (
  <AuthProvider>
    <Site />
  </AuthProvider>
);

export default App;
