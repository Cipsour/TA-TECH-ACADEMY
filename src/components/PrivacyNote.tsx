import React from 'react';
import { PATHS } from '../lib/router';

/** Dưới nút gửi của các form. Mở tab mới để không mất nội dung đang điền. */
export const PrivacyNote: React.FC = () => (
  <p className="text-base text-ink-muted text-center">
    Thông tin chỉ dùng để thầy liên hệ và xếp lớp.{' '}
    <a href={PATHS.privacy} target="_blank" rel="noopener" className="inline-block py-1 font-semibold text-accent-ink underline underline-offset-4">Xem quyền riêng tư</a>
  </p>
);
