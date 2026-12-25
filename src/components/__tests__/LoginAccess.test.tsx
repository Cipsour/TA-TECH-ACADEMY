import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';

const json = (status: number, body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

const loginAs = (role: 'ADMIN' | 'STUDENT') => (input: RequestInfo | URL) =>
  String(input) === '/api/auth/login'
    ? json(200, { success: true, token: 'token-gia', user: { id: 'u', email: 'a@example.test', name: 'Người Thử', role } })
    : String(input).startsWith('/api/school/staff')
      ? json(200, { classes: [], requests: [], enrolled: [] })
      : json(200, []);

const assign = vi.fn();

beforeEach(() => {
  localStorage.clear();
  assign.mockReset();
  vi.stubGlobal('EventSource', class { addEventListener() {} close() {} });
  window.matchMedia = vi.fn(() => ({ matches: true, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  vi.spyOn(globalThis, 'fetch').mockImplementation(() => json(200, []));
  // jsdom không cho ghi đè location.assign: thay cả đối tượng bằng bản tối thiểu mà App dùng.
  vi.stubGlobal('location', { pathname: '/', search: '', hostname: 'tuananhtinhoc.info.vn', origin: 'http://localhost', href: 'http://localhost/', assign });
});

const visit = (pathname: string) => {
  Object.assign(location, { pathname });
  render(<App />);
};

async function submitLogin(dialog: HTMLElement) {
  const user = userEvent.setup();
  await user.type(within(dialog).getByLabelText(/Địa Chỉ Email/), 'a@example.test');
  await user.type(within(dialog).getByLabelText(/Mật Khẩu/), 'mat-khau-gia');
  await user.click(within(dialog).getByRole('button', { name: /Xác Nhận Đăng Nhập/ }));
}

describe('Cổng học viên và đường quản trị', () => {
  it.each(['/', '/lms', '/admin'])('nút "Cổng học viên" ở %s chỉ mở đăng nhập học viên', async (path) => {
    visit(path);
    await userEvent.click(screen.getByRole('button', { name: 'Cổng học viên' }));
    const dialog = screen.getByRole('dialog', { name: 'Đăng Nhập Học Viên' });
    expect(dialog.textContent).not.toMatch(/quản trị|CRM|admin/i);
    expect(within(dialog).getByLabelText(/Địa Chỉ Email/)).toHaveValue('');
    expect(within(dialog).getByLabelText(/Mật Khẩu/)).toHaveValue('');
  });

  it('gõ thẳng /admin vẫn đăng nhập quản trị được', async () => {
    vi.mocked(fetch).mockImplementation(loginAs('ADMIN'));
    visit('/admin');
    await userEvent.click(screen.getByRole('button', { name: /Đăng Nhập Tài Khoản Admin/ }));
    await submitLogin(screen.getByRole('dialog', { name: 'Đăng Nhập Quản Trị' }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/admin'));
  });

  it('mở quản trị rồi đóng, sau đó bấm "Cổng học viên" không còn chế độ quản trị', async () => {
    visit('/admin');
    await userEvent.click(screen.getByRole('button', { name: /Đăng Nhập Tài Khoản Admin/ }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Đóng' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cổng học viên' }));
    expect(screen.getByRole('dialog', { name: 'Đăng Nhập Học Viên' })).toBeInTheDocument();
  });

  it('tài khoản học viên đăng nhập ở /admin bị đưa về /lms', async () => {
    vi.mocked(fetch).mockImplementation(loginAs('STUDENT'));
    visit('/admin');
    await userEvent.click(screen.getByRole('button', { name: /Đăng Nhập Tài Khoản Admin/ }));
    await submitLogin(screen.getByRole('dialog', { name: 'Đăng Nhập Quản Trị' }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/lms'));
    expect(assign).not.toHaveBeenCalledWith('/admin');
  });
});
