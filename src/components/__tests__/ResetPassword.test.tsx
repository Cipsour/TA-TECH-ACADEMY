import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import { SiteActionsProvider } from '../../context/SiteActions';
import { clearResetToken } from '../../lib/resetToken';
import { LoginModal } from '../LoginModal';
import { PrivacyPage } from '../learn/PrivacyPage';
import { ResetPasswordPage } from '../lms/ResetPasswordPage';

const reply = (body: object, status = 200) => new Response(JSON.stringify(body), { status });
const mockFetch = (res: () => Response) => vi.spyOn(globalThis, 'fetch').mockImplementation(async () => res());

beforeEach(() => {
  localStorage.clear();
  clearResetToken();
});
afterEach(() => vi.restoreAllMocks());

const OpenButton = ({ role }: { role: 'STUDENT' | 'ADMIN' }) => {
  const { openLoginModal, isLoginModalOpen, closeLoginModal } = useAuth();
  return <><button onClick={() => openLoginModal(role)}>mở</button><LoginModal isOpen={isLoginModalOpen} onClose={closeLoginModal} /></>;
};
const openLogin = async (role: 'STUDENT' | 'ADMIN') => {
  const user = userEvent.setup();
  render(<AuthProvider><OpenButton role={role} /></AuthProvider>);
  await user.click(screen.getByRole('button', { name: 'mở' }));
  return user;
};

describe('Quên mật khẩu trong hộp đăng nhập', () => {
  it('mang theo email đã gõ, gửi xong báo trung tính', async () => {
    const spy = mockFetch(() => reply({ success: true }, 202));
    const user = await openLogin('STUDENT');
    await user.type(screen.getByLabelText('Email'), 'An@x.vn');
    await user.click(screen.getByRole('button', { name: 'Quên mật khẩu?' }));
    await user.click(screen.getByRole('button', { name: 'Gửi liên kết' }));
    expect(await screen.findByText(/Nếu an@x.vn là email của một tài khoản/)).toBeInTheDocument();
    expect(spy.mock.calls[0]).toMatchObject(['/api/auth/forgot-password', { body: JSON.stringify({ email: 'an@x.vn' }) }]);
    await user.click(screen.getByRole('button', { name: 'Quay lại đăng nhập' }));
    expect(screen.getByLabelText('Mật khẩu')).toBeInTheDocument();
  });

  it('email sai không gửi; hộp quản trị không có nút quên mật khẩu', async () => {
    const spy = mockFetch(() => reply({}));
    const user = await openLogin('STUDENT');
    await user.click(screen.getByRole('button', { name: 'Quên mật khẩu?' }));
    await user.click(screen.getByRole('button', { name: 'Gửi liên kết' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Email chưa đúng');
    expect(spy).not.toHaveBeenCalled();
  });

  it('hộp đăng nhập quản trị không có nút quên mật khẩu', async () => {
    await openLogin('ADMIN');
    expect(screen.queryByRole('button', { name: 'Quên mật khẩu?' })).not.toBeInTheDocument();
  });
});

describe('Trang đặt mật khẩu mới', () => {
  const open = (hash: string) => {
    window.history.replaceState(null, '', `/dat-lai-mat-khau${hash}`);
    render(<AuthProvider><ResetPasswordPage /></AuthProvider>);
  };

  it('xóa token khỏi thanh địa chỉ; hai lần nhập khác nhau thì không gửi; thành công thì mời đăng nhập', async () => {
    const spy = mockFetch(() => reply({ success: true }));
    const user = userEvent.setup();
    open('#tok.1.sig');
    await user.type(await screen.findByLabelText('Mật khẩu mới'), 'mat-khau-moi-2026');
    expect(window.location.href).not.toContain('tok.1.sig');
    await user.type(screen.getByLabelText('Nhập lại mật khẩu mới'), 'khac');
    await user.click(screen.getByRole('button', { name: 'Lưu mật khẩu mới' }));
    expect(screen.getByRole('alert')).toHaveTextContent('chưa giống nhau');
    expect(spy).not.toHaveBeenCalled();
    await user.clear(screen.getByLabelText('Nhập lại mật khẩu mới'));
    await user.type(screen.getByLabelText('Nhập lại mật khẩu mới'), 'mat-khau-moi-2026');
    await user.click(screen.getByRole('button', { name: 'Lưu mật khẩu mới' }));
    expect(await screen.findByRole('link', { name: 'Đăng nhập khu học viên' })).toHaveAttribute('href', '/hoc-vien');
    expect(JSON.parse(String(spy.mock.calls[0]![1]?.body))).toEqual({ token: 'tok.1.sig', newPassword: 'mat-khau-moi-2026' });
  });

  it('không có token → chỉ cách lấy liên kết mới', async () => {
    open('');
    await waitFor(() => expect(screen.getByRole('link', { name: /Nhận liên kết mới/ })).toHaveAttribute('href', '/hoc-vien'));
    expect(screen.queryByLabelText('Mật khẩu mới')).not.toBeInTheDocument();
  });
});

it('trang Quyền riêng tư có cách liên hệ để xem, sửa, xóa', () => {
  render(<SiteActionsProvider><PrivacyPage /></SiteActionsProvider>);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Quyền riêng tư');
  expect(screen.getByRole('link', { name: 'Gửi email cho thầy' })).toHaveAttribute('href', expect.stringContaining('mailto:'));
});
