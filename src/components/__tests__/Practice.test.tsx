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

  it('id lạ thì báo không tìm thấy', () => {
    renderWithSite(<PracticeLessonPage slug="khong-co" />);
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveTextContent(/Học thử/);
  });
});

describe('Học thử – MOS, trắc nghiệm', () => {
  it('Excel: chấm thiếu thì nhắc đủ phần, làm đủ thì hoàn thành', async () => {
    const user = userEvent.setup();
    renderWithSite(<PracticeLessonPage slug="excel" />);
    await user.click(screen.getByRole('button', { name: 'Chấm tiêu chí MOS' }));
    expect(screen.getByText(/=SUM\(\.\.\.\) \(cộng 25\.000 \+ 12\.000 \+ 18\.000\)/)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/Kết quả ô =SUM/), '55.000');
    await user.selectOptions(screen.getByLabelText(/khoản nào đứng đầu/), 'Chi sách tham khảo');
    for (const box of screen.getAllByRole('checkbox')) await user.click(box);
    await user.click(screen.getByRole('button', { name: 'Chấm tiêu chí MOS' }));
    expect(stored()).toEqual(['excel']);
    expect(screen.getByRole('link', { name: /Bài tiếp:/ })).toHaveAttribute('href', '/hoc-thu/word');
  });

  it('dữ liệu: chọn sai có phản hồi, đúng cả 2 câu thì hoàn thành; bảng có tiêu đề cột', async () => {
    const user = userEvent.setup();
    renderWithSite(<PracticeLessonPage slug="dulieu" />);
    expect(screen.getByRole('columnheader', { name: 'Lượt mượn sách' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Tuần 2 \(từ 12 lên 18/ }));
    expect(screen.getByText(/tăng thêm 6 lượt/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Tuần 3 \(giảm/ }));
    expect(stored()).toEqual([]);
    await user.click(screen.getByRole('button', { name: /Gấp 2 lần/ }));
    expect(stored()).toEqual(['dulieu']);
  });

  it('Word: cần tích đủ tiêu chí tự kiểm mới hoàn thành; link ngoài mở tab mới an toàn', async () => {
    const user = userEvent.setup();
    renderWithSite(<PracticeLessonPage slug="word" />);
    const ext = screen.getByRole('link', { name: /Microsoft/ });
    expect(ext).toHaveAttribute('target', '_blank');
    expect(ext).toHaveAttribute('rel', 'noopener noreferrer');
    const { INTERACTIVE_LESSONS } = await import('../../content/practice/lessons');
    const l = INTERACTIVE_LESSONS.word;
    if (l?.kind !== 'practice-quiz') throw new Error('word');
    for (const q of l.questions) await user.click(screen.getByRole('button', { name: q.options.find((o) => o.correct)!.label.replace(/`/g, '') }));
    expect(stored()).toEqual([]);
    for (const box of screen.getAllByRole('checkbox')) await user.click(box);
    expect(stored()).toEqual(['word']);
  });
});
