import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';
import { gtagEvents } from '../../test/utils';

const go = async (path: string) => {
  window.history.pushState({}, '', path);
};

beforeEach(() => {
  window.history.pushState({}, '', '/');
});

describe('trang khóa học game 2D', () => {
  it('màn hình đầu: dạy gì, cho ai, bấm đâu; học phí/lịch có câu dẫn Zalo khi chưa công bố', async () => {
    await go('/khoa-hoc/lap-trinh-game-2d');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Con tự làm game từ chính tranh vẽ của mình');
    expect(screen.getAllByText(/16 buổi × 90 phút/).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /Đăng ký học thử/ }).length).toBeGreaterThan(0);
    expect(screen.getByText('Hỏi học phí qua Zalo, trả lời trong ngày')).toBeInTheDocument();
    expect(screen.getAllByText(/0901\.315\.275/).length).toBeGreaterThan(0);
  });
  it('không hiện thẻ/link case study khi chưa published', async () => {
    await go('/khoa-hoc/lap-trinh-game-2d');
    render(<App />);
    expect(screen.queryByText(/Xem hành trình/)).not.toBeInTheDocument();
  });
  it('bấm giai đoạn đổi danh sách buổi', async () => {
    await go('/khoa-hoc/lap-trinh-game-2d');
    render(<App />);
    await userEvent.click(screen.getByRole('tab', { name: /Hệ thống game/ }));
    const panel = screen.getByRole('tabpanel');
    expect(within(panel).getAllByText('Thanh chỉ số').length).toBeGreaterThan(0);
  });
  it('Zalo gửi zalo_click đúng vị trí, bấm đúp trong 1 giây chỉ tính 1 lần', async () => {
    await go('/khoa-hoc/lap-trinh-game-2d');
    render(<App />);
    const btn = screen.getAllByRole('button', { name: /Đăng ký học thử miễn phí qua Zalo/ })[0];
    fireEvent.click(btn);
    fireEvent.click(btn);
    const clicks = gtagEvents().filter((e) => e.name === 'zalo_click');
    expect(clicks).toHaveLength(1);
    expect(clicks[0].params.location).toBe('hero');
    expect(window.open).toHaveBeenCalledTimes(1);
  });
  it('mở FAQ gửi faq_open', async () => {
    await go('/khoa-hoc/lap-trinh-game-2d');
    const { container } = render(<App />);
    const d = container.querySelector('details') as HTMLDetailsElement;
    await act(async () => {
      d.open = true;
      d.dispatchEvent(new Event('toggle'));
    });
    expect(gtagEvents().some((e) => e.name === 'faq_open')).toBe(true);
  });
  it('đặt title và canonical của trang', async () => {
    await go('/khoa-hoc/lap-trinh-game-2d');
    render(<App />);
    expect(document.title).toContain('lập trình game 2D');
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.tuananhtinhoc.info.vn/khoa-hoc/lap-trinh-game-2d');
  });
});

describe('case study', () => {
  it('chưa published → trang tạm ẩn có link về khóa học, không 404 và không lộ nội dung', async () => {
    await go('/case-study/worse-and-worse');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Case study đang tạm ẩn');
    expect(screen.getByRole('link', { name: 'Xem khóa học' })).toHaveAttribute('href', '/khoa-hoc/lap-trinh-game-2d');
    expect(screen.queryByText(/sổ vẽ tay/)).not.toBeInTheDocument();
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });
});

describe('điều hướng', () => {
  it('trang chủ có link tới khóa học và bấm không tải lại trang', async () => {
    render(<App />);
    const link = screen.getAllByRole('link', { name: /lập trình game 2D/ })[0];
    expect(link).toHaveAttribute('href', '/khoa-hoc/lap-trinh-game-2d');
    await userEvent.click(link);
    expect(window.location.pathname).toBe('/khoa-hoc/lap-trinh-game-2d');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Con tự làm game');
  });
});
