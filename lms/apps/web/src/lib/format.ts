import { dueUrgency, formatVnDateTime } from '@ta-lms/shared';

export const fmt = (iso: string | null | undefined): string => (iso ? formatVnDateTime(new Date(iso)) : '');
export const urgency = (iso: string) => dueUrgency(new Date(), new Date(iso));
export const fmtSize = (bytes: number): string => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
export const fmtScore = (score: number | null, scale: 'TEN' | 'HUNDRED' | 'PASS_FAIL'): string => (score === null ? '—' : scale === 'PASS_FAIL' ? (score >= 1 ? 'Đạt' : 'Chưa đạt') : String(score));
