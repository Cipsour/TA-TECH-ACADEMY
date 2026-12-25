import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithSite } from '../../test/utils';
import { PracticeLessonPage } from '../practice/PracticeLessonPage';

const fetchMock = vi.fn((_url: string, _init?: RequestInit) => Promise.resolve(new Response('{}', { status: 202 })));

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  // Bật "giảm chuyển động": phi thuyền tới nơi ngay, test không phải chờ 850 ms mỗi lượt
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockClear();
  window.localStorage.clear();
  window.sessionStorage.clear();
});

const stages = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init?.body)) as { lessonId: string; stage: string; sessionId: string });

async function fly(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /Tiến lên/ }));
  await waitFor(() => expect(screen.queryAllByText('Đang bay…')).toHaveLength(0));
}

describe('Học thử – game Phi thuyền', () => {
  it('va chạm thì phải chơi lại; né đủ 3 lượt, trả lời đúng câu Scratch thì hoàn thành; gửi thống kê đúng bước', async () => {
    const user = userEvent.setup();
    renderWithSite(<PracticeLessonPage slug="phithuyen" />);
    expect(screen.getByRole('button', { name: /Giữa/ })).toHaveTextContent('Có thiên thạch');

    await fly(user);
    expect(await screen.findByText(/chạm thiên thạch/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Tiến lên/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Chơi lại/ }));

    for (const lane of ['Trái', 'Trái', 'Giữa']) {
      await user.click(screen.getByRole('button', { name: new RegExp(lane) }));
      await fly(user);
    }
    expect(screen.getByText(/Về đích với 300 điểm/)).toBeInTheDocument();
    expect(window.localStorage.getItem('ta_practice_done_v1')).toBeNull();

    await user.click(screen.getByRole('button', { name: /khi bấm phím/ }));
    expect(screen.getByText(/chỉ kiểm tra khi em bấm phím/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /liên tục/ }));
    expect(JSON.parse(window.localStorage.getItem('ta_practice_done_v1') ?? '[]')).toEqual(['phithuyen']);
    expect(screen.getByRole('link', { name: /Bài tiếp:/ })).toHaveAttribute('href', '/hoc-thu/scratch');

    await user.click(screen.getByRole('link', { name: /Xem lộ trình/ }));
    const sent = stages();
    expect(sent.map((e) => e.stage)).toEqual(['open', 'run', 'complete', 'view_track']);
    expect(new Set(sent.map((e) => e.sessionId)).size).toBe(1);
    expect(sent.every((e) => e.lessonId === 'phithuyen' && /^[a-f0-9]{24}$/.test(e.sessionId))).toBe(true);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/analytics/trial-event');
  });

  it('phím ← → đổi làn; trình duyệt bật Do Not Track thì không gửi thống kê', async () => {
    Object.defineProperty(window.navigator, 'doNotTrack', { value: '1', configurable: true });
    const user = userEvent.setup();
    renderWithSite(<PracticeLessonPage slug="phithuyen" />);
    await user.click(screen.getByRole('button', { name: /Phải/ }));
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('button', { name: /Trái/ })).toHaveAttribute('aria-pressed', 'true');
    expect(fetchMock).not.toHaveBeenCalled();
    Reflect.deleteProperty(window.navigator, 'doNotTrack');
  });
});
