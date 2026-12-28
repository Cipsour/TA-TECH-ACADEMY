import React, { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { arrangingOfferings, formatDayMonth, formatShortDate, upcomingSchedule } from '../../data/offerings';
import { useOfferings } from '../../lib/openings';
import { useSiteActions } from '../../context/SiteActions';
import { openZalo } from '../../lib/zalo';
import { Section } from '../ui/Section';
import { buttonClass } from '../ui/Button';
import { SeatsLeft } from '../SeatsLeft';

const INITIAL_ROWS = 4;

/** Danh sách đợt khai giảng dạng dòng: ngày – khóa – lịch – giữ chỗ. */
export const ScheduleSection: React.FC = () => {
  const { holdSeat } = useSiteActions();
  const offerings = useOfferings();
  const rows = upcomingSchedule(offerings);
  const arranging = arrangingOfferings(offerings);
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? rows : rows.slice(0, INITIAL_ROWS);
  const hidden = rows.length - visible.length;

  return (
    <Section
      id="lich-khai-giang"
      eyebrow="Lịch khai giảng"
      title="Các lớp sắp mở"
      highlight="sắp mở"
      intro="Bấm Giữ chỗ, thầy nhắn lại qua Zalo để xác nhận lớp và hẹn buổi học thử."
      tone="sunken"
    >
      {rows.length === 0 ? (
        <div className="rounded-[20px] border border-rule bg-card p-6">
          <p className="text-lg text-ink-soft">Các lớp đang xếp đợt mới. Nhắn Zalo để thầy báo lịch sớm nhất.</p>
          <button type="button" onClick={() => openZalo('schedule_empty', { intent: 'ask' })} className={`${buttonClass('zalo')} mt-4`}>
            <MessageCircle className="w-5 h-5" /> Hỏi lịch qua Zalo
          </button>
        </div>
      ) : (
        <ul className="grid gap-3">
          {visible.map(({ offering, intake }) => (
            <li key={intake.id} className="rounded-[14px] border border-rule bg-card">
              <div className="p-4 sm:px-6 sm:py-5 grid grid-cols-[4.5rem_1fr] sm:grid-cols-[6rem_1fr_auto] items-center gap-x-4 gap-y-3">
                <div className="row-span-2 sm:row-span-1">
                  <p className="font-mono text-2xl font-medium text-accent-ink tabular-nums leading-none">{formatDayMonth(intake.startDate)}</p>
                  <p className="meta mt-1">{formatShortDate(intake.startDate).split(' ')[0]}</p>
                </div>
                <div className="min-w-0">
                  <p className="font-display text-xl font-semibold text-ink">{offering.shortName}</p>
                  <p className="text-[15px] text-ink-muted">{offering.forWhom}</p>
                  <p className="meta mt-1">
                    {intake.schedule} · {offering.totalSessions} buổi · Online
                    {intake.note ? ` · ${intake.note}` : ''}
                  </p>
                  <SeatsLeft intake={intake} />
                </div>
                <button
                  type="button"
                  onClick={() => holdSeat(offering.courseId, intake.id)}
                  aria-label={`${intake.seatsLeft === 0 ? 'Vào danh sách chờ' : 'Giữ chỗ'} ${offering.shortName}, khai giảng ${formatShortDate(intake.startDate)}`}
                  className={`${buttonClass('zaloOutline', 'md')} col-start-2 sm:col-start-auto justify-self-start sm:justify-self-end`}
                >
                  <MessageCircle className="w-5 h-5 text-zalo-500" /> {intake.seatsLeft === 0 ? 'Vào danh sách chờ' : 'Giữ chỗ'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-3 w-full min-h-12 rounded-[14px] border border-dashed border-control text-ink-muted font-semibold inline-flex items-center justify-center gap-2 hover:text-ink cursor-pointer"
        >
          Xem thêm {hidden} lớp <ChevronDown className="w-4 h-4" />
        </button>
      )}

      {arranging.length > 0 && (
        <p className="mt-6 text-ink-muted">
          Đang xếp lớp mới: <strong className="text-ink">{arranging.map((o) => o.shortName).join(', ')}</strong>.{' '}
          <button type="button" onClick={() => openZalo('schedule_arranging', { intent: 'ask' })} className="font-semibold text-accent-ink underline underline-offset-4 cursor-pointer min-h-11">
            Nhắn Zalo để được báo
          </button>
        </p>
      )}
    </Section>
  );
};
