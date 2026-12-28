import React from 'react';
import { navigate } from '../../lib/router';

/** Link nội bộ: có href thật (SEO, mở tab mới) nhưng chuyển trang không tải lại. */
export const Link: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }> = ({ href, onClick, ...rest }) => (
  <a
    href={href}
    onClick={(e) => {
      onClick?.(e);
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(href);
    }}
    {...rest}
  />
);
