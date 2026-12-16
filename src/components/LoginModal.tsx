import React, { useEffect, useState } from 'react';
import { ArrowRight, GraduationCap, Lock, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: (role: 'ADMIN' | 'TEACHER' | 'STUDENT') => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const { login, loginTargetRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'ADMIN' | 'STUDENT'>('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (loginTargetRole) {
      setActiveTab(loginTargetRole);
    }
    setError('');
  }, [loginTargetRole, isOpen]);

  if (!isOpen) return null;

  const selectRole = (role: 'ADMIN' | 'STUDENT') => {
    setActiveTab(role);
    setError('');
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Vui lòng điền đầy đủ Email và Mật khẩu.');
      return;
    }

    setLoading(true);
    setError('');

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      if (onLoginSuccess) {
        onLoginSuccess(res.role || activeTab);
      }
      onClose();
    } else {
      setError(res.error || 'Đăng nhập chưa thành công.');
    }
  };

  return (
    <div
      className="catalog-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
      onClick={onClose}
    >
      <div
        className="enroll login-modal-box"
        style={{ position: 'relative', inset: 'auto', margin: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="close-dialog"
          aria-label="Đóng hộp thoại đăng nhập"
        >
          <X size={20} />
        </button>

        <span className="placement-pill">
          <Lock size={15} /> TA Tech Academy
        </span>
        <h2 id="login-modal-title">Đăng nhập hệ thống</h2>
        <p style={{ marginTop: '4px', marginBottom: '14px' }}>
          Chọn vai trò để truy cập Cổng học viên hoặc Khu vực điều hành lớp học của Giáo viên.
        </p>

        <div className="login-role-tabs" role="group" aria-label="Chọn vai trò đăng nhập">
          <button
            type="button"
            aria-pressed={activeTab === 'STUDENT'}
            onClick={() => selectRole('STUDENT')}
          >
            <GraduationCap size={17} />
            <span>Học viên</span>
          </button>
          <button
            type="button"
            aria-pressed={activeTab === 'ADMIN'}
            onClick={() => selectRole('ADMIN')}
          >
            <ShieldCheck size={17} />
            <span>Giáo viên / Quản trị</span>
          </button>
        </div>

        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <label>
            Địa chỉ Email
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label>
            Mật khẩu
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>

          <button type="submit" disabled={loading} className="primary">
            <span>
              {loading
                ? 'Đang xác thực…'
                : activeTab === 'ADMIN'
                  ? 'Đăng nhập Quản trị / Giáo viên'
                  : 'Đăng nhập Cổng học viên'}
            </span>
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>
      </div>
    </div>
  );
};
