import React from 'react';
import { describeDue, formatDateTime, type WorkItem } from '../../../lib/lms/logic';
import { usePlace } from '../context';
import { StateBadge } from '../parts';

/** Một dòng bài tập, bấm để mở khung làm bài. */
export const WorkRow: React.FC<{ item: WorkItem; showClass?: boolean }> = ({ item, showClass = false }) => {
  const place = usePlace();
  const { assignment: a, submission, state } = item;
  const due = describeDue(a.dueAt, new Date());
  const open = state === 'todo' || state === 'overdue' || state === 'returned';
  return (
    <li>
      <button type="button" onClick={() => place.go({ lop: item.classId, bai: a.id })} className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] border border-rule bg-card p-4 text-left hover:border-accent">
        <span className="min-w-0 flex-1">
          {showClass && <span className="block text-ink-muted break-words">{item.className}</span>}
          <span className="block font-semibold leading-snug break-words">{a.title}</span>
          <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <StateBadge state={state} score={submission?.score} maxScore={a.maxScore} />
            {open && (
              <span className={`meta ${due.tone === 'late' ? '!text-danger' : due.tone === 'soon' ? '!text-warn' : ''}`}>
                {a.dueAt ? `Hạn ${formatDateTime(a.dueAt)}${state === 'overdue' ? '' : ` · ${due.label}`}` : due.label}
              </span>
            )}
          </span>
        </span>
        <span aria-hidden="true" className="text-xl text-accent-ink">→</span>
      </button>
    </li>
  );
};
