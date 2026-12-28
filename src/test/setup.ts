import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

beforeEach(() => {
  if (typeof window === 'undefined') return; // file test chạy môi trường node
  // jsdom không có các API này
  window.open = vi.fn(() => null) as unknown as typeof window.open;
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: vi.fn(() => Promise.resolve()) },
  });
  window.gtag = vi.fn();
  vi.spyOn(console, 'info').mockImplementation(() => undefined);
  // Cố định ngày hôm nay (giờ VN 11/12/2026) để lịch khai giảng ổn định
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-11T03:00:00Z'));
});

afterEach(() => {
  if (typeof window === 'undefined') return;
  cleanup();
  document.body.style.overflow = '';
  vi.useRealTimers();
});
