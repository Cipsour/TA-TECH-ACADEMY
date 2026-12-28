import React from 'react';
import { Button } from '../ui/Button';

/** Chunk của trang tải lỗi (mất mạng, hoặc web vừa cập nhật bản mới) → mời tải lại thay vì trắng trang. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  declare props: Readonly<{ children: React.ReactNode }>;
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="mx-auto max-w-[640px] px-4 py-20">
        <h1 className="text-2xl font-semibold text-ink">Chưa mở được trang này</h1>
        <p className="mt-2 mb-6 text-ink-soft">Mạng có thể chập chờn hoặc trang vừa cập nhật. Tải lại để thử lần nữa.</p>
        <Button onClick={() => window.location.reload()}>Tải lại trang</Button>
      </div>
    );
  }
}
