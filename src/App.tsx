import React, { useEffect, useState } from 'react';
import { ArrowLeft, LogOut } from 'lucide-react';
import { UserRole } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteActionsProvider, useSiteActions } from './context/SiteActions';
import { SiteHeader } from './components/layout/SiteHeader';
import { SiteFooter } from './components/layout/SiteFooter';
import { HeroSection } from './components/home/HeroSection';
import { CoursesSection } from './components/home/CoursesSection';
import { ScheduleSection } from './components/home/ScheduleSection';
import { HowItWorks } from './components/home/HowItWorks';
import { ThcsRoadmap } from './components/home/ThcsRoadmap';
import { TeacherSection } from './components/home/TeacherSection';
import { FaqSection } from './components/home/FaqSection';
import { FinalCta } from './components/home/FinalCta';
import { StudentProjects } from './components/StudentProjects';
import { SiteDialogs } from './components/dialogs/SiteDialogs';
import { FloatingZalo } from './components/FloatingZalo';
import { ZaloToast } from './components/ZaloToast';
import { LmsPortal } from './components/LmsPortal';
import { AdminCrm } from './components/AdminCrm';
import { LoginModal } from './components/LoginModal';
import { GameCoursePage } from './pages/GameCoursePage';
import { WorseAndWorseCaseStudy } from './pages/WorseAndWorseCaseStudy';
import { usePathname } from './lib/usePathname';
import { matchRoute, HOME_META } from './lib/seo';
import { applyClientMeta } from './lib/clientSeo';

/** Trang công khai: 1 trang, 1 hành động chính (test 3 phút), Zalo là kênh phụ. */
const PublicSite: React.FC<{ onStudentArea: () => void; onAdminArea: () => void; overlayOpen: boolean }> = ({
  onStudentArea,
  onAdminArea,
  overlayOpen,
}) => {
  const { dialog } = useSiteActions();
  return (
    <>
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-card focus:text-ink focus:px-4 focus:py-2 focus:font-bold">
        Bỏ qua tới nội dung
      </a>
      <SiteHeader />
      <main id="noi-dung">
        <HeroSection />
        <CoursesSection />
        <ScheduleSection />
        <HowItWorks />
        <ThcsRoadmap />
        <StudentProjects />
        <TeacherSection />
        <FaqSection />
        <FinalCta />
      </main>
      <SiteFooter onStudentArea={onStudentArea} onAdminArea={onAdminArea} />
      <SiteDialogs />
      <FloatingZalo hidden={dialog.kind !== 'none' || overlayOpen} />
      <ZaloToast />
    </>
  );
};

/** Thanh trên cùng cho khu học viên/quản trị (giao diện tối cũ được giữ nguyên). */
const AreaBar: React.FC<{ label: string; onBack: () => void; onLogout: () => void }> = ({ label, onBack, onLogout }) => (
  <div className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 text-white">
    <div className="mx-auto max-w-7xl px-4 h-14 flex items-center gap-3">
      <button type="button" onClick={onBack} className="min-h-11 flex items-center gap-2 font-semibold hover:text-cyan-300 cursor-pointer">
        <ArrowLeft className="w-5 h-5" /> Trang chủ
      </button>
      <span className="ml-2 text-slate-400">{label}</span>
      <button type="button" onClick={onLogout} className="ml-auto min-h-11 flex items-center gap-2 text-slate-300 hover:text-white cursor-pointer">
        <LogOut className="w-5 h-5" /> Đăng xuất
      </button>
    </div>
  </div>
);

const MainLayout: React.FC = () => {
  const { user, logout, isLoginModalOpen, openLoginModal, closeLoginModal } = useAuth();
  const [role, setRole] = useState<UserRole>('VISITOR');

  // Đăng xuất → về trang công khai
  useEffect(() => {
    if (!user && role !== 'VISITOR') setRole('VISITOR');
  }, [user, role]);

  const goStudent = () => (user ? setRole('STUDENT') : openLoginModal('STUDENT'));
  const goAdmin = () => (user?.role === 'ADMIN' ? setRole('ADMIN') : openLoginModal('ADMIN'));
  const backHome = () => {
    setRole('VISITOR');
    window.scrollTo({ top: 0 });
  };
  const doLogout = () => {
    logout();
    backHome();
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      {role === 'VISITOR' ? (
        <SiteActionsProvider>
          <PublicSite onStudentArea={goStudent} onAdminArea={goAdmin} overlayOpen={isLoginModalOpen} />
        </SiteActionsProvider>
      ) : (
        <div className="min-h-screen bg-slate-950 text-slate-100">
          <AreaBar label={role === 'ADMIN' ? 'Quản trị tuyển sinh' : 'Khu học viên'} onBack={backHome} onLogout={doLogout} />
          {role === 'ADMIN' ? <AdminCrm /> : <LmsPortal />}
        </div>
      )}

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={closeLoginModal}
        onLoginSuccess={(r: 'ADMIN' | 'STUDENT') => setRole(r)}
      />
    </div>
  );
};

/** Trang con công khai (không cần đăng nhập). Còn lại: trang chủ + khu học viên/quản trị. */
const Routes: React.FC = () => {
  const path = usePathname();
  const route = matchRoute(path);
  useEffect(() => {
    if (!route) applyClientMeta(HOME_META);
  }, [route]);
  if (route === 'game-course') return <GameCoursePage />;
  if (route === 'case-study') return <WorseAndWorseCaseStudy />;
  return <MainLayout />;
};

export const App: React.FC = () => (
  <AuthProvider>
    <Routes />
  </AuthProvider>
);

export default App;
