import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';

export type SubStatus = 'NOT_SUBMITTED' | 'SUBMITTED' | 'SUBMITTED_LATE' | 'GRADING' | 'RETURNED' | 'REVISION_REQUESTED' | 'RESUBMITTED' | 'MISSING';
export type Scale = 'TEN' | 'HUNDRED' | 'PASS_FAIL';
export type Publish = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED';

export interface AssignmentRow { targetId: string; title: string; className: string | null; scope: string; dueAt: string; status: SubStatus; statusLabel: string; score: number | null; scale: Scale }
export interface DueRow extends AssignmentRow { urgent: boolean }
export interface Rubric { criteria: Array<{ id: string; title: string; levels: Array<{ label: string; points: number; description?: string }> }> }
export interface FileView { id: string; name: string; mime: string; size: number; scan?: string }
export interface Version { id: string; version: number; state: string; submittedAt: string; isLate: boolean; lateDays: number; receiptCode: string; text: string | null; links: string[]; files: FileView[]; comments?: CommentView[] }
export interface CommentView { id: string; body: string; fileId: string | null; lineNo: number | null; author: string; createdAt: string }

export interface TargetDetail {
  id: string; scope: string; role: 'STUDENT' | 'STAFF'; status: Publish; accessCode: string | null; openAt: string; dueAt: string; closeAt: string; gradesLocked: boolean;
  class: { id: string; name: string } | null;
  assignment: {
    id: string; title: string; instructions: string; submissionTypes: Array<'FILE' | 'TEXT' | 'LINK'>; allowedExt: string[]; maxFiles: number; maxFileSizeMb: number; maxTotalSizeMb: number;
    gradingScale: Scale; latePolicy: 'REJECT' | 'ACCEPT_FLAG' | 'PENALTY'; latePenaltyPerDay: number; latePenaltyMax: number; rubric: { id: string; title: string; criteria: Rubric['criteria'] } | null;
  };
  me: null | { status: SubStatus; statusLabel: string; versions: Array<Omit<Version, 'files' | 'text'> & { text: string | null; files: Array<{ id: string; originalName: string; mime: string; sizeBytes: number }> }>; grade: null | { status: string; finalScore: number | null; rawScore: number | null; rubricPicks: Record<string, number> | null; feedback: string; releasedAt: string | null } };
}

export const k = {
  assignments: (f: string) => ['assignments', f] as const,
  target: (id: string) => ['target', id] as const,
  subs: (id: string) => ['subs', id] as const,
  mySub: (id: string) => ['mySub', id] as const,
  student: (id: string, s: string) => ['student', id, s] as const,
  outline: (id: string) => ['outline', id] as const,
  lesson: (id: string) => ['lesson', id] as const,
  notifications: ['notifications'] as const,
  gradebook: (id: string) => ['gradebook', id] as const,
  classTargets: (id: string) => ['classTargets', id] as const
};

export const useAssignments = (filter: string) => useQuery({ queryKey: k.assignments(filter), queryFn: () => api<{ items: AssignmentRow[] }>(`/me/assignments?status=${filter}`).then((r) => r.items) });
export const useTarget = (id: string) => useQuery({ queryKey: k.target(id), queryFn: () => api<TargetDetail>(`/targets/${id}`) });
export const useClassTargets = (classId: string) => useQuery({ queryKey: k.classTargets(classId), queryFn: () => api<{ items: Array<Record<string, unknown> & { targetId: string; title: string; dueAt: string; status: string }> }>(`/classes/${classId}/targets`).then((r) => r.items) });
export const useOpenSpace = () => useQuery({ queryKey: ['open'], queryFn: () => api<{ items: Array<{ targetId: string; title: string; dueAt: string; myStatusLabel: string }> }>('/open-space').then((r) => r.items) });

export function useOpenJoin() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (code: string) => api<{ targetId: string; title: string }>('/open-space/join', { method: 'POST', body: { code } }), onSuccess: () => void qc.invalidateQueries({ queryKey: ['open'] }) });
}

// ---------- Nộp bài ----------
export interface SubmitInput { files: File[]; text: string; links: string[] }

/** PUT file thẳng lên storage bằng URL ký, có tiến trình (fetch chưa hỗ trợ upload progress). */
export function putFile(url: string, file: File, onProgress: (ratio: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`UPLOAD_${xhr.status}`)));
    xhr.onerror = () => reject(new Error('NETWORK'));
    xhr.send(file);
  });
}

export function useSubmit(targetId: string, onProgress: (name: string, ratio: number) => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: SubmitInput) => {
      const fileIds: string[] = [];
      for (const f of input.files) {
        const init = await api<{ fileId: string; uploadUrl: string }>(`/targets/${targetId}/uploads`, { method: 'POST', body: { name: f.name, size: f.size, mime: f.type || 'application/octet-stream' } });
        await putFile(init.uploadUrl, f, (r) => onProgress(f.name, r));
        fileIds.push(init.fileId);
      }
      return api<{ id: string; version: number; receiptCode: string; submittedAt: string; isLate: boolean }>(`/targets/${targetId}/submissions`, { method: 'POST', body: { fileIds, text: input.text || null, links: input.links } });
    },
    onSuccess: () => { void qc.invalidateQueries({ queryKey: k.target(targetId) }); void qc.invalidateQueries({ queryKey: ['assignments'] }); void qc.invalidateQueries({ queryKey: ['dashboard'] }); }
  });
}

export function useWithdraw(targetId: string) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => api<void>(`/submissions/${id}/withdraw`, { method: 'POST' }), onSuccess: () => void qc.invalidateQueries({ queryKey: k.target(targetId) }) });
}

export const fileUrl = (id: string, inline: boolean) => api<{ url: string; name: string; mime: string }>(`/files/${id}/url${inline ? '?inline=1' : ''}`);
export const fileText = (id: string) => api<{ name: string; text: string; truncated: boolean }>(`/files/${id}/text`);

// ---------- Chấm ----------
export interface SubRow { student: { id: string; fullName: string; username: string | null }; status: SubStatus; versions: number; latest: { id: string; version: number; submittedAt: string; isLate: boolean; lateDays: number } | null; grade: { status: string; rawScore: number | null; finalScore: number | null } | null }
export const useSubmissions = (id: string) => useQuery({ queryKey: k.subs(id), queryFn: () => api<{ target: { id: string; title: string; scale: Scale; dueAt: string; classId: string | null }; rows: SubRow[] }>(`/targets/${id}/submissions`) });

export interface StaffStudentView {
  student: { id: string; fullName: string; username: string | null };
  target: { id: string; title: string; scale: Scale; latePolicy: string; dueAt: string; classId: string | null };
  rubric: { id: string; title: string; criteria: Rubric['criteria'] } | null;
  submissions: Array<Version & { comments: CommentView[] }>;
  grade: null | { status: 'DRAFT' | 'RELEASED' | 'REVISION_REQUESTED'; rawScore: number | null; finalScore: number | null; rubricPicks: Record<string, number> | null; feedback: string; gradedVersion: number | null };
}
export const useStudentView = (id: string, s: string) => useQuery({ queryKey: k.student(id, s), queryFn: () => api<StaffStudentView>(`/targets/${id}/students/${s}`) });
export const useTemplates = () => useQuery({ queryKey: ['templates'], queryFn: () => api<{ items: Array<{ id: string; body: string; tags: string[] }> }>('/comment-templates').then((r) => r.items) });

export function useGradeActions(targetId: string, studentId: string) {
  const qc = useQueryClient();
  const refresh = () => { void qc.invalidateQueries({ queryKey: k.student(targetId, studentId) }); void qc.invalidateQueries({ queryKey: k.subs(targetId) }); void qc.invalidateQueries({ queryKey: ['gradebook'] }); };
  return {
    save: useMutation({ mutationFn: (b: { rawScore?: number | null; rubricPicks?: Record<string, number> | null; feedback: string; reason?: string }) => api<{ finalScore: number; status: string; lateDays: number }>(`/targets/${targetId}/students/${studentId}/grade`, { method: 'PUT', body: b }), onSuccess: refresh }),
    release: useMutation({ mutationFn: () => api<{ released: number }>(`/targets/${targetId}/release`, { method: 'POST', body: { studentIds: [studentId] } }), onSuccess: refresh }),
    revision: useMutation({ mutationFn: (reason: string) => api<void>(`/targets/${targetId}/students/${studentId}/revision`, { method: 'POST', body: { reason } }), onSuccess: refresh }),
    comment: useMutation({ mutationFn: (b: { submissionId: string; body: string; fileId?: string | null; lineNo?: number | null }) => api<{ id: string }>(`/submissions/${b.submissionId}/comments`, { method: 'POST', body: { body: b.body, fileId: b.fileId ?? null, lineNo: b.lineNo ?? null } }), onSuccess: refresh }),
    delComment: useMutation({ mutationFn: (id: string) => api<void>(`/comments/${id}`, { method: 'DELETE' }), onSuccess: refresh })
  };
}
export function useReleaseAll(targetId: string) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: () => api<{ released: number }>(`/targets/${targetId}/release`, { method: 'POST', body: {} }), onSuccess: () => void qc.invalidateQueries({ queryKey: k.subs(targetId) }) });
}

// ---------- Khoá học / bài học ----------
export interface Outline {
  course: { id: string; slug: string; title: string; description: string }; canEdit: boolean; progress: { done: number; total: number };
  modules: Array<{ id: string; title: string; status: Publish; lessons: Array<{ id: string; title: string; status: Publish; completed: boolean }> }>;
}
export const useOutline = (id: string) => useQuery({ queryKey: k.outline(id), queryFn: () => api<Outline>(`/courses/${id}/outline`) });
export interface Lesson { id: string; courseId: string; moduleTitle: string; title: string; content: string; status: Publish; completed: boolean; attachments: Array<{ kind: string; url: string; title: string; embedUrl: string | null }> }
export const useLesson = (id: string) => useQuery({ queryKey: k.lesson(id), queryFn: () => api<Lesson>(`/lessons/${id}`) });

export function useCourseEdit(courseId: string) {
  const qc = useQueryClient();
  const done = () => { void qc.invalidateQueries({ queryKey: k.outline(courseId) }); };
  return {
    addModule: useMutation({ mutationFn: (title: string) => api<{ id: string }>(`/courses/${courseId}/modules`, { method: 'POST', body: { title, status: 'DRAFT' } }), onSuccess: done }),
    patchModule: useMutation({ mutationFn: (b: { id: string; title?: string; status?: Publish }) => api<void>(`/modules/${b.id}`, { method: 'PATCH', body: { ...(b.title ? { title: b.title } : {}), ...(b.status ? { status: b.status } : {}) } }), onSuccess: done }),
    delModule: useMutation({ mutationFn: (id: string) => api<void>(`/modules/${id}`, { method: 'DELETE' }), onSuccess: done }),
    reorderModules: useMutation({ mutationFn: (ids: string[]) => api<void>(`/courses/${courseId}/modules/reorder`, { method: 'POST', body: { ids } }), onSuccess: done }),
    addLesson: useMutation({ mutationFn: (b: { moduleId: string; title: string }) => api<{ id: string }>(`/modules/${b.moduleId}/lessons`, { method: 'POST', body: { title: b.title, status: 'DRAFT' } }), onSuccess: done }),
    reorderLessons: useMutation({ mutationFn: (b: { moduleId: string; ids: string[] }) => api<void>(`/modules/${b.moduleId}/lessons/reorder`, { method: 'POST', body: { ids: b.ids } }), onSuccess: done })
  };
}
export function useLessonSave(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: { title: string; content: string; status: Publish; attachments: Array<{ kind: string; url: string; title: string }> }) => api<void>(`/lessons/${id}`, { method: 'PATCH', body: b }),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: k.lesson(id) }); void qc.invalidateQueries({ queryKey: ['outline'] }); }
  });
}
export function useComplete(id: string) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (done: boolean) => api<void>(`/lessons/${id}/complete`, { method: done ? 'POST' : 'DELETE' }), onSuccess: () => { void qc.invalidateQueries({ queryKey: k.lesson(id) }); void qc.invalidateQueries({ queryKey: ['outline'] }); } });
}

// ---------- Sổ điểm ----------
export interface Gradebook {
  class: { id: string; name: string; gradesLockedAt: string | null }; categories: Array<{ id: string; name: string; weight: number }>;
  columns: Array<{ id: string; title: string; scale: Scale; categoryId: string | null }>;
  rows: Array<{ student: { id: string; fullName: string; studentNo: number | null }; cells: Array<{ targetId: string; score: number | null; draft: boolean; submitted: boolean; late: boolean }>; average: number | null }>;
}
export const useGradebook = (id: string) => useQuery({ queryKey: k.gradebook(id), queryFn: () => api<Gradebook>(`/classes/${id}/gradebook`) });
export const useMyGrades = () => useQuery({ queryKey: ['myGrades'], queryFn: () => api<{ classes: Array<{ classId: string; className: string; average: number | null; onTimeRate: number | null; items: Array<{ targetId: string; title: string; scale: Scale; score: number | null; late: boolean; submitted: boolean }> }> }>('/me/gradebook').then((r) => r.classes) });
export function useLock(classId: string) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (locked: boolean) => api<void>(`/classes/${classId}/lock`, { method: 'PUT', body: { locked } }), onSuccess: () => void qc.invalidateQueries({ queryKey: k.gradebook(classId) }) });
}

// ---------- Thông báo ----------
export interface Notice { id: string; type: string; payload: Record<string, unknown>; readAt: string | null; createdAt: string }
export const useNotifications = (enabled = true) => useQuery({ queryKey: k.notifications, queryFn: () => api<{ items: Notice[]; unread: number }>('/me/notifications'), refetchInterval: 60_000, enabled });
export const usePrefs = () => useQuery({ queryKey: ['prefs'], queryFn: () => api<{ types: Record<string, boolean> }>('/me/notification-prefs').then((r) => r.types) });
export function useNoticeActions() {
  const qc = useQueryClient();
  const done = () => { void qc.invalidateQueries({ queryKey: k.notifications }); void qc.invalidateQueries({ queryKey: ['dashboard'] }); };
  return {
    readAll: useMutation({ mutationFn: () => api<void>('/me/notifications/read-all', { method: 'POST' }), onSuccess: done }),
    read: useMutation({ mutationFn: (id: string) => api<void>(`/me/notifications/${id}/read`, { method: 'POST' }), onSuccess: done }),
    setPrefs: useMutation({ mutationFn: (types: Record<string, boolean>) => api<void>('/me/notification-prefs', { method: 'PUT', body: { types } }), onSuccess: () => void qc.invalidateQueries({ queryKey: ['prefs'] }) })
  };
}
