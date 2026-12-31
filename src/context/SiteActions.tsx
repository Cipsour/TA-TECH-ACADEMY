import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { Audience, CourseId } from '../data/offerings';

/** Trạng thái các hộp thoại trên trang công khai – chỉ 1 hộp thoại mở tại 1 thời điểm. */
export type Dialog =
  | { kind: 'none' }
  | { kind: 'test'; source: string }
  | { kind: 'lead'; course?: string; source: string }
  | { kind: 'course'; courseId: CourseId }
  | { kind: 'hold'; courseId: CourseId; intakeId?: string };

interface SiteActionsValue {
  dialog: Dialog;
  closeDialog: () => void;
  startTest: (source: string) => void;
  openLeadForm: (source: string, course?: string) => void;
  openCourse: (courseId: CourseId) => void;
  /** `intakeId`: đợt khách bấm chọn; bỏ trống = đợt gần nhất */
  holdSeat: (courseId: CourseId, intakeId?: string) => void;
  audience: Audience | 'all';
  /** Chọn nhóm đối tượng rồi cuộn tới danh sách khóa học */
  pickAudience: (a: Audience | 'all', scroll?: boolean) => void;
}

const SiteActionsContext = createContext<SiteActionsValue | null>(null);

export function scrollToId(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export const SiteActionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dialog, setDialog] = useState<Dialog>({ kind: 'none' });
  const [audience, setAudience] = useState<Audience | 'all'>('all');

  const closeDialog = useCallback(() => setDialog({ kind: 'none' }), []);
  const startTest = useCallback((source: string) => setDialog({ kind: 'test', source }), []);
  const openLeadForm = useCallback((source: string, course?: string) => setDialog({ kind: 'lead', source, course }), []);
  const openCourse = useCallback((courseId: CourseId) => setDialog({ kind: 'course', courseId }), []);
  const holdSeat = useCallback((courseId: CourseId, intakeId?: string) => setDialog({ kind: 'hold', courseId, intakeId }), []);
  const pickAudience = useCallback((a: Audience | 'all', scroll = false) => {
    setAudience(a);
    if (scroll) window.setTimeout(() => scrollToId('khoa-hoc'), 0);
  }, []);

  const value = useMemo(
    () => ({ dialog, closeDialog, startTest, openLeadForm, openCourse, holdSeat, audience, pickAudience }),
    [dialog, closeDialog, startTest, openLeadForm, openCourse, holdSeat, audience, pickAudience],
  );
  return <SiteActionsContext.Provider value={value}>{children}</SiteActionsContext.Provider>;
};

export function useSiteActions(): SiteActionsValue {
  const ctx = useContext(SiteActionsContext);
  if (!ctx) throw new Error('useSiteActions phải nằm trong SiteActionsProvider');
  return ctx;
}
