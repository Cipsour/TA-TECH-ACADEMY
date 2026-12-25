import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithSite, gtagEvents } from '../../test/utils';
import { GameCoursePage } from '../course/GameCoursePage';
import { CaseStudyPage } from '../case-study/CaseStudyPage';
import { IntroVideoSection } from '../home/IntroVideoSection';
import { parseRoute } from '../../lib/router';

describe('trang khóa học game 2D (chuyển từ vps-live)', () => {
  it('route và màn hình đầu: dạy gì, cho ai, bấm đâu; học phí có câu dẫn Zalo', () => {
    expect(parseRoute('/khoa-hoc/lap-trinh-game-2d')).toEqual({ page: 'game-course' });
    expect(parseRoute('/case-study/worse-and-worse')).toEqual({ page: 'case-study' });
    expect(parseRoute('/khoa-hoc/khac').page).toBe('not-found');
    renderWithSite(<GameCoursePage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Con tự làm game từ chính tranh vẽ của mình');
    expect(screen.getAllByText(/16 buổi × 90 phút/).length).toBeGreaterThan(0);
    expect(screen.getByText('Hỏi học phí qua Zalo, trả lời trong ngày')).toBeInTheDocument();
    expect(screen.queryByText(/Xem hành trình/)).not.toBeInTheDocument();
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.tuananhtinhoc.info.vn/khoa-hoc/lap-trinh-game-2d');
  });

  it('bấm giai đoạn đổi danh sách buổi; Zalo gửi đúng vị trí; mở FAQ gửi faq_open', async () => {
    const { container } = renderWithSite(<GameCoursePage />);
    await userEvent.click(screen.getByRole('tab', { name: /Hệ thống game/ }));
    expect(within(screen.getByRole('tabpanel')).getAllByText('Thanh chỉ số').length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole('button', { name: /Đăng ký học thử miễn phí qua Zalo/ })[0]!);
    expect(gtagEvents().filter((e) => e.name === 'zalo_click')[0]?.params.location).toBe('hero');
    const d = container.querySelector('details') as HTMLDetailsElement;
    await act(async () => {
      d.open = true;
      d.dispatchEvent(new Event('toggle'));
    });
    expect(gtagEvents().some((e) => e.name === 'faq_open')).toBe(true);
  });

  it('có đủ 5 minh họa tương tác của PR #7', async () => {
    renderWithSite(<GameCoursePage />);
    expect(screen.getAllByRole('heading', { name: /Đi bộ và va tường|Vòng lặp của mọi game|Hội thoại|Thanh chỉ số|Ngày và đêm/ }).length).toBeGreaterThanOrEqual(5);
  });

  it('case study chưa công bố: trang tạm ẩn, noindex, có link về khóa học', () => {
    renderWithSite(<CaseStudyPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Case study đang tạm ẩn');
    expect(screen.getByRole('link', { name: 'Xem khóa học' })).toHaveAttribute('href', '/khoa-hoc/lap-trinh-game-2d');
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });
});

describe('video giới thiệu trang chủ (chuyển từ PR #8)', () => {
  it('có video không tự phát, phát thì ẩn nút Zalo nổi, dừng thì hiện lại; nút làm test mở bài test', async () => {
    renderWithSite(<IntroVideoSection />);
    const video = screen.getByLabelText('Video giới thiệu khóa học TA Tech Academy') as HTMLVideoElement;
    expect(video).toHaveAttribute('src', '/assets/videos/gioi-thieu-khoa-hoc.mp4');
    expect(video.autoplay).toBe(false);
    fireEvent.play(video);
    expect(document.documentElement).toHaveAttribute('data-video-playing');
    fireEvent.pause(video);
    expect(document.documentElement).not.toHaveAttribute('data-video-playing');
    await userEvent.click(screen.getByRole('button', { name: /Làm bài test đầu vào/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
