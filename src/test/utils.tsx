import React from 'react';
import { render } from '@testing-library/react';
import { SiteActionsProvider } from '../context/SiteActions';
import { SiteDialogs } from '../components/dialogs/SiteDialogs';

/** Render component trong SiteActionsProvider kèm nơi hiển thị hộp thoại (như trang thật). */
export function renderWithSite(ui: React.ReactElement) {
  return render(
    <SiteActionsProvider>
      {ui}
      <SiteDialogs />
    </SiteActionsProvider>,
  );
}

/** Lấy các lần gọi gtag('event', name, params) */
export function gtagEvents(): { name: string; params: Record<string, unknown> }[] {
  const fn = window.gtag as unknown as { mock: { calls: unknown[][] } };
  return fn.mock.calls
    .filter((c) => c[0] === 'event')
    .map((c) => ({ name: String(c[1]), params: (c[2] ?? {}) as Record<string, unknown> }));
}

export function mockFetchOnce(status: number, body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
}

import { ZALO_TOAST_EVENT } from '../lib/zalo';
/** Ghi lại các tin nhắn Zalo soạn sẵn (qua event toast mà UI dùng để nhắc "Dán"). */
export function captureZaloMessages(): string[] {
  const out: string[] = [];
  window.addEventListener(ZALO_TOAST_EVENT, (e) => out.push((e as CustomEvent<{ text: string }>).detail.text));
  return out;
}
