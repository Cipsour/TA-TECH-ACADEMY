import React from 'react';
import { navigate } from '../../lib/usePathname';

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  onNavigate?: () => void;
}

/** Link nội bộ không tải lại trang; vẫn là <a href> thật nên mở tab mới/copy link được. */
export const Link: React.FC<LinkProps> = ({ to, onNavigate, onClick, children, ...rest }) => (
  <a
    href={to}
    onClick={(e) => {
      onClick?.(e);
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onNavigate?.();
      navigate(to);
    }}
    {...rest}
  >
    {children}
  </a>
);
