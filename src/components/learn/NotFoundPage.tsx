import React from 'react';
import { PATHS } from '../../lib/router';
import { buttonClass } from '../ui/Button';
import { Link } from '../ui/Link';
import { usePage } from './head';
import { NOT_FOUND_META } from './meta';
import { Container, PageTitle } from './PageParts';

export const NotFoundPage: React.FC = () => {
  usePage(NOT_FOUND_META);
  return (
    <Container className="py-16 sm:py-24">
      <PageTitle eyebrow="Lỗi 404" title="Không tìm thấy trang này" intro="Đường dẫn có thể đã đổi hoặc gõ thiếu. Thử một trong các trang dưới đây." />
      <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3">
        <Link href={PATHS.home} className={buttonClass('primary', 'lg')}>Về trang chủ</Link>
        <Link href={PATHS.tracks} className={buttonClass('outline', 'lg')}>Xem lộ trình học</Link>
        <Link href={PATHS.docs} className={buttonClass('outline', 'lg')}>Xem tài liệu miễn phí</Link>
      </div>
    </Container>
  );
};
