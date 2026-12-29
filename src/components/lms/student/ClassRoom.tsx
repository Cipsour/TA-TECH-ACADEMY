import React from 'react';
import { getTrack } from '../../../content/learn';
import type { ClassDetail, ClassSession } from '../../../lib/lms/contract';
import { ATTENDANCE_LABEL, classWork, formatDate, safeUrl, sortClassWork, sortSessions, vnToday } from '../../../lib/lms/logic';
import { useLms, usePlace } from '../context';
import { Badge, Empty, Md, PageTitle, Panel, Tabs } from '../parts';
import { CertificateCard } from './CertificateCard';
import { TrackRoadmap } from '../TrackRoadmap';
import { JoinButton } from './StudentHome';
import { WorkRow } from './WorkRow';

const ATTENDANCE_TONE = { present: 'success', late: 'warn', absent: 'danger' } as const;

const SessionCard: React.FC<{ session: ClassSession; studentId: string }> = ({ session: s, studentId }) => {
  const mine = s.attendance[studentId];
  const recording = safeUrl(s.recordingUrl);
  return (
    <Panel>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="meta">Buổi {s.number} · {formatDate(s.date)}</span>
        {mine ? <Badge tone={ATTENDANCE_TONE[mine]}>{ATTENDANCE_LABEL[mine]}</Badge> : s.date > vnToday(new Date()) && <Badge tone="accent">Sắp học</Badge>}
      </p>
      <h2 className="mt-1 text-lg font-semibold leading-snug break-words">{s.title}</h2>
      {s.summary && <div className="mt-3"><Md>{s.summary}</Md></div>}
      {recording && (
        <a href={recording} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent-ink underline underline-offset-4">
          Xem lại buổi học<span className="sr-only"> (mở tab mới)</span>
        </a>
      )}
    </Panel>
  );
};

export const ClassRoom: React.FC<{ detail: ClassDetail }> = ({ detail }) => {
  const { user } = useLms();
  const place = usePlace();
  const c = detail.class;
  const track = c.trackSlug ? getTrack(c.trackSlug) : undefined;
  const work = sortClassWork(classWork(detail, user.id, new Date()));
  const wanted = place.get('muc');
  const tab = ['bai-tap', ...(track ? ['lo-trinh'] : [])].includes(wanted) ? wanted : 'buoi-hoc';

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <PageTitle eyebrow={c.status === 'active' ? 'Lớp đang học' : 'Lớp đã kết thúc'}>{c.name}</PageTitle>
          {c.schedule && <p className="mt-2 text-ink-muted">Lịch học: {c.schedule}</p>}
        </div>
        {c.status === 'active' && <div className="shrink-0"><JoinButton url={c.meetUrl} /></div>}
      </div>
      {detail.certificates.map((x) => <CertificateCard key={x.id} certificate={x} />)}
      <Tabs
        label="Nội dung lớp"
        items={[
          { id: 'buoi-hoc', label: 'Buổi học', count: detail.sessions.length },
          { id: 'bai-tap', label: 'Bài tập', count: work.length },
          ...(track ? [{ id: 'lo-trinh', label: 'Lộ trình' }] : []),
        ]}
        current={tab}
        onSelect={(muc) => place.go({ lop: c.id, muc })}
      />
      {tab === 'buoi-hoc' &&
        (detail.sessions.length === 0 ? (
          <Empty title="Chưa có buổi học nào">Sau mỗi buổi, thầy ghi tóm tắt bài và link xem lại ở đây.</Empty>
        ) : (
          <div className="max-w-3xl space-y-4">{sortSessions(detail.sessions).map((s) => <SessionCard key={s.id} session={s} studentId={user.id} />)}</div>
        ))}
      {tab === 'bai-tap' &&
        (work.length === 0 ? <Empty title="Thầy chưa giao bài nào">Bài mới sẽ hiện ở đây và ở mục Tổng quan.</Empty> : <ul className="max-w-3xl space-y-3">{work.map((i) => <WorkRow key={i.assignment.id} item={i} />)}</ul>)}
      {tab === 'lo-trinh' && track && <TrackRoadmap track={track} sessions={detail.sessions} studentId={user.id} />}
    </>
  );
};
