import React from 'react';
import type { Intake } from '../data/offerings';

/** Số chỗ còn lại; không hiện gì khi chưa lấy được số thật từ máy chủ. */
export const SeatsLeft: React.FC<{ intake: Intake }> = ({ intake: { seatsLeft } }) => {
  if (seatsLeft === undefined) return null;
  return (
    <span className={`mt-1 block text-[15px] font-semibold ${seatsLeft === 0 ? 'text-warn' : 'text-success'}`}>
      {seatsLeft === 0 ? 'Hết chỗ, đang nhận danh sách chờ' : `Còn ${seatsLeft} chỗ`}
    </span>
  );
};

/** Chữ trên nút: giữ chỗ ngay trên web khi có số chỗ thật, còn lại qua Zalo. */
export function holdLabel(intake: Intake | undefined): string {
  if (intake?.seatsLeft === undefined) return 'Giữ chỗ qua Zalo';
  return intake.seatsLeft === 0 ? 'Vào danh sách chờ' : 'Giữ chỗ';
}
