import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ParentReport } from '../../../lib/lms/contract';
import { ParentPage, workStatus } from '../ParentPage';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const reply = (status: number, body: object) => vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify(body), { status }));
const work = (p: Partial<ParentReport['classes'][number]['assignments'][number]>) => ({ title: 'Bài 1', dueAt: null, maxScore: 10, status: 'missing' as const, isLate: false, score: null, feedback: '', ...p });

describe('Trang phụ huynh', () => {
  it('mã thiếu ký tự không gửi; mã sai báo lỗi từ máy chủ', async () => {
    const fetchSpy = reply(404, { success: false, error: 'Mã chưa đúng hoặc đã được thay.' });
    vi.stubGlobal('fetch', fetchSpy);
    const user = userEvent.setup();
    render(<ParentPage />);
    await user.type(screen.getByLabelText('Mã phụ huynh'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
    expect(screen.getByRole('alert')).toHaveTextContent('12 chữ và số');
    expect(fetchSpy).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText('Mã phụ huynh'), 'd-efgh-jkmn');
    await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Mã chưa đúng');
  });

  it('hiện điểm danh, điểm, nhận xét; đóng kết quả thì mất khỏi màn hình', async () => {
    const report: ParentReport = {
      studentName: 'Trần Văn An',
      classes: [{
        name: 'Python 1', schedule: 'T7', status: 'active',
        sessions: [{ number: 1, date: '2026-12-01', title: 'Biến', attendance: 'late' }, { number: 2, date: '2026-12-08', title: 'Vòng lặp', attendance: 'absent' }, { number: 3, date: '2099-01-01', title: 'Hàm', attendance: null }],
        assignments: [work({ status: 'graded', score: 8.5, feedback: 'Tốt' }), work({ title: 'Bài 2' })],
      }],
    };
    vi.stubGlobal('fetch', reply(200, { success: true, report }));
    const user = userEvent.setup();
    render(<ParentPage />);
    await user.type(screen.getByLabelText('Mã phụ huynh'), 'k7mp-x3qa-9wte');
    await user.click(screen.getByRole('button', { name: 'Xem kết quả' }));
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Trần Văn An');
    expect(screen.getAllByText('1/2')).toHaveLength(2); // 1/2 buổi, 1/2 bài
    expect(screen.getByText('8,5/10 điểm')).toBeInTheDocument();
    expect(screen.getByText('Sắp học')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Đóng kết quả' }));
    expect(screen.queryByText(/Trần Văn An/)).toBeNull();
    expect(screen.getByLabelText('Mã phụ huynh')).toHaveValue('');
  });

  it('trạng thái bài tập', () => {
    const now = new Date('2026-12-23T00:00:00Z');
    expect(workStatus(work({ dueAt: '2026-12-22T00:00:00Z' }), now)).toBe('Chưa nộp, đã quá hạn');
    expect(workStatus(work({ dueAt: '2026-12-24T00:00:00Z' }), now)).toBe('Chưa nộp');
    expect(workStatus(work({ status: 'returned' }), now)).toBe('Thầy yêu cầu làm lại');
  });
});
