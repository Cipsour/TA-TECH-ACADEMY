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
      icon: <Clock className="h-4 w-4 text-amber-400" />,
      label: 'Thời lượng',
      value: `${o.totalSessions} buổi × ${o.sessionMinutes} phút`,
    },
    {
      icon: <Video className="h-4 w-4 text-cyan-400" />,
      label: 'Hình thức',
      value: `Online qua ${LEARNING_MODE.platform}`,
    },
    {
      icon: <Users className="h-4 w-4 text-blue-400" />,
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
      icon: <Gift className="h-4 w-4 text-emerald-400" />,
      label: 'Học thử',
      value: LEARNING_MODE.freeTrial ? '1 buổi miễn phí' : 'Không có',
    },
  ];
  if (!compact) {
    rows.push({ icon: <Target className="h-4 w-4 text-rose-400" />, label: 'Kết quả', value: o.outcome });
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 space-y-3">
      <div className="flex items-start gap-2">
        <Wallet className="mt-1 h-5 w-5 shrink-0 text-cyan-400" />
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Học phí</div>
          <div className="text-xl font-extrabold text-white">
            {formatVnd(o.fee)} <span className="text-sm font-semibold text-slate-300">/ {o.feeUnit}</span>
          </div>
          <div className="text-xs text-slate-300">≈ {formatVnd(perSessionFee(o))}/buổi</div>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-2">
            <span className="mt-0.5 shrink-0">{r.icon}</span>
            <div>
              <dt className="text-[11px] font-semibold uppercase text-slate-400">{r.label}</dt>
              <dd className="text-slate-200">{r.value}</dd>
            </div>
          </div>
        ))}
      </dl>

      {o.extraFeeLines && o.extraFeeLines.length > 0 && (
        <ul className="space-y-1 border-t border-slate-800 pt-2 text-xs text-slate-300">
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
