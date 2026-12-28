import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AiGuidesSection } from '../home/AiGuidesSection';
import { PROGRESS_KEY } from '../../lib/aiProgress';

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});
afterEach(cleanup);

describe('AiGuidesSection', () => {
  it('đổi tab thì đổi danh sách bài', async () => {
    const user = userEvent.setup();
    render(<AiGuidesSection />);
    expect(screen.getByRole('tab', { name: 'Tất cả' })).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByRole('tab', { name: /THCS/ }));
    expect(screen.queryByText('Tra nguồn và danh mục tham khảo')).toBeNull();
    expect(screen.getByText('AI là gì, và không là gì')).toBeInTheDocument();
  });

  it('mở bài, xem gợi ý, tự chấm và lưu tiến độ', async () => {
    const user = userEvent.setup();
    render(<AiGuidesSection />);
    await user.click(screen.getByRole('tab', { name: /THCS/ }));
    await user.click(screen.getByRole('button', { name: /Kiểm chứng thông tin AI đưa ra/ }));
    await user.click(screen.getAllByRole('button', { name: /Xem gợi ý 1\// })[0] as HTMLElement);
    expect(screen.getByText(/Gợi ý 1:/)).toBeInTheDocument();
    const submit = screen.getAllByRole('button', { name: 'Xem điểm của tôi' })[0] as HTMLButtonElement;
    expect(submit).toBeDisabled();
    await user.click(screen.getAllByRole('radio', { name: /^4 điểm/ })[0] as HTMLElement);
    expect(submit).toBeEnabled();
    await user.click(submit);
    expect(screen.getByText(/Tốt rồi! Bạn đạt 4\/4/)).toBeInTheDocument();
    const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? '{}');
    expect(saved.lessons['kiem-chung-thong-tin'].exercises['t02-phan-tram-lop-7a']).toEqual({ score: 4, max: 4 });
  });

  it('thư viện xem thêm: lọc theo chủ đề, link mở tab mới', async () => {
    const user = userEvent.setup();
    render(<AiGuidesSection />);
    await user.click(screen.getByText(/^Xem thêm từ kênh/));
    expect(screen.getByRole('link', { name: /Bài viết: AI agent khác gì chatbot/ })).toHaveAttribute('rel', 'noopener noreferrer');
    await user.selectOptions(screen.getByLabelText('Chủ đề'), 'tren-may');
    expect(screen.queryByRole('link', { name: /AI agent khác gì chatbot/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Video: Tập 4/ })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=ZEDIS52VwHo');
  });

  it('mở bằng hash tự mở đúng bài', () => {
    window.history.replaceState(null, '', '/#hoc-cung-ai/thcs/hoi-dung-cach');
    render(<AiGuidesSection />);
    expect(screen.getByRole('button', { name: /Hỏi AI sao cho ra/ })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('tab', { name: /THCS/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('localStorage ném lỗi thì không crash và báo nhẹ', async () => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('quota');
    };
    try {
      const user = userEvent.setup();
      render(<AiGuidesSection />);
      await user.click(screen.getByRole('tab', { name: /Sinh viên/ }));
      await user.click(screen.getByRole('button', { name: /Giao việc cho AI nhưng giữ khâu duyệt/ }));
      await user.click(screen.getByRole('checkbox', { name: /đã đọc/ }));
      expect(screen.getByRole('status')).toHaveTextContent('Không lưu được tiến độ');
    } finally {
      Storage.prototype.setItem = orig;
    }
  });
});
