/** Bản nháp bài làm, lưu trên máy học viên theo tài khoản + bài tập. File đính kèm không lưu được. */
export interface WorkDraft {
  text: string;
  code: string;
  link: string;
}

export const EMPTY_DRAFT: WorkDraft = { text: '', code: '', link: '' };

const key = (userId: string, assignmentId: string) => `ta_lms_draft:${userId}:${assignmentId}`;

export function sameDraft(a: WorkDraft, b: WorkDraft): boolean {
  return a.text === b.text && a.code === b.code && a.link === b.link;
}

export function loadDraft(userId: string, assignmentId: string): WorkDraft | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key(userId, assignmentId)) ?? 'null');
    if (!raw || typeof raw !== 'object') return null;
    const d = raw as Partial<Record<keyof WorkDraft, unknown>>;
    const str = (v: unknown) => (typeof v === 'string' ? v : '');
    return { text: str(d.text), code: str(d.code), link: str(d.link) };
  } catch {
    return null;
  }
}

/** false = máy không cho lưu (đầy bộ nhớ, chế độ riêng tư) */
export function saveDraft(userId: string, assignmentId: string, draft: WorkDraft): boolean {
  try {
    localStorage.setItem(key(userId, assignmentId), JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(userId: string, assignmentId: string): void {
  try {
    localStorage.removeItem(key(userId, assignmentId));
  } catch {
    /* không có gì để xóa */
  }
}
