import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App, { preloadRoute } from './App.tsx';
import './index.css';
import { initAnalytics } from './lib/analytics';
import { parseRoute } from './lib/router';

initAnalytics();

const render = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

// HTML tĩnh từ máy chủ hiện tới khi trang sẵn sàng, tránh nháy qua "Đang tải". Nạp lỗi vẫn vẽ để hiện nút thử lại.
void preloadRoute(parseRoute(window.location.pathname)).then(render, render);
