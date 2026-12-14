import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { LoginPage } from '../features/auth/LoginPage';

function renderLogin(url = '/login') {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const path = String(input);
    if (path.endsWith('/auth/me')) return new Response(JSON.stringify({ user: null }), { status: 200 });
    return new Response(JSON.stringify({ code: 'INVALID_CREDENTIALS', message: 'Tên đăng nhập hoặc mật khẩu chưa đúng.' }), { status: 401 });
  });
  vi.stubGlobal('fetch', fetchMock);
  const router = createMemoryRouter([{ path: '/login', element: <LoginPage /> }], { initialEntries: [url] });
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('LoginPage', () => {
  it('điền sẵn username từ QR (?u=) và báo lỗi bên dưới khi để trống mật khẩu', async () => {
    renderLogin('/login?u=an.nv');
    const id = await screen.findByLabelText('Tên đăng nhập hoặc email');
    expect(id).toHaveValue('an.nv');
    await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByText('Vui lòng nhập mật khẩu.')).toBeInTheDocument();
  });

  it('hiện thông báo lỗi từ server', async () => {
    renderLogin();
    await userEvent.type(await screen.findByLabelText('Tên đăng nhập hoặc email'), 'an.nv');
    await userEvent.type(screen.getByLabelText('Mật khẩu'), 'sai');
    await userEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('chưa đúng');
  });

  it('mở trong Zalo → hướng dẫn mở bằng trình duyệt', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 13) Zalo android/12060');
    renderLogin();
    expect(await screen.findByText('Em đang mở trong Zalo/Facebook')).toBeInTheDocument();
  });
});
