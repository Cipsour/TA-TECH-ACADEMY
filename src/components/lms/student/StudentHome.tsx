import React, { useState } from 'react';
import type { ClassDetail, StudentOverview } from '../../../lib/lms/contract';
import { buildTodos, formatDate, givenName, nextSession, recentGrades, safeUrl, trackProgress, vnToday } from '../../../lib/lms/logic';
import { getTrack } from '../../../content/learn';
import { PATHS } from '../../../lib/router';
import { ZALO_PHONE_DISPLAY, ZALO_URL } from '../../../lib/zalo';
import { Button, buttonClass } from '../../ui/Button';
import { Link } from '../../ui/Link';
import { useLms, usePlace } from '../context';
import { H2, PageTitle, Panel } from '../parts';
import { ProgressBar } from '../TrackRoadmap';
import { WorkRow } from './WorkRow';

const VISIBLE = 5;

export const JoinButton: React.FC<{ url: string | undefined }> = ({ url }) => {
  const href = safeUrl(url);
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass('primary')}>Vào lớp<span className="sr-only"> (mở tab mới)</span></a>
  ) : (
    <p className="text-ink-muted">Thầy chưa gắn link lớp. Link sẽ hiện ở đây trước giờ học.</p>
  );
};

const ClassCard: React.FC<{ detail: ClassDetail }> = ({ detail }) => {
  const { user } = useLms();
  const place = usePlace();
  const now = new Date();
  const c = detail.class;
  const next = nextSession(detail.sessions, now, user.id);
  const track = c.trackSlug ? getTrack(c.trackSlug) : undefined;
  return (
    <Panel>
      <h3 className="text-lg font-semibold leading-snug break-words">{c.name}</h3>
      {c.schedule && <p className="mt-1 text-ink-muted break-words">Lịch học: {c.schedule}</p>}
      {next && (
        <p className="mt-3 rounded-[14px] bg-accent-soft p-3 break-words">
          <strong>{next.date === vnToday(now) ? 'Hôm nay' : formatDate(next.date)}:</strong> buổi {next.number}, {next.title}
        </p>
      )}
      {track && <div className="mt-4"><ProgressBar {...trackProgress(track, detail.sessions, now)} /></div>}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <JoinButton url={c.meetUrl} />
        <Button variant="outline" onClick={() => place.go({ lop: c.id })} aria-label={`Xem bài học lớp ${c.name}`}>Xem bài học</Button>
      </div>
    </Panel>
  );
};

const NoClass: React.FC<{ name: string }> = ({ name }) => (
  <div className="max-w-2xl">
    <PageTitle eyebrow="Khu học viên">Chào {givenName(name)}</PageTitle>
    <Panel className="mt-6">
      <H2>Bạn chưa có lớp nào</H2>
      <p className="mt-2 text-ink-muted">
        Nhắn Zalo cho thầy họ tên và lớp bạn đăng ký. Thầy thêm bạn vào lớp xong, tải lại trang này là thấy lịch học và bài tập.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a href={ZALO_URL} target="_blank" rel="noopener noreferrer" className={buttonClass('zalo')}>Nhắn Zalo {ZALO_PHONE_DISPLAY}</a>
        <Link href={PATHS.docs} className={buttonClass('outline')}>Đọc tài liệu miễn phí</Link>
      </div>
    </Panel>
  </div>
);

export const StudentHome: React.FC<{ overview: StudentOverview }> = ({ overview }) => {
  const [showAll, setShowAll] = useState(false);
  const { student, classes } = overview;
  if (classes.length === 0) return <NoClass name={student.name} />;

  const now = new Date();
  const active = classes.filter((c) => c.class.status === 'active');
  const archived = classes.filter((c) => c.class.status !== 'active');
  const today = active.filter((c) => nextSession(c.sessions, now, student.id)?.date === vnToday(now));
  const todos = buildTodos(classes, student.id, now);
  const grades = recentGrades(classes, student.id, now);
  const shown = showAll ? todos : todos.slice(0, VISIBLE);

  return (
    <>
      <PageTitle eyebrow="Khu học viên">Chào {givenName(student.name)}</PageTitle>
      {today.map((c) => (
        <div key={c.class.id} className="mt-5 flex flex-wrap items-center gap-3 rounded-[20px] border-2 border-accent bg-card p-4 lg:hidden">
          <p className="min-w-0 flex-1 basis-48 break-words"><strong>Hôm nay có buổi học.</strong> {c.class.name}</p>
          <JoinButton url={c.class.meetUrl} />
        </div>
      ))}
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="viec-can-lam">
            <H2 id="viec-can-lam">Việc cần làm{todos.length > 0 && ` (${todos.length})`}</H2>
            {todos.length === 0 ? (
              <p className="mt-3 rounded-[14px] border border-rule bg-card p-4">Bạn không còn bài nào phải nộp. Bài mới thầy giao sẽ hiện ở đây.</p>
            ) : (
              <ul className="mt-3 space-y-3">{shown.map((i) => <WorkRow key={i.assignment.id} item={i} showClass={active.length > 1} />)}</ul>
            )}
            {todos.length > shown.length && (
              <Button variant="outline" full className="mt-3 border-dashed" onClick={() => setShowAll(true)}>Xem thêm {todos.length - shown.length} bài</Button>
            )}
          </section>
          {grades.length > 0 && (
            <section aria-labelledby="vua-co-diem">
              <H2 id="vua-co-diem">Thầy vừa chấm</H2>
              <ul className="mt-3 space-y-3">{grades.map((i) => <WorkRow key={i.assignment.id} item={i} showClass={active.length > 1} />)}</ul>
            </section>
          )}
        </div>
        <section aria-labelledby="lop-dang-hoc" className="min-w-0">
          <H2 id="lop-dang-hoc">Lớp đang học</H2>
          <div className="mt-3 space-y-4">
            {active.map((c) => <ClassCard key={c.class.id} detail={c} />)}
            {active.length === 0 && <p className="text-ink-muted">Các lớp của bạn đã kết thúc. Bạn vẫn xem lại được bài học bên dưới.</p>}
          </div>
          {archived.length > 0 && <ArchivedClasses classes={archived} />}
        </section>
      </div>
    </>
  );
};

const ArchivedClasses: React.FC<{ classes: ClassDetail[] }> = ({ classes }) => {
  const place = usePlace();
  return (
    <div className="mt-6">
      <h3 className="font-semibold">Lớp đã kết thúc</h3>
      <ul>
        {classes.map((c) => (
          <li key={c.class.id}>
            <button type="button" onClick={() => place.go({ lop: c.class.id })} className="min-h-11 cursor-pointer text-left text-accent-ink underline underline-offset-4">{c.class.name}</button>
          </li>
        ))}
      </ul>
    </div>
  );
};
