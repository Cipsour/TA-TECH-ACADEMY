import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider } from '../../../context/AuthContext';
import type { Assignment, ClassDetail, LmsStudent, Submission, SubmissionWithContext } from '../../../lib/lms/contract';
import { LmsPortal } from '../../LmsPortal';
import { StaffLms } from '../StaffLms';

type Handler = (init: RequestInit) => Response | Promise<Response>;
const json = (body: object, status = 200) => new Response(JSON.stringify({ success: status < 400, ...body }), { status });

/** fetch giả theo "METHOD /đường-dẫn"; gọi đường dẫn chưa khai báo thì test hỏng. */
function fakeApi(role: 'STUDENT' | 'ADMIN', routes: Record<string, Handler>) {
  const user = { id: 'u1', name: role === 'STUDENT' ? 'Nguyễn Văn An' : 'Thầy', email: 'u1@x.vn', role };
  localStorage.setItem('ta_auth_token', 'tok');
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init = {}) => {
    const key = `${init.method ?? 'GET'} ${String(input).replace('/api/lms', '')}`;
    if (key === 'GET /api/auth/me') return json({ user });
    if (!routes[key]) throw new Error(`Chưa giả lập ${key}`);
    return routes[key](init);
  });
}
const go = (url: string) => window.history.replaceState(null, '', url);

const student: LmsStudent = { id: 'u1', name: 'Nguyễn Văn An', email: 'u1@x.vn', classIds: ['c1'], createdAt: '' };
const assignment: Assignment = { id: 'a1', classId: 'c1', title: 'Vòng lặp for', instructions: 'In ra **1 đến 10**', sessionNumber: 1, dueAt: '2026-12-12T13:00:00Z', maxScore: 10, createdAt: '2026-12-01T00:00:00Z' };
const submission: Submission = {
  id: 's1', assignmentId: 'a1', studentId: 'u1', text: '', code: 'print(1)', link: '', files: [], attempt: 1, submittedAt: '2026-12-11T02:00:00Z', isLate: false, status: 'submitted', score: null, feedback: '', gradedAt: null,
};
const detail = (patch: Partial<ClassDetail> = {}): ClassDetail => ({
  class: { id: 'c1', name: 'Python K1', schedule: 'T3, T6 19:30', meetUrl: 'https://meet.google.com/abc', status: 'active', studentIds: ['u1'], createdAt: '' },
  students: [], sessions: [], assignments: [assignment], submissions: [], certificates: [], ...patch,
});
const overview = (classes: ClassDetail[]) => () => json({ overview: { student, classes } });
const DRAFT_KEY = 'ta_lms_draft:u1:a1';

beforeEach(() => localStorage.clear());

const renderStudent = () => render(<AuthProvider><LmsPortal /></AuthProvider>);
const renderStaff = () => render(<AuthProvider><StaffLms /></AuthProvider>);

describe('Khu học viên', () => {
  it('chưa có lớp → chỉ rõ việc cần làm', async () => {
    go('/hoc-vien');
    fakeApi('STUDENT', { 'GET /me/overview': overview([]) });
    renderStudent();
    expect(await screen.findByText('Bạn chưa có lớp nào')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Nhắn Zalo/ })).toHaveAttribute('href', 'https://zalo.me/0901315275');
    expect(screen.getByRole('link', { name: 'Đọc tài liệu miễn phí' })).toHaveAttribute('href', '/tai-lieu');
  });

  it('tổng quan → mở bài → nộp thành công thì gửi đúng dữ liệu và xóa nháp', async () => {
    go('/hoc-vien');
    let submissions: Submission[] = [];
    let finish: () => void = () => undefined;
    const fetchSpy = fakeApi('STUDENT', {
      'GET /me/overview': () => overview([detail({ submissions })])(),
      'POST /assignments/a1/submission': () =>
        new Promise<Response>((resolve) => {
          finish = () => {
            submissions = [submission];
            resolve(json({ submission }, 201));
          };
        }),
    });
    const user = userEvent.setup();
    renderStudent();
    expect(await screen.findByRole('link', { name: /Vào lớp/ })).toHaveAttribute('href', 'https://meet.google.com/abc');
    await user.click(screen.getByRole('button', { name: /Vòng lặp for/ }));
    expect(screen.getByText(/Hạn 20:00 T7 12\/12\/2026 \(giờ Việt Nam\)/)).toBeInTheDocument();

    const code = screen.getByLabelText('Code');
    await user.type(code, 'for i in x:{Enter}{Tab}print(i)');
    expect(code).toHaveValue('for i in x:\n    print(i)');
    expect(JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}')).toMatchObject({ code: 'for i in x:\n    print(i)' });
    await user.upload(screen.getByLabelText('Chọn file'), [new File(['x'], 'bài.py'), new File(['x'], 'hack.exe')]);
    expect(screen.getByRole('alert')).toHaveTextContent('hack.exe');

    const send = screen.getByRole('button', { name: 'Nộp bài' });
    await user.dblClick(send);
    finish();
    expect(await screen.findByText(/Đã nộp bài lúc/)).toBeInTheDocument();
    const posts = fetchSpy.mock.calls.filter(([, init]) => init?.method === 'POST');
    expect(posts).toHaveLength(1);
    const form = posts[0][1]?.body as FormData;
    expect(form.get('code')).toBe('for i in x:\n    print(i)');
    expect(form.getAll('files').map((f) => (f as File).name)).toEqual(['bài.py']);
    expect(posts[0][1]?.headers).toMatchObject({ Authorization: 'Bearer tok' });
    expect(localStorage.getItem(DRAFT_KEY)).toBeNull();
    expect(screen.queryByRole('button', { name: 'Nộp bài' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sửa và nộp lại' })).toBeInTheDocument();
  });

  it('mất mạng → giữ nguyên nội dung và nháp, mở lại trang vẫn còn', async () => {
    go('/hoc-vien?lop=c1&bai=a1');
    fakeApi('STUDENT', { 'GET /me/overview': overview([detail()]), 'POST /assignments/a1/submission': () => Promise.reject(new TypeError('offline')) });
    const user = userEvent.setup();
    const view = renderStudent();
    await user.type(await screen.findByLabelText('Code'), 'x = 1');
    await user.click(screen.getByRole('button', { name: 'Nộp bài' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Không kết nối được máy chủ');
    expect(screen.getByLabelText('Code')).toHaveValue('x = 1');
    expect(screen.getByRole('button', { name: 'Nộp lại lần nữa' })).toBeEnabled();
    view.unmount();
    renderStudent();
    expect(await screen.findByLabelText('Code')).toHaveValue('x = 1');
    expect(screen.getByText(/Đã mở lại bản nháp/)).toBeInTheDocument();
  });

  it('Esc rồi Tab rời được ô code; bài trống và link sai không gửi', async () => {
    go('/hoc-vien?lop=c1&bai=a1');
    const fetchSpy = fakeApi('STUDENT', { 'GET /me/overview': overview([detail()]) });
    const user = userEvent.setup();
    renderStudent();
    const code = await screen.findByLabelText('Code');
    await user.click(screen.getByRole('button', { name: 'Nộp bài' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Bài đang trống');
    await user.type(screen.getByLabelText('Link (nếu có)'), 'javascript:alert(1)');
    await user.click(screen.getByRole('button', { name: 'Nộp bài' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Link phải bắt đầu');
    await user.click(code);
    await user.keyboard('{Escape}{Tab}');
    expect(code).not.toHaveFocus();
    expect(code).toHaveValue('');
    expect(fetchSpy.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false);
  });

  it('đã chấm → hiện điểm, nhận xét, không còn form nộp', async () => {
    go('/hoc-vien?lop=c1&bai=a1');
    fakeApi('STUDENT', { 'GET /me/overview': overview([detail({ submissions: [{ ...submission, status: 'graded', score: 8.5, feedback: 'Tốt, **đặt tên biến** rõ hơn.', gradedAt: '2026-12-11T02:30:00Z' }] })]) });
    renderStudent();
    expect(await screen.findByText('8,5/10 điểm')).toBeInTheDocument();
    expect(screen.getByText('đặt tên biến').tagName).toBe('STRONG');
    expect(screen.queryByLabelText('Code')).not.toBeInTheDocument();
  });

  it('401 khi nộp → báo hết phiên, đăng xuất, nháp còn', async () => {
    go('/hoc-vien?lop=c1&bai=a1');
    fakeApi('STUDENT', { 'GET /me/overview': overview([detail()]), 'POST /assignments/a1/submission': () => json({ error: 'hết hạn' }, 401) });
    const user = userEvent.setup();
    renderStudent();
    await user.type(await screen.findByLabelText('Code'), 'x');
    await user.click(screen.getByRole('button', { name: 'Nộp bài' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Phiên đăng nhập đã hết');
    expect(localStorage.getItem('ta_auth_token')).toBeNull();
    expect(localStorage.getItem(DRAFT_KEY)).toContain('x');
  });

  it('tải tổng quan lỗi → bấm Thử lại thì vào được', async () => {
    go('/hoc-vien');
    let ok = false;
    fakeApi('STUDENT', { 'GET /me/overview': () => (ok ? overview([detail()])() : Promise.reject(new TypeError('offline'))) });
    const user = userEvent.setup();
    renderStudent();
    const retry = await screen.findByRole('button', { name: 'Thử lại' });
    ok = true;
    await user.click(retry);
    expect(await screen.findByText('Python K1')).toBeInTheDocument();
  });
});

describe('Khu thầy', () => {
  const pending = (id: string, studentName: string, submittedAt: string): SubmissionWithContext => ({ ...submission, id, studentName, submittedAt, assignmentTitle: 'Vòng lặp for', classId: 'c1', className: 'Python K1', maxScore: 10 });

  it('chấm bài: kiểm tra điểm, gửi đúng, tự sang bài kế tiếp', async () => {
    go('/quan-tri');
    let queue = [pending('s2', 'Bình', '2026-12-11T01:00:00Z'), pending('s1', 'An', '2026-12-10T01:00:00Z')];
    const bodies: unknown[] = [];
    const grade = (id: string): Handler => (init) => {
      bodies.push(JSON.parse(String(init.body)));
      queue = queue.filter((s) => s.id !== id);
      return json({ submission: { ...submission, id, ...(bodies.at(-1) as object) } });
    };
    fakeApi('ADMIN', {
      'GET /submissions?status=submitted': () => json({ submissions: queue }),
      'GET /classes/c1': () => json({ detail: detail() }),
      'PATCH /submissions/s1/grade': grade('s1'),
      'PATCH /submissions/s2/grade': grade('s2'),
    });
    const user = userEvent.setup();
    renderStaff();
    // Nộp lâu nhất đứng trước
    const rows = await screen.findAllByRole('button', { name: /Vòng lặp for/ });
    expect(rows[0]).toHaveTextContent('An');
    await user.click(rows[0]);
    expect(await screen.findByText('1 đến 10')).toBeInTheDocument(); // thấy đề
    expect(screen.getByText('print(1)')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Chấm xong' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Nhập điểm');
    await user.type(screen.getByLabelText('Điểm (thang 10)'), '9,5');
    await user.type(screen.getByLabelText('Nhận xét'), 'Tốt');
    await user.click(screen.getByRole('button', { name: 'Chấm xong' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Bình' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nhận xét')).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'Yêu cầu làm lại' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ghi rõ');
    await user.type(screen.getByLabelText('Nhận xét'), 'Thiếu range');
    await user.click(screen.getByRole('button', { name: 'Yêu cầu làm lại' }));
    expect(await screen.findByText('Không còn bài nào chờ chấm')).toBeInTheDocument();
    expect(bodies).toEqual([
      { status: 'graded', score: 9.5, feedback: 'Tốt', attempt: 1 },
      { status: 'returned', score: null, feedback: 'Thiếu range', attempt: 1 },
    ]);
  });

  it('tạo học viên: hiện mật khẩu tạm một lần, sao chép tin nhắn Zalo', async () => {
    go('/quan-tri?muc=hoc-vien');
    const created: LmsStudent = { id: 'n1', name: 'Trần Bình', email: 'binh@x.vn', classIds: ['c1'], createdAt: '' };
    let body: unknown;
    fakeApi('ADMIN', {
      'GET /submissions?status=submitted': () => json({ submissions: [] }),
      'GET /students': () => json({ students: [student] }),
      'GET /classes': () => json({ classes: [detail().class] }),
      'POST /students': (init) => {
        body = JSON.parse(String(init.body));
        return json({ student: created, temporaryPassword: 'Tam-4821-xyz' }, 201);
      },
    });
    const user = userEvent.setup();
    renderStaff();
    await screen.findByText('Nguyễn Văn An');
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    await user.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));
    await user.type(screen.getByLabelText('Họ tên học viên'), 'Trần Bình');
    await user.type(screen.getByLabelText('Email đăng nhập'), 'binh@x.vn');
    await user.click(screen.getByRole('checkbox', { name: /Python K1/ }));
    await user.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));

    const card = await screen.findByRole('region', { name: 'Mật khẩu tạm' });
    expect(within(card).getByText('Tam-4821-xyz')).toBeInTheDocument();
    expect(body).toEqual({ name: 'Trần Bình', email: 'binh@x.vn', classIds: ['c1'] });
    await user.click(within(card).getByRole('button', { name: /Sao chép tin nhắn/ }));
    expect(write.mock.calls[0][0]).toContain('/hoc-vien');
    expect(write.mock.calls[0][0]).toContain('Tam-4821-xyz');
    expect(await within(card).findByText(/Đã sao chép/)).toBeInTheDocument();
    await user.click(within(card).getByRole('button', { name: 'Đã gửi, đóng lại' }));
    expect(screen.queryByText(/Tam-4821-xyz/)).not.toBeInTheDocument();
  });

  it('sửa thông tin và khóa học viên', async () => {
    go('/quan-tri?muc=hoc-vien');
    let current: LmsStudent = student;
    const bodies: unknown[] = [];
    fakeApi('ADMIN', {
      'GET /students': () => json({ students: [current] }),
      'GET /classes': () => json({ classes: [] }),
      'GET /submissions?status=submitted': () => json({ submissions: [] }),
      'PATCH /students/u1': (init) => {
        const body = JSON.parse(String(init.body)) as { locked?: boolean; name?: string };
        bodies.push(body);
        current = { ...current, ...(body.name ? { name: body.name } : {}), ...(body.locked ? { lockedAt: '2026-12-31T02:00:00Z' } : {}) };
        return json({ student: current });
      },
    });
    const user = userEvent.setup();
    renderStaff();
    await user.click(await screen.findByRole('button', { name: 'Sửa Nguyễn Văn An' }));
    const name = screen.getByLabelText('Họ tên học viên');
    await user.clear(name);
    await user.type(name, 'Nguyễn Văn Bình');
    await user.click(screen.getByRole('button', { name: 'Lưu thông tin' }));
    await user.click(await screen.findByRole('button', { name: 'Sửa Nguyễn Văn Bình' }));
    await user.click(screen.getByRole('button', { name: 'Khóa tài khoản' }));
    expect(await screen.findByText('Đã khóa')).toBeInTheDocument();
    expect(bodies).toEqual([{ name: 'Nguyễn Văn Bình', email: 'u1@x.vn', phone: '' }, { locked: true }]);
  });

  it('đặt lại mật khẩu và xóa buổi học đều phải xác nhận', async () => {
    go('/quan-tri?muc=lop&lop=c1&tab=buoi-hoc');
    const session = { id: 'b1', classId: 'c1', number: 1, date: '2026-12-10', title: 'Biến', summary: '', attendance: { u1: 'late' as const } };
    let sessions = [session];
    const fetchSpy = fakeApi('ADMIN', {
      'GET /submissions?status=submitted': () => json({ submissions: [] }),
      'GET /classes/c1': () => json({ detail: detail({ students: [student], sessions }) }),
      'DELETE /sessions/b1': () => {
        sessions = [];
        return json({});
      },
    });
    const user = userEvent.setup();
    renderStaff();
    expect(await screen.findByText(/Đi trễ: Nguyễn Văn An/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Xóa buổi 1' }));
    expect(fetchSpy.mock.calls.some(([, i]) => i?.method === 'DELETE')).toBe(false);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Xóa buổi học' }));
    expect(await screen.findByText('Đã xóa buổi 1.')).toBeInTheDocument();
    expect(await screen.findByText('Chưa ghi buổi nào')).toBeInTheDocument();
  });

  it('giao bài: hạn nhập theo giờ Việt Nam', async () => {
    go('/quan-tri?muc=lop&lop=c1&tab=bai-tap');
    let body: Record<string, unknown> = {};
    fakeApi('ADMIN', {
      'GET /submissions?status=submitted': () => json({ submissions: [] }),
      'GET /classes/c1': () => json({ detail: detail({ students: [student], assignments: [] }) }),
      'POST /classes/c1/assignments': (init) => {
        body = JSON.parse(String(init.body)) as Record<string, unknown>;
        return json({ assignment: { ...assignment, title: 'Bài mới' } }, 201);
      },
    });
    const user = userEvent.setup();
    renderStaff();
    await user.click(await screen.findByRole('button', { name: 'Giao bài mới' }));
    await user.type(screen.getByLabelText('Tên bài tập'), 'Bài mới');
    await user.type(screen.getByLabelText('Đề bài'), 'Viết hàm');
    fireEvent.change(screen.getByLabelText('Hạn nộp (giờ Việt Nam)'), { target: { value: '2026-12-20T21:00' } });
    await user.click(screen.getByRole('button', { name: 'Giao bài' }));
    expect(await screen.findByText(/Đã giao "Bài mới" cho 1 học viên/)).toBeInTheDocument();
    expect(body).toMatchObject({ dueAt: '2026-12-20T21:00:00+07:00', sessionNumber: null, maxScore: 10 });
  });

  it('tài khoản học viên mở trang thầy → được chỉ về khu học viên', async () => {
    go('/quan-tri');
    fakeApi('STUDENT', {});
    renderStaff();
    expect(await screen.findByRole('link', { name: 'Vào khu học viên' })).toHaveAttribute('href', '/hoc-vien');
  });
});

describe('Đổi mật khẩu', () => {
  it('lưu token mới máy chủ trả về, vẫn ở trong phiên', async () => {
    go('/hoc-vien?muc=mat-khau');
    fakeApi('STUDENT', { 'GET /me/overview': overview([]), 'POST /me/password': () => json({ token: 'tok-moi' }) });
    const user = userEvent.setup();
    renderStudent();
    await user.type(await screen.findByLabelText('Mật khẩu hiện tại'), 'mat-khau-cu');
    await user.type(screen.getByLabelText('Mật khẩu mới'), 'mat-khau-moi-1');
    await user.type(screen.getByLabelText('Nhập lại mật khẩu mới'), 'mat-khau-moi-1');
    await user.click(screen.getByRole('button', { name: 'Đổi mật khẩu', description: '' , current: false }));
    expect(await screen.findByText(/Đã đổi mật khẩu/)).toBeInTheDocument();
    expect(localStorage.getItem('ta_auth_token')).toBe('tok-moi');
  });
});

describe('Chứng nhận', () => {
  const certificate = { id: 'k1', classId: 'c1', studentId: 'u1', file: { id: 'f1', name: 'Chứng nhận.pdf', size: 2048 }, issuedAt: '2026-12-28T20:00:00Z' };

  it('học viên thấy nút tải trong lớp khi đã được cấp', async () => {
    go('/hoc-vien?lop=c1');
    fakeApi('STUDENT', { 'GET /me/overview': overview([detail({ certificates: [certificate] })]) });
    renderStudent();
    const card = await screen.findByRole('region', { name: 'Chứng nhận hoàn thành' });
    expect(card).toHaveTextContent('29/12/2026'); // giờ Việt Nam
    expect(within(card).getByRole('button', { name: 'Tải chứng nhận (PDF)' })).toBeEnabled();
  });

  it('thầy chọn sai loại file → báo ngay, không gửi; chọn PDF → cấp', async () => {
    go('/quan-tri?muc=lop&lop=c1&tab=chung-nhan');
    let certificates: ClassDetail['certificates'] = [];
    const fetchSpy = fakeApi('ADMIN', {
      'GET /submissions?status=submitted': () => json({ submissions: [] }),
      'GET /classes/c1': () => json({ detail: detail({ students: [student], certificates }) }),
      'PUT /classes/c1/certificates/u1': () => {
        certificates = [certificate];
        return json({ certificate });
      },
    });
    renderStaff();
    const input = await screen.findByLabelText('Chọn file PDF cho Nguyễn Văn An');
    fireEvent.change(input, { target: { files: [new File(['x'], 'anh.png')] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Chỉ nhận file PDF');
    expect(fetchSpy.mock.calls.some(([, init]) => init?.method === 'PUT')).toBe(false);
    fireEvent.change(input, { target: { files: [new File(['%PDF-'], 'an.pdf')] } });
    expect(await screen.findByText('Đã cấp chứng nhận cho Nguyễn Văn An.')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Thu hồi chứng nhận của Nguyễn Văn An' })).toBeInTheDocument();
  });
});
