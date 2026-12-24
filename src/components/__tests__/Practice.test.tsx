import { afterEach, describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithSite } from '../../test/utils';
import { PracticeLessonPage } from '../practice/PracticeLessonPage';

afterEach(() => window.localStorage.clear());

const stored = () => JSON.parse(window.localStorage.getItem('ta_practice_done_v1') ?? '[]') as string[];

describe('Học thử – bài HSG', () => {
  it('đường ngắn nhất: ô trống/sai thì nhắc, đúng thì hoàn thành và mở câu thử thách', async () => {
    const user = userEvent.setup();
    renderWithSite(<PracticeLessonPage slug="timduong" />);
    const check = () => user.click(screen.getAllByRole('button', { name: 'Kiểm tra' })[0]!);
    await check();
    expect(screen.getByText('Em nhập một số nhé.')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: /quãng đường ngắn nhất dài/ }), '9');
    await check();
    expect(screen.getByText(/cộng AB \+ BC/)).toBeInTheDocument();
    expect(stored()).toEqual([]);
    const input = screen.getByRole('textbox', { name: /quãng đường ngắn nhất dài/ });
    await user.clear(input);
    await user.type(input, '7');
    await check();
    expect(stored()).toEqual(['timduong']);
    expect(screen.getByRole('textbox', { name: /Thử thách nâng cao/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Bài tiếp:/ })).toHaveAttribute('href', '/hoc-thu/vnoj');
  });

  it('tìm kiếm nhị phân: đề bài hiện code, bấm đúng 2 bước thì tìm thấy', async () => {
    const user = userEvent.setup();
    const { container } = renderWithSite(<PracticeLessonPage slug="hsg" />);
    expect(container.textContent).not.toContain('`');
    expect(screen.getByText('mid = (L + R) // 2').tagName).toBe('CODE');
    await user.click(screen.getByRole('button', { name: /Chỉ số 3,/ }));
    expect(screen.getByRole('button', { name: /Chỉ số 0,/ })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Chỉ số 5,/ }));
    expect(screen.getByText(/sau 2 lần so sánh/)).toBeInTheDocument();
    expect(stored()).toEqual(['hsg']);
  });

  it('subtask: chọn sai chưa hoàn thành, chọn Prefix Sum thì hoàn thành', async () => {
    const user = userEvent.setup();
    renderWithSite(<PracticeLessonPage slug="ioi" />);
    await user.click(screen.getByRole('button', { name: /2 vòng lặp lồng nhau/ }));
    expect(stored()).toEqual([]);
    await user.click(screen.getByRole('button', { name: /Prefix Sum/ }));
    expect(screen.getByRole('button', { name: /Prefix Sum/ })).toHaveAttribute('aria-pressed', 'true');
    expect(stored()).toEqual(['ioi']);
    expect(screen.getByRole('link', { name: /Xem lộ trình/ })).toHaveAttribute('href', '/lo-trinh/hsg-tin-hoc');
  });

  it('bài chưa mở thì báo không tìm thấy', () => {
    renderWithSite(<PracticeLessonPage slug="excel" />);
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveTextContent(/Excel/);
  });
});
