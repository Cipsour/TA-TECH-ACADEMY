import React from 'react';
import { CalendarDays, Clock, MessageCircle } from 'lucide-react';
import {
  AUDIENCE_LABEL,
  LEARNING_MODE,
  formatShortDate,
  formatVnd,
  intakeStatus,
  nextIntake,
  offeringsFor,
  perSessionFee,
  type Audience,
  type Offering,
} from '../../data/offerings';
import { useSiteActions } from '../../context/SiteActions';
import { Section } from '../ui/Section';
import { buttonClass } from '../ui/Button';

const FILTERS: (Audience | 'all')[] = ['all', 'primary', 'thcs', 'thpt', 'adult'];

export const CoursesSection: React.FC = () => {
  const { audience, pickAudience } = useSiteActions();
  const list = offeringsFor(audience);

  return (
    <Section
      id="khoa-hoc"
      eyebrow="Khóa học · học phí · lịch khai giảng"
      title="Chọn khóa phù hợp với con"
      intro={`Mọi lớp học online qua ${LEARNING_MODE.platform}, tối đa ${LEARNING_MODE.maxClassSize} bạn. Giữ chỗ qua Zalo, thầy sẽ xác nhận và hẹn buổi học thử miễn phí.`}
      tone="muted"
    >
      <div role="radiogroup" aria-label="Lọc theo đối tượng" className="-mx-4 px-4 mb-6 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => {
          const active = audience === f;
          return (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => pickAudience(f)}
              className={`shrink-0 min-h-11 rounded-full px-4 text-[15px] font-semibold border cursor-pointer ${
                active ? 'bg-brand-700 border-brand-700 text-white' : 'bg-white border-line text-ink-soft hover:border-brand-600'
              }`}
            >
              {f === 'all' ? 'Tất cả' : AUDIENCE_LABEL[f]}
            </button>
          );
        })}
      </div>

      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.map((o) => (
          <li key={o.courseId}>
            <CourseCard offering={o} />
          </li>
        ))}
      </ul>
    </Section>
  );
};

const CourseCard: React.FC<{ offering: Offering }> = ({ offering: o }) => {
  const { openCourse, holdSeat } = useSiteActions();
  const intake = nextIntake(o) ?? o.intakes[0];
  const upcoming = intake ? intakeStatus(intake) === 'upcoming' : false;

  return (
    <article className="h-full flex flex-col rounded-3xl bg-white border border-line p-5 sm:p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl font-extrabold text-ink">{o.shortName}</h3>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-sm font-bold ${upcoming ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-ink-soft'}`}
        >
          {upcoming ? 'Đang nhận' : 'Đang xếp lớp'}
        </span>
      </div>
      <p className="text-ink-muted">Dành cho: {o.forWhom}</p>
      <p className="mt-2 text-ink-soft">{o.tagline}</p>

      <div className="mt-4 rounded-2xl bg-surface-muted p-4">
        <p className="text-2xl font-extrabold text-ink">
          {formatVnd(o.fee)}
          <span className="text-base font-semibold text-ink-muted"> / {o.feeUnit}</span>
        </p>
        <p className="text-ink-muted">≈ {formatVnd(perSessionFee(o))}/buổi · tổng {o.totalSessions} buổi</p>
      </div>

      <dl className="mt-4 space-y-2 text-ink-soft">
        <div className="flex items-start gap-2">
          <CalendarDays className="w-5 h-5 mt-0.5 text-brand-600 shrink-0" />
          <dt className="sr-only">Khai giảng</dt>
          <dd>
            {upcoming && intake ? (
              <>
                Khai giảng <strong className="text-ink">{formatShortDate(intake.startDate)}</strong>
              </>
            ) : (
              'Đợt kế tiếp: nhắn Zalo để được báo'
            )}
          </dd>
        </div>
        {intake && (
          <div className="flex items-start gap-2">
            <Clock className="w-5 h-5 mt-0.5 text-brand-600 shrink-0" />
            <dt className="sr-only">Lịch học</dt>
            <dd>
              {intake.schedule}
              {intake.note ? ` · ${intake.note}` : ''}
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-auto pt-5 grid gap-2">
        <button type="button" onClick={() => holdSeat(o.courseId)} className={buttonClass('zalo', 'md', true)}>
          <MessageCircle className="w-5 h-5" /> Giữ chỗ qua Zalo
        </button>
        <button type="button" onClick={() => openCourse(o.courseId)} className={buttonClass('ghost', 'md', true)}>
          Xem chương trình chi tiết
        </button>
      </div>
    </article>
  );
};
