import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../../App';
import { DOCS, TRACKS } from '../../../content/learn';
import { mockFetchOnce } from '../../../test/utils';
import { Markdown } from '../../ui/Markdown';
import { extractToc } from '../markdownParts';

const open = (path: string) => {
  window.history.replaceState(null, '', path);
  return render(<App />);
};
afterEach(() => {
  window.history.replaceState(null, '', '/');
  window.localStorage.clear();
});
const loginAs = (role: string) => {
  window.localStorage.setItem('ta_auth_token', 't');
  vi.spyOn(globalThis, 'fetch').mockImplementation((input) =>
    String(input) === '/api/auth/me'
      ? mockFetchOnce(200, { success: true, user: { id: 'u', email: 'a@b.vn', name: 'Người Dùng', role } })
      : mockFetchOnce(200, { success: true, classes: [], students: [], submissions: [], leads: [], bookings: [], overview: { student: {}, classes: [] } }),
  );
};

describe('Markdown tài liệu', () => {
  const md = ['## Bài 1', '```python loi', 'print(1', '```', '```text ket-qua', '6', '```', '### Đáp án bài 1', 'Dùng `print`.', '', '## Bài 2', '[Lộ trình](/lo-trinh)', '', '<script>alert(1)</script>'].join('\n');
  it('nhãn khối code, đáp án gập lại, id cho mục lục, không chạy HTML thô', () => {
    const { container } = render(<Markdown toc={extractToc(md)}>{md}</Markdown>);
    expect(screen.getByText('Đoạn này cố ý lỗi')).toBeInTheDocument();
    expect(screen.getByText('Kết quả')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Sao chép' })).toHaveLength(1);
    const details = container.querySelector('details.answer')!;
    expect(details).not.toHaveAttribute('open');
    expect(details.querySelector('summary')).toHaveTextContent('Đáp án bài 1');
    expect(details).toHaveTextContent('Dùng print.');
    expect(details).not.toHaveTextContent('Lộ trình');
    expect(container.querySelector('h2#bai-2')).not.toBeNull();
    expect(container.querySelector('script')).toBeNull();
  });
  it('nút sao chép đưa đúng code vào clipboard', async () => {
    const user = userEvent.setup();
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(<Markdown>{'```python\nx = "a"  # b\n```'}</Markdown>);
    await user.click(screen.getByRole('button', { name: 'Sao chép' }));
    expect(write).toHaveBeenCalledWith('x = "a"  # b');
    expect(await screen.findByText('Đã chép')).toBeInTheDocument();
  });
});

describe('Trang công khai', () => {
  it('404 thật: có tiêu đề, noindex và lối đi tiếp', () => {
    open('/khong-co-trang-nay');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Không tìm thấy trang này');
    expect(document.title).toMatch(/^Không tìm thấy trang/);
    expect(document.head.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('chuyển trang bằng menu: đổi title, canonical và đưa focus về H1', async () => {
    const user = userEvent.setup();
    open('/');
    await user.click(within(screen.getByRole('navigation', { name: 'Điều hướng chính' })).getByRole('link', { name: 'Học online' }));
    const h1 = await screen.findByRole('heading', { level: 1, name: 'Học online với thầy như thế nào' });
    await waitFor(() => expect(h1).toHaveFocus());
    expect(document.title).toMatch(/^Học online với thầy Tuấn Anh/);
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute('href', 'https://www.tuananhtinhoc.info.vn/hoc-online');
    // Ở trang con, mục "Khóa học" trỏ về trang chủ
    expect(within(screen.getByRole('navigation', { name: 'Điều hướng chính' })).getByRole('link', { name: 'Khóa học' })).toHaveAttribute('href', '/#khoa-hoc');
  });

  it('tài liệu: không tìm thấy → xóa bộ lọc', async () => {
    if (DOCS.length === 0) return;
    const user = userEvent.setup();
    open('/tai-lieu?q=zzzzqqq');
    expect(await screen.findByText('Không có tài liệu khớp với bộ lọc này')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }));
    expect(screen.getAllByRole('article')).toHaveLength(DOCS.length);
    await waitFor(() => expect(window.location.search).toBe(''));
  });

  it('lộ trình theo yêu cầu không ghi số tiền; giai đoạn 1 mở sẵn', async () => {
    const t = TRACKS.find((x) => x.status === 'on-demand');
    if (!t) return;
    open(`/lo-trinh/${t.slug}`);
    expect(await screen.findByRole('heading', { level: 1, name: t.title })).toBeInTheDocument();
    expect(screen.getByText('Báo học phí sau buổi trao đổi đầu')).toBeInTheDocument();
    const phases = [...document.querySelectorAll('main details')].slice(0, t.phases.length);
    expect(phases.map((d) => d.hasAttribute('open'))).toEqual(t.phases.map((_, i) => i === 0));
  });
});

describe('Khu cần đăng nhập', () => {
  it('chưa đăng nhập → mở hộp đăng nhập', async () => {
    open('/hoc-vien');
    expect(await screen.findByRole('dialog', { name: 'Đăng nhập học viên' })).toBeInTheDocument();
  });
  it('học viên vào /quan-tri → chuyển về /hoc-vien, giữ phiên khi tải lại', async () => {
    loginAs('STUDENT');
    open('/quan-tri');
    await waitFor(() => expect(window.location.pathname).toBe('/hoc-vien'));
    expect(screen.getByRole('button', { name: 'Đăng xuất' })).toBeInTheDocument();
  });
  it('TEACHER vào được khu lớp học nhưng không thấy tab Tuyển sinh', async () => {
    loginAs('TEACHER');
    open('/hoc-vien');
    await waitFor(() => expect(window.location.pathname).toBe('/quan-tri'));
    expect(screen.getByRole('button', { name: 'Đăng xuất' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Tuyển sinh' })).not.toBeInTheDocument();
  });
  it('ADMIN có đủ 2 tab', async () => {
    loginAs('ADMIN');
    const user = userEvent.setup();
    open('/quan-tri');
    await user.click(await screen.findByRole('button', { name: 'Tuyển sinh' }));
    expect(window.location.search).toBe('?khu=tuyen-sinh');
    expect(screen.getByRole('button', { name: 'Lớp học & bài tập' })).toHaveAttribute('aria-pressed', 'false');
  });
  it('đăng xuất → về trang chủ', async () => {
    loginAs('STUDENT');
    const user = userEvent.setup();
    open('/hoc-vien');
    await user.click(await screen.findByRole('button', { name: 'Đăng xuất' }));
    expect(window.location.pathname).toBe('/');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('ta_auth_token')).toBeNull();
  });
});
