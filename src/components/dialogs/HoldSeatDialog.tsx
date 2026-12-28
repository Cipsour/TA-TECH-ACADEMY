import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { nextIntake, formatShortDate, type CourseId } from '../../data/offerings';
import { useOffering } from '../../lib/openings';
import { useSiteActions } from '../../context/SiteActions';
import { openZalo } from '../../lib/zalo';
import { Modal } from '../ui/Modal';
import { buttonClass } from '../ui/Button';
import { HoldSeatForm } from './HoldSeatForm';

/** Giữ chỗ: có số chỗ thật từ máy chủ thì điền form ngay trên web. Không có thì chỉ hỏi khối lớp, rồi mở Zalo với tin nhắn soạn sẵn (khóa + đợt + khối lớp). */
export const HoldSeatDialog: React.FC<{ courseId: CourseId; intakeId?: string }> = ({ courseId, intakeId }) => {
  const { closeDialog, openLeadForm } = useSiteActions();
  const offering = useOffering(courseId);
  const [grade, setGrade] = useState('');
  const [error, setError] = useState('');
  // Nhớ đợt khách đã bấm: lớp vừa đóng thì báo lỗi ở đúng lớp đó, không âm thầm đổi sang lớp khác
  const [chosen] = useState(() => offering && (offering.intakes.find((i) => i.id === intakeId) ?? nextIntake(offering)));
  if (!offering) return null;
  const intake = offering.intakes.find((i) => i.id === chosen?.id) ?? chosen;

  if (intake?.seatsLeft !== undefined) {
    return (
      <Modal open onClose={closeDialog} title={`Giữ chỗ khóa ${offering.shortName}`}>
        <HoldSeatForm offering={offering} intake={intake} onClose={closeDialog} />
      </Modal>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!grade) {
      setError('Chọn khối lớp để thầy xếp đúng lớp.');
      return;
    }
    openZalo('hold_seat', {
      intent: 'hold_seat',
      course: offering.shortName,
      grade,
      intakeLabel: intake ? intake.label : undefined,
    });
    closeDialog();
  };

  return (
    <Modal open onClose={closeDialog} title={`Giữ chỗ khóa ${offering.shortName}`}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <p className="text-ink-soft">
          {intake ? (
            <>
              Đợt khai giảng <strong className="text-ink">{formatShortDate(intake.startDate)}</strong> · {intake.schedule}.
            </>
          ) : (
            'Đợt mới đang xếp lớp.'
          )}{' '}
          Bấm nút bên dưới, Zalo sẽ mở và tin nhắn giữ chỗ đã được sao chép sẵn.
        </p>
        <div>
          <label htmlFor="hold-grade" className="block font-semibold text-ink mb-1.5">
            Con học lớp mấy?
          </label>
          <select
            id="hold-grade"
            value={grade}
            onChange={(e) => { setGrade(e.target.value); setError(''); }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'hold-grade-err' : undefined}
            className="w-full min-h-12 rounded-xl border border-control bg-card px-3 text-base text-ink focus:border-brand-600"
          >
            <option value="">— Chọn khối lớp —</option>
            {offering.grades.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          {error && <p id="hold-grade-err" role="alert" className="mt-1.5 font-semibold text-danger">{error}</p>}
        </div>
        <button type="submit" className={buttonClass('zalo', 'lg', true)}>
          <MessageCircle className="w-5 h-5" /> Mở Zalo để giữ chỗ
        </button>
        <button type="button" onClick={() => openLeadForm('hold_seat', offering.shortName)} className="w-full min-h-11 text-brand-700 font-semibold underline cursor-pointer">
          Không dùng Zalo? Để lại SĐT, thầy gọi lại
        </button>
      </form>
    </Modal>
  );
};
