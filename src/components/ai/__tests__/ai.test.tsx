import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { lessons } from '../../../content/ai/lessons';
import { library } from '../../../content/ai/library';
import { AiLessonPage } from '../AiLessonPage';
import { AiLibraryPage } from '../AiLibraryPage';
import { AiModel } from '../AiModels';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe('Học cùng AI', () => {
  it('chỉ hoàn thành được sau khi trả lời đúng và đối chiếu; mục lục nhớ tiến độ', async () => {
    const user = userEvent.setup();
    const view = render(<AiLessonPage slug="bai-01" />);
    const a = lessons[1]!;
    const wrong = a.choices.find((_, i) => i !== a.answer)!;
    await user.click(screen.getByRole('radio', { name: wrong }));
    await user.click(screen.getByRole('button', { name: 'Đối chiếu với thầy' }));
    expect(screen.queryByRole('button', { name: /hoàn thành bài/ })).toBeNull();
    await user.click(screen.getByRole('radio', { name: a.choices[a.answer]! }));
    await user.click(screen.getByRole('button', { name: /hoàn thành bài/ }));
    expect(screen.getByText('Đã hoàn thành bài này.')).toBeInTheDocument();
    view.unmount();

    render(<AiLibraryPage />);
    expect(screen.getByRole('link', { name: 'Học tiếp bài 2' })).toHaveAttribute('href', '/hoc-cung-ai/bai-02');
    expect(screen.getByText('48 bài')).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByText('47 bài')).toBeInTheDocument();
  });

  it('dữ liệu tiến độ hỏng hoặc trình duyệt chặn lưu không làm sập trang', async () => {
    localStorage.setItem('ta_ai_completed_v1', '{hỏng');
    render(<AiLibraryPage />);
    expect(screen.getByRole('link', { name: 'Bắt đầu bài 1' })).toBeInTheDocument();
    cleanup();
    const user = userEvent.setup();
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('chặn'); });
    render(<AiLessonPage slug="bai-02" />);
    await user.click(screen.getByRole('radio', { name: lessons[2]!.choices[lessons[2]!.answer]! }));
    await user.click(screen.getByRole('button', { name: 'Đối chiếu với thầy' }));
    await user.click(screen.getByRole('button', { name: /hoàn thành bài/ }));
    expect(screen.getByText(/không cho lưu tiến độ/)).toBeInTheDocument();
    spy.mockRestore();
  });

  it('mọi bài đều vẽ được; slug lạ ra trang không tìm thấy', () => {
    for (const l of library) {
      const { unmount } = render(<AiLessonPage slug={`bai-${String(l.id).padStart(2, '0')}`} />);
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(l.title);
      unmount();
    }
    render(<AiLessonPage slug="bai-99" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Không tìm thấy');
  }, 30_000);

  it('thẻ ôn lật được và về mặt trước khi sang thẻ mới', async () => {
    const user = userEvent.setup();
    const { container } = render(<AiModel id={15} />);
    const card = within(container).getByRole('button', { name: /Thiết bị nhập chữ/ });
    await user.click(card);
    expect(card).toHaveTextContent('Bàn phím');
    await user.click(screen.getByRole('button', { name: 'Thẻ tiếp theo' }));
    expect(card).toHaveTextContent('Hiển thị hình ảnh');
  });
});
