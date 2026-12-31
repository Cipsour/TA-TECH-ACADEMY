import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ForgotPassword } from './ForgotPassword';
import { Modal } from './ui/Modal';
import { buttonClass } from './ui/Button';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Vai trò THẬT của tài khoản (lấy từ máy chủ), không phải tab người dùng chọn. */
  onLoginSuccess?: (role: 'ADMIN' | 'STUDENT') => void;
}

/**
 * Đăng nhập cho học viên/quản trị. Không hiển thị tài khoản hay mật khẩu mẫu trên giao diện công khai.
 */
export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const { login, loginTargetRole } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgot, setForgot] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setPassword('');
      setForgot(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!email.trim() || !password) {
      setError('Vui lòng nhập email và mật khẩu.');
      return;
    }
    setLoading(true);
    setError('');
    const res = await login(email.trim(), password);
    setLoading(false);
    if (!res.success) {
      setError(res.error || 'Đăng nhập thất bại.');
      return;
    }
    onLoginSuccess?.(res.role === 'STUDENT' ? 'STUDENT' : 'ADMIN'); // TEACHER cũng vào khu quản trị
    onClose();
  };

  const field = 'w-full min-h-12 rounded-xl border border-control bg-card px-3 text-base text-ink focus:border-brand-600';

  if (forgot) {
    return (
      <Modal open onClose={onClose} title="Quên mật khẩu">
        <ForgotPassword initialEmail={email.trim()} onBack={() => setForgot(false)} />
      </Modal>
    );
  }

  return (
    <Modal open onClose={onClose} title={loginTargetRole === 'ADMIN' ? 'Đăng nhập quản trị' : 'Đăng nhập học viên'}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {error && (
          <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-danger">
            {error}
          </p>
        )}
        <div>
          <label htmlFor="login-email" className="block font-semibold mb-1.5">Email</label>
          <input id="login-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="login-password" className="block font-semibold mb-1.5">Mật khẩu</label>
          <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
        </div>
        <button type="submit" disabled={loading} className={buttonClass('primary', 'lg', true)}>
          {loading ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
        {loginTargetRole !== 'ADMIN' && (
          <>
            <button type="button" onClick={() => setForgot(true)} className={buttonClass('ghost', 'md', true)}>Quên mật khẩu?</button>
            <p className="text-ink-muted text-center">Chưa có tài khoản? Thầy cấp khi học viên vào lớp.</p>
          </>
        )}
      </form>
    </Modal>
  );
};
