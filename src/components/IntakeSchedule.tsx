import React, { useMemo, useState } from 'react';
import { CalendarDays, MessageCircle } from 'lucide-react';
import {
  OFFERINGS,
  HSG_EXAM,
  LEARNING_MODE,
  formatShortDate,
  formatVnd,
  intakeStatus,
  todayVN,
  type Offering,
} from '../data/offerings';
import { openZalo } from '../lib/zalo';
import { PendingValue } from './PendingValue';

/** Thay cho ô "Chưa có ca được công bố": lịch khai giảng dự kiến + giữ chỗ qua Zalo. */
export const IntakeSchedule: React.FC = () => {
  const today = todayVN();
  const sorted = useMemo(
    () =>
      [...OFFERINGS].sort((a, b) => (a.intakes[0]?.startDate ?? '9999').localeCompare(b.intakes[0]?.startDate ?? '9999')),
    [],
  );

  return (
    <section id="lich-khai-giang" className="py-16 bg-slate-950 border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950 border border-amber-800 text-amber-300 text-xs font-semibold uppercase">
            <CalendarDays className="w-4 h-4" /> Lịch khai giảng dự kiến
          </div>
          <h2 className="text-3xl font-extrabold">Lớp sắp mở – tháng 12 & tháng 1</h2>
          <p className="text-slate-300 text-sm sm:text-base">
            Online qua {LEARNING_MODE.platform}, tối đa {LEARNING_MODE.maxClassSize} bạn/lớp. Chọn khối lớp rồi bấm "Giữ chỗ qua Zalo",
            thầy sẽ nhắn xác nhận và hẹn buổi học thử miễn phí.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sorted.map((o) => (
            <IntakeCard key={o.courseId} offering={o} today={today} />
          ))}
        </div>
      </div>
    </section>
  );
};

const IntakeCard: React.FC<{ offering: Offering; today: string }> = ({ offering: o, today }) => {
  const intake = o.intakes[0];
  const [grade, setGrade] = useState<string>('');
  const [error, setError] = useState<string>('');
  if (!intake) return null;
  const status = intakeStatus(intake, today);
  const selectId = `grade-${o.courseId}`;

  const handleHold = () => {
    if (!grade) {
      setError('Chọn khối lớp để thầy xếp đúng lớp.');
      return;
    }
    setError('');
    openZalo('intake_schedule', { intent: 'hold_seat', course: o.shortName, grade, intakeLabel: intake.label });
  };

  return (
    <article className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-bold">{o.shortName}</h3>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            status === 'upcoming' ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-slate-800 text-slate-300 border border-slate-700'
          }`}
        >
          {status === 'upcoming' ? 'Đang nhận đăng ký' : 'Đang xếp lớp'}
        </span>
      </div>

      <dl className="space-y-1.5 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">Khai giảng</dt>
          <dd className="font-bold text-amber-300">{status === 'upcoming' ? formatShortDate(intake.startDate) : 'Đợt kế tiếp – nhắn Zalo'}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">Lịch học</dt>
          <dd className="text-right text-slate-200">{intake.schedule}</dd>
        </div>
        {intake.endDate && status === 'upcoming' && (
          <div className="flex justify-between gap-3">
            <dt className="text-slate-400">Kết thúc</dt>
            <dd className="text-slate-200">{formatShortDate(intake.endDate)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-3">
          <dt className="text-slate-400">Học phí</dt>
          <dd className="text-right text-slate-200">
            {formatVnd(o.fee)}/{o.feeUnit}
          </dd>
        </div>
        {intake.note && <p className="text-xs text-slate-300">• {intake.note}</p>}
        {o.courseId === 'course-hsg-tin' && (
          <p className="text-xs text-slate-300">
            • Lộ trình {o.totalSessions} buổi, căn theo kỳ thi{' '}
            {HSG_EXAM.province && HSG_EXAM.month ? (
              `${HSG_EXAM.province} – tháng ${HSG_EXAM.month}`
            ) : (
              <PendingValue field="tỉnh & tháng thi HSG" fallback="cấp tỉnh/thành của con" />
            )}
          </p>
        )}
      </dl>

      <div className="mt-auto space-y-2">
        <label htmlFor={selectId} className="block text-xs font-semibold text-slate-300">
          Con học lớp mấy?
        </label>
        <select
          id={selectId}
          value={grade}
          onChange={(e) => {
            setGrade(e.target.value);
            setError('');
          }}
          className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
        >
          <option value="">— Chọn khối lớp —</option>
          {o.grades.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        {error && (
          <p role="alert" className="text-xs font-semibold text-rose-300">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={handleHold}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-3 text-sm font-bold text-white cursor-pointer"
        >
          <MessageCircle className="h-4 w-4" /> Giữ chỗ qua Zalo
        </button>
      </div>
    </article>
  );
};
