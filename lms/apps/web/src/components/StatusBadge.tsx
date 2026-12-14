import type { SubStatus } from '../lib/learning';

const TONE: Record<SubStatus, string> = {
  NOT_SUBMITTED: 'bg-paper-sunken text-ink',
  SUBMITTED: 'bg-accent-soft text-accent-ink',
  SUBMITTED_LATE: 'bg-warn-soft text-warn',
  GRADING: 'bg-accent-soft text-accent-ink',
  RETURNED: 'bg-success-soft text-success',
  REVISION_REQUESTED: 'bg-warn-soft text-warn',
  RESUBMITTED: 'bg-accent-soft text-accent-ink',
  MISSING: 'bg-danger-soft text-danger'
};

/** Trạng thái luôn có chữ (không chỉ màu) để người khó phân biệt màu vẫn đọc được. */
export function StatusBadge({ status, label }: { status: SubStatus; label: string }) {
  return <span className={`inline-flex min-h-7 items-center rounded-full px-3 text-sm font-semibold ${TONE[status]}`}>{label}</span>;
}
