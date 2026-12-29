import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CAREERS } from '../../../content/careers';
import { DOCS, TRACKS } from '../../../content/learn';
import { SiteActionsProvider } from '../../../context/SiteActions';
import { CareersPage } from '../CareersPage';

const open = () => render(<SiteActionsProvider><CareersPage /></SiteActionsProvider>);

describe('Trang Hướng nghiệp', () => {
  it('mọi lộ trình, tài liệu được gợi ý đều có thật; đáp án nằm trong lựa chọn', () => {
    const tracks = new Set(TRACKS.map((t) => t.slug));
    const docs = new Set(DOCS.map((d) => d.slug));
    for (const c of CAREERS) {
      for (const slug of Object.values(c.tracks).flat()) expect(tracks.has(slug), slug).toBe(true);
      for (const slug of c.docs) expect(docs.has(slug), slug).toBe(true);
      expect(c.quiz.options[c.quiz.correct]).toBeDefined();
    }
  });

  it('chưa chọn → thấy cả bốn hướng; chọn đủ → gợi ý, làm thử, lộ trình theo cấp học', async () => {
    const user = userEvent.setup();
    open();
    for (const c of CAREERS) expect(screen.getByRole('heading', { name: c.name })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Làm trò chơi' }));
    expect(screen.getByText('Chọn thêm cấp học để xem gợi ý.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'THPT' }));
    expect(screen.getByText('Gợi ý cho em: Phát triển game.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Khoa học dữ liệu' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Làm game 2D với Godot/ })).toHaveAttribute('href', '/lo-trinh/lam-game-godot');

    const quiz = screen.getByRole('group', { name: /nhặt đồng xu/ });
    await user.click(within(quiz).getByRole('button', { name: 'Mỗi giây' }));
    expect(screen.getByText('Chưa đúng, em thử chọn lại.')).toBeInTheDocument();
    await user.click(within(quiz).getByRole('button', { name: 'Khi chạm đồng xu' }));
    expect(screen.getByText(/^Đúng rồi\./)).toBeInTheDocument();
  });

  it('đổi hướng thì câu trả lời cũ không còn', async () => {
    const user = userEvent.setup();
    open();
    await user.click(screen.getByRole('button', { name: 'THCS' }));
    await user.click(screen.getByRole('button', { name: 'Giải đố' }));
    await user.click(screen.getByRole('button', { name: '32' }));
    await user.click(screen.getByRole('button', { name: 'Xây ứng dụng' }));
    expect(screen.queryByText(/^Đúng rồi/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Em chưa rõ' }));
    expect(screen.getByText(/Chưa rõ cũng không sao/)).toBeInTheDocument();
  });
});
