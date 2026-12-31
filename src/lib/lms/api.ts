/** Client có kiểu cho /api/lms. Mọi lỗi đều thành LmsApiError với câu tiếng Việt hiển thị được ngay. */
import type { z } from 'zod';
import type { HoldInput, HoldState, Opening, openingSchema } from '../openings';
import type { TrialRange, TrialSummary } from '../trialStats';
import type {
  Assignment, AssignmentInput, Certificate, ChangePasswordInput, ClassDetail, ClassInput, ClassSession, CreateStudentInput,
  GradeInput, LmsClass, LmsStudent, ParentReport, SessionInput, StudentOverview, Submission, SubmissionFile, SubmissionWithContext, UpdateStudentInput,
} from './contract';

type OpeningInput = z.input<typeof openingSchema>;

export type LmsErrorKind = 'network' | 'expired' | 'http';

export class LmsApiError extends Error {
  readonly kind: LmsErrorKind;
  readonly status: number;
  constructor(kind: LmsErrorKind, message: string, status = 0) {
    super(message);
    this.name = 'LmsApiError';
    this.kind = kind;
    this.status = status;
  }
}

export const NETWORK_MESSAGE = 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
export const EXPIRED_MESSAGE = 'Phiên đăng nhập đã hết. Đăng nhập lại để tiếp tục.';

const REQUEST_TIMEOUT_MS = 30_000;
/** Nộp 5 file 10 MB bằng mạng yếu có thể mất vài phút */
const UPLOAD_TIMEOUT_MS = 5 * 60_000;

export function errorMessage(err: unknown): string {
  return err instanceof LmsApiError ? err.message : 'Có lỗi ngoài dự kiến. Tải lại trang rồi thử lại.';
}

function fallbackMessage(status: number): string {
  if (status === 403) return 'Tài khoản này không có quyền làm việc đó.';
  if (status === 404) return 'Không tìm thấy nội dung này. Có thể thầy đã xóa.';
  if (status === 413) return 'File gửi lên quá lớn.';
  if (status === 429) return 'Bạn thao tác quá nhanh. Chờ vài phút rồi thử lại.';
  return `Máy chủ đang gặp lỗi (mã ${status}). Thử lại sau ít phút.`;
}

export interface SubmissionPayload {
  text: string;
  code: string;
  link: string;
  files: File[];
}

export interface LmsApiOptions {
  token: string | null;
  /** Gọi khi máy chủ trả 401: phiên đã hết */
  onExpired: () => void;
}

export function createLmsApi({ token, onExpired }: LmsApiOptions) {
  async function send(path: string, init: RequestInit = {}, timeoutMs = REQUEST_TIMEOUT_MS): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res: Response;
    try {
      res = await fetch(`/api/lms${path}`, {
        ...init,
        headers: { ...(init.headers as Record<string, string> | undefined), Authorization: `Bearer ${token ?? ''}` },
        signal: controller.signal,
      });
    } catch {
      throw new LmsApiError('network', NETWORK_MESSAGE);
    } finally {
      clearTimeout(timer);
    }
    if (res.status === 401) {
      onExpired();
      throw new LmsApiError('expired', EXPIRED_MESSAGE, 401);
    }
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
      const message = typeof body?.error === 'string' && body.error ? body.error : fallbackMessage(res.status);
      throw new LmsApiError('http', message, res.status);
    }
    return res;
  }

  async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await send(path, {
      method,
      ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    return parse<T>(res);
  }

  async function parse<T>(res: Response): Promise<T> {
    try {
      return (await res.json()) as T;
    } catch {
      throw new LmsApiError('network', NETWORK_MESSAGE);
    }
  }

  const id = encodeURIComponent;

  return {
    trialStats: (range: TrialRange) =>
      request<{ summary: TrialSummary }>('GET', `/trial-stats?days=${encodeURIComponent(range)}`).then((r) => r.summary),
    overview: () => request<{ overview: StudentOverview }>('GET', '/me/overview').then((r) => r.overview),
    /** Đổi xong token cũ hết hiệu lực; máy chủ trả token mới. */
    changePassword: (input: ChangePasswordInput) => request<{ token?: string }>('POST', '/me/password', input),

    students: () => request<{ students: LmsStudent[] }>('GET', '/students').then((r) => r.students),
    createStudent: (input: CreateStudentInput) =>
      request<{ student: LmsStudent; temporaryPassword: string }>('POST', '/students', input),
    updateStudent: (studentId: string, input: UpdateStudentInput) =>
      request<{ student: LmsStudent }>('PATCH', `/students/${id(studentId)}`, input).then((r) => r.student),
    resetPassword: (studentId: string) =>
      request<{ temporaryPassword: string }>('POST', `/students/${id(studentId)}/reset-password`).then((r) => r.temporaryPassword),

    createParentCode: (studentId: string) =>
      request<{ code: string }>('POST', `/students/${id(studentId)}/parent-code`).then((r) => r.code),
    revokeParentCode: (studentId: string) => request<unknown>('DELETE', `/students/${id(studentId)}/parent-code`),
    parentReport: (code: string) => request<{ report: ParentReport }>('POST', '/parent/lookup', { code }).then((r) => r.report),

    classes: () => request<{ classes: LmsClass[] }>('GET', '/classes').then((r) => r.classes),
    classDetail: (classId: string) => request<{ detail: ClassDetail }>('GET', `/classes/${id(classId)}`).then((r) => r.detail),
    createClass: (input: ClassInput) => request<{ class: LmsClass }>('POST', '/classes', input).then((r) => r.class),
    updateClass: (classId: string, input: Partial<ClassInput>) =>
      request<{ class: LmsClass }>('PATCH', `/classes/${id(classId)}`, input).then((r) => r.class),

    openings: () => request<{ openings: Opening[] }>('GET', '/openings').then((r) => r.openings),
    createOpening: (input: OpeningInput) => request<{ opening: Opening }>('POST', '/openings', input),
    updateOpening: (openingId: string, input: Partial<OpeningInput>) => request<{ opening: Opening }>('PATCH', `/openings/${id(openingId)}`, input),
    deleteOpening: (openingId: string) => request<unknown>('DELETE', `/openings/${id(openingId)}`),
    addHold: (openingId: string, input: HoldInput) => request<{ opening: Opening }>('POST', `/openings/${id(openingId)}/holds`, input),
    setHold: (openingId: string, holdId: string, state: HoldState) =>
      request<{ opening: Opening }>('PATCH', `/openings/${id(openingId)}/holds/${id(holdId)}`, { state }),

    createSession: (classId: string, input: SessionInput) =>
      request<{ session: ClassSession }>('POST', `/classes/${id(classId)}/sessions`, input).then((r) => r.session),
    updateSession: (sessionId: string, input: Partial<SessionInput>) =>
      request<{ session: ClassSession }>('PATCH', `/sessions/${id(sessionId)}`, input).then((r) => r.session),
    deleteSession: (sessionId: string) => request<unknown>('DELETE', `/sessions/${id(sessionId)}`),

    createAssignment: (classId: string, input: AssignmentInput) =>
      request<{ assignment: Assignment }>('POST', `/classes/${id(classId)}/assignments`, input).then((r) => r.assignment),
    updateAssignment: (assignmentId: string, input: Partial<AssignmentInput>) =>
      request<{ assignment: Assignment }>('PATCH', `/assignments/${id(assignmentId)}`, input).then((r) => r.assignment),
    deleteAssignment: (assignmentId: string) => request<unknown>('DELETE', `/assignments/${id(assignmentId)}`),

    async submit(assignmentId: string, payload: SubmissionPayload): Promise<Submission> {
      const form = new FormData();
      form.append('text', payload.text);
      form.append('code', payload.code);
      form.append('link', payload.link);
      for (const file of payload.files) form.append('files', file, file.name);
      const res = await send(`/assignments/${id(assignmentId)}/submission`, { method: 'POST', body: form }, UPLOAD_TIMEOUT_MS);
      return (await parse<{ submission: Submission }>(res)).submission;
    },
    async issueCertificate(classId: string, studentId: string, file: File): Promise<Certificate> {
      const form = new FormData();
      form.append('file', file, file.name);
      const res = await send(`/classes/${id(classId)}/certificates/${id(studentId)}`, { method: 'PUT', body: form }, UPLOAD_TIMEOUT_MS);
      return (await parse<{ certificate: Certificate }>(res)).certificate;
    },
    revokeCertificate: (classId: string, studentId: string) =>
      request<unknown>('DELETE', `/classes/${id(classId)}/certificates/${id(studentId)}`),
    pendingSubmissions: () =>
      request<{ submissions: SubmissionWithContext[] }>('GET', '/submissions?status=submitted').then((r) => r.submissions),
    grade: (submissionId: string, input: GradeInput) =>
      request<{ submission: Submission }>('PATCH', `/submissions/${id(submissionId)}/grade`, input).then((r) => r.submission),

    /** Tải file bằng header Authorization (không đưa token lên URL) rồi lưu xuống máy. */
    async downloadFile(file: SubmissionFile): Promise<void> {
      const res = await send(`/files/${id(file.id)}`, {}, UPLOAD_TIMEOUT_MS);
      const blob = await res.blob().catch(() => {
        throw new LmsApiError('network', NETWORK_MESSAGE);
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    },
  };
}

export type LmsApi = ReturnType<typeof createLmsApi>;
