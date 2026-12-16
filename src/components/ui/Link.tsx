import React from 'react';

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  /** Chạy trước khi trình duyệt chuyển trang (vd. gửi event). */
  onNavigate?: () => void;
}

/** Link nội bộ. Bản live chuyển trang bằng tải lại (mỗi route là một URL thật), nên chỉ cần <a href>. */
export const Link: React.FC<LinkProps> = ({ to, onNavigate, onClick, children, ...rest }) => (
  <a
    href={to}
    onClick={(e) => {
      onClick?.(e);
      onNavigate?.();
    }}
    {...rest}
  >
    {children}
  </a>
);
