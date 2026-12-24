import React from 'react';
import { Wallet, Clock, Video, Users, Gift, Target } from 'lucide-react';
import { LEARNING_MODE, PREPAY_DISCOUNT, formatVnd, perSessionFee, type Offering } from '../data/offerings';
import { PendingValue } from './PendingValue';

interface FeeBlockProps {
  offering: Offering;
  compact?: boolean;
}

/** Khối "Học phí & hình thức học" cho từng khóa. */
export const FeeBlock: React.FC<FeeBlockProps> = ({ offering: o, compact = false }) => {
  const rows: { icon: React.ReactNode; label: string; value: React.ReactNode }[] = [
    {
      icon: <Clock className="h-4 w-4 text-brand-600" />,
      label: 'Thời lượng',
      value: `${o.totalSessions} buổi × ${o.sessionMinutes} phút`,
    },
    {
      icon: <Video className="h-4 w-4 text-brand-600" />,
      label: 'Hình thức',
      value: `Online qua ${LEARNING_MODE.platform}`,
    },
    {
      icon: <Users className="h-4 w-4 text-brand-600" />,
      label: 'Sĩ số',
      value: (
        <>
          Tối đa {LEARNING_MODE.maxClassSize} bạn/lớp
          {LEARNING_MODE.minClassSize !== null ? (
            <> · mở lớp khi đủ {LEARNING_MODE.minClassSize} bạn</>
          ) : (
            <> <PendingValue field="đủ bao nhiêu bạn thì mở lớp" /></>
          )}
        </>
      ),
    },
    {
      icon: <Gift className="h-4 w-4 text-brand-600" />,
      label: 'Học thử',
      value: LEARNING_MODE.freeTrial ? '1 buổi miễn phí' : 'Không có',
    },
  ];
  if (!compact) {
    rows.push({ icon: <Target className="h-4 w-4 text-brand-600" />, label: 'Kết quả', value: o.outcome });
  }

  return (
    <div className="rounded-2xl border border-line bg-surface-muted p-4 space-y-3">
      <div className="flex items-start gap-2">
        <Wallet className="mt-1 h-5 w-5 shrink-0 text-brand-600" />
        <div>
          <div className="text-sm font-semibold text-ink-muted">Học phí</div>
          <div className="text-2xl font-extrabold text-ink">
            {formatVnd(o.fee)} <span className="text-base font-semibold text-ink-muted">/ {o.feeUnit}</span>
          </div>
          <div className="text-ink-muted">≈ {formatVnd(perSessionFee(o))}/buổi</div>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-2">
            <span className="mt-0.5 shrink-0">{r.icon}</span>
            <div>
              <dt className="text-sm font-semibold text-ink-muted">{r.label}</dt>
              <dd className="text-ink">{r.value}</dd>
            </div>
          </div>
        ))}
      </dl>

      {o.extraFeeLines && o.extraFeeLines.length > 0 && (
        <ul className="space-y-1 border-t border-line pt-3 text-[15px] text-ink-soft">
          {o.extraFeeLines.map((l) => (
            <li key={l}>• {l}</li>
          ))}
          {o.courseId === 'course-middle-school-roadmap' && (
            <li>
              • Ưu đãi đóng trước nhiều học phần:{' '}
              {PREPAY_DISCOUNT ?? <PendingValue field="ưu đãi đóng trước" fallback="nhắn Zalo để được báo" />}
            </li>
          )}
        </ul>
      )}
    </div>
  );
};
