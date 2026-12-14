import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ChangePasswordInput, CreateClassInput, LoginInput, LoginSlip, MeUser, StudentImportError, StudentImportRow } from '@ta-lms/shared';
import { api } from './api';
import type { ClassDetail, Dashboard } from './types';

export const keys = {
  me: ['me'] as const,
  dashboard: ['dashboard'] as const,
  classes: ['classes'] as const,
  class: (id: string) => ['class', id] as const,
  courses: ['courses'] as const
};

export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: () => api<{ user: MeUser | null }>('/auth/me').then((r) => r.user),
    staleTime: 60_000
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => api<{ user: MeUser }>('/auth/login', { method: 'POST', body: input }),
    onSuccess: ({ user }) => {
      qc.clear();
      qc.setQueryData(keys.me, user);
    }
  });
}

export function useLogout(all = false) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>(all ? '/auth/logout-all' : '/auth/logout', { method: 'POST' }),
    onSettled: () => {
      qc.clear();
      qc.setQueryData(keys.me, null);
    }
  });
}

export function useChangePassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => api<{ ok: true }>('/auth/change-password', { method: 'POST', body: input }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.me })
  });
}

export function useDashboard() {
  return useQuery({ queryKey: keys.dashboard, queryFn: () => api<Dashboard>('/me/dashboard') });
}

export function useClass(id: string) {
  return useQuery({ queryKey: keys.class(id), queryFn: () => api<ClassDetail>(`/classes/${id}`) });
}

export function useCourses() {
  return useQuery({
    queryKey: keys.courses,
    queryFn: () => api<{ items: Array<{ id: string; slug: string; title: string }> }>('/courses').then((r) => r.items)
  });
}

export function useJoinClass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) =>
      api<{ classId: string; name: string; status: 'ACTIVE' | 'PENDING'; alreadyMember: boolean }>('/classes/join', { method: 'POST', body: { code } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.dashboard })
  });
}

export function useCreateClass() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateClassInput) => api<{ id: string; joinCode: string }>('/classes', { method: 'POST', body: input }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.dashboard })
  });
}

export function useDecideEnrollments(classId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { userIds: string[]; decision: 'APPROVE' | 'REJECT' }) =>
      api<{ updated: number }>(`/classes/${classId}/enrollments/decision`, { method: 'POST', body: input }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.class(classId) })
  });
}

export function useResetClassPasswords(classId: string) {
  return useMutation({
    mutationFn: () => api<{ slips: LoginSlip[] }>(`/classes/${classId}/reset-passwords`, { method: 'POST' }).then((r) => r.slips)
  });
}

export function useResetPasswords() {
  return useMutation({
    mutationFn: (userIds: string[]) => api<{ slips: LoginSlip[] }>('/users/reset-passwords', { method: 'POST', body: { userIds } }).then((r) => r.slips)
  });
}

export interface ImportPreview {
  rows: StudentImportRow[];
  errors: StudentImportError[];
  usernames: string[];
}

export function useImportPreview() {
  return useMutation({ mutationFn: (file: File) => api<ImportPreview>('/users/import/preview', { method: 'POST', body: file }) });
}

export function useImportCommit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { rows: Array<Omit<StudentImportRow, 'line'>>; classId?: string; isYoungLearner: boolean; guardianConsent: true }) =>
      api<{ slips: LoginSlip[] }>('/users/import/commit', { method: 'POST', body: input }).then((r) => r.slips),
    onSuccess: () => qc.invalidateQueries()
  });
}
