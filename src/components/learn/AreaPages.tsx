import React, { Suspense, useEffect, useRef, useState } from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../hooks/useTheme';
import { PATHS, navigate } from '../../lib/router';
import { BrandMark } from '../layout/BrandMark';
import { Button, buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { ThemeToggle } from '../ui/ThemeToggle';
import { usePage } from './head';
import { lazyPage } from './lazyPage';
import { STAFF_META, STUDENT_META } from './meta';

export const LmsPortal = lazyPage(() => import('../LmsPortal').then((m) => m.LmsPortal));
export const StaffLms = lazyPage(() => import('../lms/StaffLms').then((m) => m.StaffLms));
const AdminCrm = lazyPage(() => import('../AdminCrm').then((m) => m.AdminCrm as React.FC));

const AreaBar: React.FC<{ label: string }> = ({ label }) => {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const leave = () => {
    navigate(PATHS.home);
    logout();
  };
  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-paper/90 backdrop-blur-md no-print">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 h-16 flex items-center gap-3">
        <Link href={PATHS.home} aria-label="Về trang chủ" className="flex min-h-11 min-w-11 items-center gap-2.5 shrink-0"><BrandMark /></Link>
        <div className="min-w-0">
          <p className="font-semibold leading-tight text-ink">{label}</p>
          {user && <p className="hidden sm:block truncate text-base leading-tight text-ink-muted">{user.name}</p>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle theme={theme} onToggle={toggle} />
          {user && (
            <button type="button" onClick={leave} aria-label="Đăng xuất" className={`${buttonClass('outline', 'md')} !min-h-11 !px-3`}>
              <LogOut className="w-5 h-5" aria-hidden="true" /> <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

const Notice: React.FC<{ title: string; text: string; children: React.ReactNode }> = ({ title, text, children }) => (
  <main className="mx-auto max-w-[560px] px-4 py-16 sm:py-24">
    <h1 className="font-display text-[2rem] leading-tight font-semibold text-ink">{title}</h1>
    <p className="mt-3 mb-6 text-lg text-ink-muted">{text}</p>
    <div className="flex flex-col sm:flex-row gap-3">{children}</div>
  </main>
);

const LoginPrompt: React.FC<{ target: 'STUDENT' | 'ADMIN' }> = ({ target }) => {
  const { openLoginModal, closeLoginModal } = useAuth();
  useEffect(() => {
    openLoginModal(target);
    return closeLoginModal; // bấm Quay lại khi hộp đang mở thì đóng theo
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ mở 1 lần khi vào trang
  }, []);
  return (
    <Notice
      title="Đăng nhập để tiếp tục"
      text={target === 'STUDENT' ? 'Thầy cấp tài khoản sau khi em vào lớp. Quên mật khẩu thì bấm "Quên mật khẩu" trong hộp đăng nhập.' : 'Khu này dành cho giáo viên.'}
    >
      <Button onClick={() => openLoginModal(target)}>Mở hộp đăng nhập</Button>
      <Link href={PATHS.home} className={buttonClass('outline')}>Về trang chủ</Link>
    </Notice>
  );
};

const Redirect: React.FC<{ to: string }> = ({ to }) => {
  useEffect(() => navigate(to, { replace: true }), [to]);
  return null;
};

export const Loading: React.FC<{ text?: string }> = ({ text = 'Đang tải…' }) => (
  <p role="status" className="mx-auto max-w-[1160px] px-4 sm:px-6 py-16 min-h-[60vh] text-lg text-ink-muted">{text}</p>
);

/** Khu cần đăng nhập. Vai trò quyết định trang: học viên → /hoc-vien, giáo viên và quản trị → /quan-tri. */
export const AreaPage: React.FC<{ page: 'student' | 'staff' }> = ({ page }) => {
  usePage(page === 'student' ? STUDENT_META : STAFF_META);
  const { user, token, isLoading } = useAuth();
  // Hết phiên giữa chừng: giữ khu học đang mở để LmsGate báo "hết phiên, bản nháp vẫn còn" thay vì đổi màn hình
  const lastUser = useRef(user);
  if (user) lastUser.current = user;
  const shown = user ?? lastUser.current;
  const isStudent = shown?.role === 'STUDENT';

  let content: React.ReactNode;
  if (isLoading) content = <Loading text="Đang kiểm tra phiên đăng nhập…" />;
  else if (!shown && token)
    content = (
      <Notice title="Chưa kết nối được máy chủ" text="Phiên đăng nhập của bạn vẫn còn. Kiểm tra mạng rồi tải lại trang.">
        <Button onClick={() => window.location.reload()}>Tải lại trang</Button>
      </Notice>
    );
  else if (!shown) content = <LoginPrompt target={page === 'student' ? 'STUDENT' : 'ADMIN'} />;
  else if (page === 'student' && !isStudent) content = <Redirect to={PATHS.staff} />;
  else if (page === 'staff' && isStudent) content = <Redirect to={PATHS.student} />;
  else content = page === 'student' ? <LmsPortal /> : <StaffArea isAdmin={shown.role === 'ADMIN'} />;

  return (
    <>
      <AreaBar label={page === 'student' ? 'Khu học viên' : 'Quản trị'} />
      <Suspense fallback={<Loading />}>{content}</Suspense>
    </>
  );
};

type StaffTab = 'classes' | 'leads';
const TABS: readonly { id: StaffTab; label: string }[] = [
  { id: 'classes', label: 'Lớp học & bài tập' },
  { id: 'leads', label: 'Tuyển sinh' },
];

const StaffArea: React.FC<{ isAdmin: boolean }> = ({ isAdmin }) => {
  const [tab, setTab] = useState<StaffTab>(() => (new URLSearchParams(window.location.search).get('khu') === 'tuyen-sinh' ? 'leads' : 'classes'));
  const pick = (t: StaffTab) => {
    setTab(t);
    window.history.replaceState(null, '', PATHS.staff + (t === 'leads' ? '?khu=tuyen-sinh' : ''));
  };
  return (
    <>
      {isAdmin && <div role="group" aria-label="Khu quản trị" className="mx-auto max-w-[1160px] px-4 sm:px-6 pt-4 flex gap-1 border-b border-rule">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => pick(t.id)}
            className={`min-h-12 px-3 sm:px-4 -mb-px border-b-[3px] text-base font-semibold cursor-pointer ${tab === t.id ? 'border-accent text-ink' : 'border-transparent text-ink-muted hover:text-ink'}`}
          >
            {t.label}
          </button>
        ))}
      </div>}
      <Suspense fallback={<Loading />}>{!isAdmin || tab === 'classes' ? (
        <StaffLms />
      ) : (
        // Bảng tuyển sinh cũ chỉ có giao diện tối: giữ trong khung riêng
        <div className="mx-auto max-w-[1160px] sm:px-6 sm:py-6">
          <div className="overflow-hidden bg-slate-950 text-slate-100 sm:rounded-[20px]" style={{ colorScheme: 'dark' }}><AdminCrm /></div>
        </div>
      )}</Suspense>
    </>
  );
};
