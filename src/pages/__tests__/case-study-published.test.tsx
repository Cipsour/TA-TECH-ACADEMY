import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../content/case-studies/worse-and-worse', async () => {
  const { caseStudySchema } = await import('../../content/schema');
  const media = { kind: 'image', src: '/case-study/worse-and-worse/x.webp', alt: 'Ảnh nhân vật vẽ chì', consentConfirmed: true };
  return {
    WORSE_AND_WORSE: caseStudySchema.parse({
      published: true,
      penName: null,
      gameName: 'Worse and Worse',
      startingPoint: ['Một cuốn sổ ý tưởng 5 trang vẽ chì'],
      scope: [{ item: 'Bối cảnh', demo: 'Phòng ngủ', later: 'Lớp học' }],
      milestones: [
        { id: 'moc-1', name: 'Mốc 1', sessionRange: [1, 4], goal: 'Đi quanh 2 phòng', status: 'hoan-thanh', doneDate: '2027-01-20', media: [media], note: 'Bị xuyên tường, sửa bằng khung va chạm' },
        { id: 'moc-2', name: 'Mốc 2', sessionRange: [5, 8], goal: 'Hội thoại ngày đầu', status: 'dang-lam' },
        { id: 'moc-3', name: 'Mốc 3', sessionRange: [9, 12], goal: 'Chơi liền', status: 'chua-bat-dau' },
        { id: 'moc-4', name: 'Mốc 4', sessionRange: [13, 16], goal: 'Ra mắt', status: 'chua-bat-dau' },
      ],
      journal: [
        { date: '2026-12-15', title: 'Nhận sổ', body: 'Lên lộ trình' },
        { date: '2027-01-20', title: 'Xong mốc 1', body: 'Fish đi qua 2 phòng' },
      ],
      cover: null,
      startingMedia: [],
    }),
  };
});

import { WorseAndWorseCaseStudy as App } from '../WorseAndWorseCaseStudy';

beforeEach(() => window.history.pushState({}, '', '/case-study/worse-and-worse'));

describe('case study đã published', () => {
  it('hiện tiến độ 25%, mốc hiện tại, ngày cập nhật lấy từ nhật ký mới nhất', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Worse and Worse');
    expect(screen.getByText('Tiến độ 25%')).toBeInTheDocument();
    expect(screen.getByText('Mốc hiện tại: Mốc 2')).toBeInTheDocument();
    expect(screen.getByText('Cập nhật lần cuối 20/01/2027')).toBeInTheDocument();
  });
  it('mốc chưa đến chỉ hiện mục tiêu và nhãn "Sắp tới", không có ảnh; mốc xong có ảnh và ghi chú thật', () => {
    render(<App />);
    expect(screen.getAllByText('Sắp tới')).toHaveLength(2);
    expect(screen.getAllByRole('img')).toHaveLength(1);
    expect(screen.getByText(/sửa bằng khung va chạm/)).toBeInTheDocument();
  });
  it('nhật ký mới nhất nằm trên cùng', () => {
    render(<App />);
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titles.indexOf('Xong mốc 1')).toBeLessThan(titles.indexOf('Nhận sổ'));
  });
  it('ảnh lỗi tải → hiện chữ mô tả, không vỡ trang', async () => {
    render(<App />);
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.error(screen.getByRole('img'));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('Ảnh nhân vật vẽ chì')).toBeInTheDocument();
  });
  it('có JSON-LD Article và cho phép index', () => {
    render(<App />);
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    expect(document.head.querySelector('script[type="application/ld+json"]')?.textContent).toContain('"Article"');
  });
});
