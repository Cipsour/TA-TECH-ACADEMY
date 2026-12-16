import React from 'react';
import { MessageCircle } from 'lucide-react';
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
import { buttonClass, TextLink } from '../ui/Button';
import { Link } from '../ui/Link';
import { COURSE_PATH } from '../../content/game-course';

const FILTERS: (Audience | 'all')[] = ['all', 'primary', 'thcs', 'thpt', 'adult'];
const AUDIENCE_SHORT: Record<Audience, string> = { primary: 'Tiểu học', thcs: 'THCS', thpt: 'THPT', adult: 'Người đi làm' };

export const CoursesSection: React.FC = () => {
  const { audience, pickAudience } = useSiteActions();
  const list = offeringsFor(audience);

  return (
    <Section
      id="khoa-hoc"
      eyebrow="Khóa học & học phí"
      title="Chọn khóa theo tuổi của con"
      highlight="theo tuổi của con"
      intro={`Mọi lớp học online qua ${LEARNING_MODE.platform}, tối đa ${LEARNING_MODE.maxClassSize} bạn. Giữ chỗ qua Zalo, thầy xác nhận và hẹn buổi học thử miễn phí.`}
    >
      <div role="radiogroup" aria-label="Lọc theo đối tượng" className="-mx-4 px-4 sm:mx-0 sm:px-0 mb-8 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => {
          const active = audience === f;
          return (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => pickAudience(f)}
              className={`shrink-0 min-h-11 inline-flex items-center gap-2 rounded-full px-4 text-[15px] font-semibold border cursor-pointer transition-colors ${
                active ? 'bg-highlight border-accent text-ink' : 'bg-card border-rule text-ink-soft hover:border-control'
              }`}
            >
              <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-accent' : 'bg-control'}`} />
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

      <p className="mt-8 text-lg text-ink-soft">
        Con thích vẽ và thích chơi game?{' '}
        <Link to={COURSE_PATH} className="font-semibold text-accent-ink underline underline-offset-4">
          Xem khóa lập trình game 2D từ tranh vẽ tay →
        </Link>
      </p>
    </Section>
  );
};

const CourseCard: React.FC<{ offering: Offering }> = ({ offering: o }) => {
  const { openCourse, holdSeat } = useSiteActions();
  const intake = nextIntake(o) ?? o.intakes[0];
  const upcoming = intake ? intakeStatus(intake) === 'upcoming' : false;

  return (
    <article className="h-full flex flex-col rounded-[20px] border border-rule bg-card p-6">
      <p className="eyebrow text-accent-ink">{o.audiences.map((a) => AUDIENCE_SHORT[a]).join(' · ')}</p>
      <h3 className="mt-2 font-display text-2xl font-semibold text-ink">{o.shortName}</h3>
      <p className="mt-1 text-[15px] text-ink-muted">Dành cho: {o.forWhom}</p>
      <p className="mt-3 text-ink-soft">{o.tagline}</p>

      <div className="mt-5 pt-5 border-t border-rule">
        <p className="font-display text-[1.75rem] leading-none font-semibold text-ink">
          {formatVnd(o.fee)}
          <span className="font-sans text-base font-normal text-ink-muted"> / {o.feeUnit}</span>
        </p>
        <p className="meta mt-2">
          ≈ {formatVnd(perSessionFee(o))}/buổi · tổng {o.totalSessions} buổi
        </p>
      </div>

      <dl className="mt-4 space-y-1.5 text-ink-soft">
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className={`w-2 h-2 rounded-full shrink-0 ${upcoming ? 'bg-success' : 'bg-warn'}`} />
          <dt className="sr-only">Khai giảng</dt>
          <dd>
            {upcoming && intake ? (
              <>
                Khai giảng <strong className="text-ink">{formatShortDate(intake.startDate)}</strong> · <span className="text-success font-semibold">Đang nhận</span>
              </>
            ) : (
              <>
                <span className="text-warn font-semibold">Đang xếp lớp</span> · nhắn Zalo để được báo
              </>
            )}
          </dd>
        </div>
        {intake && (
          <div className="pl-4">
            <dt className="sr-only">Lịch học</dt>
            <dd className="meta">
              {intake.schedule}
              {intake.note ? ` · ${intake.note}` : ''}
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-auto pt-6 flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => holdSeat(o.courseId)} className={buttonClass('zaloOutline', 'md')}>
          <MessageCircle className="w-5 h-5 text-zalo-500" /> Giữ chỗ qua Zalo
        </button>
        <TextLink onClick={() => openCourse(o.courseId)} aria-label={`Xem chi tiết khóa ${o.shortName}`}>
          Chi tiết
        </TextLink>
      </div>
    </article>
  );
};
