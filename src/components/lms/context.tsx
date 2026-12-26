import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useAuth } from '../../context/AuthContext';
import { createLmsApi, errorMessage, EXPIRED_MESSAGE, type LmsApi } from '../../lib/lms/api';
import { navigate, PATHS } from '../../lib/router';
import type { AuthUser } from '../../types';
import { Button, buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { Loading, Notice } from './parts';

/* ---------- Phiên làm việc ---------- */

const LmsContext = createContext<{ api: LmsApi; user: AuthUser } | null>(null);

export function useLms(): { api: LmsApi; user: AuthUser } {
  const value = useContext(LmsContext);
  if (!value) throw new Error('useLms phải nằm trong LmsGate');
  return value;
}

const GateBox: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <main className="mx-auto max-w-lg px-4 py-16 sm:py-24">
    <h1 className="font-display text-3xl font-semibold leading-tight">{title}</h1>
    <div className="mt-4 space-y-5 text-ink-muted">{children}</div>
  </main>
);

/** Chỉ cho đúng vai trò đi tiếp; xử lý chưa đăng nhập, hết phiên, mất mạng. */
export const LmsGate: React.FC<{ area: 'student' | 'staff'; children: React.ReactNode }> = ({ area, children }) => {
  const { user, token, isLoading, logout, openLoginModal } = useAuth();
  const [expired, setExpired] = useState(false);
  const logoutRef = useRef(logout);
  logoutRef.current = logout;

  useEffect(() => {
    if (user) setExpired(false);
  }, [user]);

  const value = useMemo(() => {
    if (!user) return null;
    const onExpired = () => {
      setExpired(true);
      logoutRef.current();
    };
    return { user, api: createLmsApi({ token, onExpired }) };
  }, [user, token]);

  if (isLoading) return <Loading label="Đang mở lớp học…" />;

  if (!value) {
    if (token) {
      return (
        <GateBox title="Chưa kết nối được máy chủ">
          <p>Kiểm tra mạng rồi tải lại trang. Bạn không cần đăng nhập lại.</p>
          <Button onClick={() => window.location.reload()}>Tải lại trang</Button>
        </GateBox>
      );
    }
    return (
      <GateBox title={area === 'student' ? 'Khu học viên' : 'Quản lý lớp học'}>
        {expired ? (
          <Notice tone="error">{EXPIRED_MESSAGE} Phần chữ, code và link đang làm dở vẫn được lưu nháp trên máy này.</Notice>
        ) : (
          <p>{area === 'student' ? 'Đăng nhập để vào lớp, xem bài tập và nộp bài. Thầy cấp tài khoản khi bạn vào lớp.' : 'Đăng nhập bằng tài khoản của thầy để chấm bài và quản lý lớp.'}</p>
        )}
        <Button onClick={() => openLoginModal(area === 'student' ? 'STUDENT' : 'ADMIN')}>Đăng nhập</Button>
      </GateBox>
    );
  }

  const isStudent = value.user.role === 'STUDENT';
  if (isStudent !== (area === 'student')) {
    return (
      <GateBox title={isStudent ? 'Trang này dành cho thầy' : 'Trang này dành cho học viên'}>
        <p>{isStudent ? 'Bài tập và lớp học của bạn nằm ở khu học viên.' : 'Tài khoản đang dùng là tài khoản của thầy. Chấm bài và quản lý lớp ở trang quản trị.'}</p>
        <Link href={isStudent ? PATHS.student : PATHS.staff} className={buttonClass('primary')}>
          {isStudent ? 'Vào khu học viên' : 'Vào trang quản trị'}
        </Link>
      </GateBox>
    );
  }

  return (
    <LmsContext.Provider key={value.user.id} value={value}>
      {children}
    </LmsContext.Provider>
  );
};

/* ---------- Tải dữ liệu và thao tác ---------- */

export interface Loaded<T> {
  data: T | undefined;
  error: string;
  loading: boolean;
  reload: () => void;
}

/** Tải dữ liệu theo `key`; giữ dữ liệu cũ khi tải lại, bỏ kết quả của lần tải đã lỗi thời. */
export function useLoad<T>(key: string, load: () => Promise<T>): Loaded<T> {
  const [state, setState] = useState<{ key: string; data?: T; error: string; loading: boolean }>({ key, error: '', loading: true });
  const [tick, setTick] = useState(0);
  const loadRef = useRef(load);
  loadRef.current = load;

  useEffect(() => {
    let stale = false;
    setState((s) => (s.key === key ? { ...s, error: '', loading: true } : { key, error: '', loading: true }));
    loadRef.current().then(
      (data) => !stale && setState({ key, data, error: '', loading: false }),
      (err: unknown) => !stale && setState((s) => ({ ...s, error: errorMessage(err), loading: false })),
    );
    return () => {
      stale = true;
    };
  }, [key, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const current = state.key === key;
  return { data: current ? state.data : undefined, error: current ? state.error : '', loading: current ? state.loading : true, reload };
}

/** Chạy một thao tác ghi: chặn bấm 2 lần, giữ câu lỗi để hiển thị. Trả undefined nếu lỗi hoặc đang chạy. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);

  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<{ value: T } | undefined> => {
    if (running.current) return undefined;
    running.current = true;
    setBusy(true);
    setError('');
    try {
      return { value: await fn() };
    } catch (err) {
      setError(errorMessage(err));
      return undefined;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);

  return { busy, error, setError, run };
}

/* ---------- Vị trí trong khu LMS nằm trên URL (?lop=…&bai=…) để nút Quay lại của trình duyệt dùng được ---------- */

function subscribe(cb: () => void): () => void {
  window.addEventListener('popstate', cb);
  window.addEventListener('ta:navigate', cb);
  return () => {
    window.removeEventListener('popstate', cb);
    window.removeEventListener('ta:navigate', cb);
  };
}

export function usePlace(): { get: (name: string) => string; go: (params: Record<string, string>, replace?: boolean) => void } {
  const search = useSyncExternalStore(subscribe, () => window.location.search);
  return useMemo(() => {
    const params = new URLSearchParams(search);
    return {
      get: (name: string) => params.get(name) ?? '',
      go: (next: Record<string, string>, replace = false) => {
        const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v)).toString();
        navigate(window.location.pathname + (qs ? `?${qs}` : ''), { replace });
      },
    };
  }, [search]);
}
