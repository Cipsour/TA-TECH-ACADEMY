import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { loadOpenings, setOpenings, type PublicOpening } from '../../lib/openings';
import { captureZaloMessages, mockFetchOnce, renderWithSite } from '../../test/utils';
import { ScheduleSection } from '../home/ScheduleSection';
import { CoursesSection } from '../home/CoursesSection';

const opening = (over: Partial<PublicOpening> = {}): PublicOpening => ({
  id: 'a', courseId: 'course-ic3-spark', label: 'Khai giảng 10/01', startDate: '2027-01-10', endDate: null, schedule: 'CN · 08:00', note: '', seatsLeft: 2, ...over,
});
const full = opening({ id: 'b', courseId: 'course-mos-mastery', startDate: '2027-01-12', schedule: 'T3 · 19:30', seatsLeft: 0 });

/** Máy chủ giả: trả `openings`, và trả `reply` khi gửi giữ chỗ. */
function server(openings: PublicOpening[], reply: [number, object] = [201, { success: true, state: 'HELD' }]) {
  const sent: { url: string; body: Record<string, unknown> }[] = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    if (init?.method !== 'POST') return mockFetchOnce(200, { openings });
    sent.push({ url: String(input), body: JSON.parse(String(init.body)) });
    return mockFetchOnce(...reply);
  });
  return sent;
}
async function fill(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Họ tên học viên'), 'Bé An');
  await user.type(screen.getByLabelText(/Số điện thoại/), '0901 234 567');
  await user.selectOptions(screen.getByLabelText('Con học lớp mấy?'), 'Lớp 7');
}

beforeEach(() => setOpenings(null));
afterEach(() => {
  act(() => setOpenings(null));
  vi.restoreAllMocks();
});

describe('Lịch lấy từ lớp thầy mở', () => {
  it('thay lịch trong mã, hiện số chỗ thật; khóa không có lớp mở thì "đang xếp lớp"', async () => {
    server([opening(), full]);
    renderWithSite(<ScheduleSection />);
    expect(screen.queryByText(/Còn \d+ chỗ/)).not.toBeInTheDocument();
    await act(loadOpenings);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Còn 2 chỗ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vào danh sách chờ MOS, khai giảng T3 12/01' })).toBeInTheDocument();
    expect(screen.getByText('Lập trình THCS, Applied AI, HSG Tin học')).toBeInTheDocument();
  });

  it.each([['máy chủ lỗi', 500, {}], ['dữ liệu lạ', 200, { openings: [{ id: 1 }] }]])('%s: giữ lịch trong mã', async (_n, status, body) => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => mockFetchOnce(status, body));
    renderWithSite(<CoursesSection />);
    await act(loadOpenings);
    expect(screen.getAllByRole('button', { name: 'Giữ chỗ qua Zalo' })).toHaveLength(5);
  });
});

describe('Giữ chỗ trên web', () => {
  it('thiếu thông tin thì báo; đủ thì gửi đúng lớp khách bấm và báo đã giữ chỗ', async () => {
    const sent = server([opening(), opening({ id: 'a2', startDate: '2027-02-07' })]);
    const user = userEvent.setup();
    renderWithSite(<ScheduleSection />);
    await act(loadOpenings);
    await user.click(screen.getByRole('button', { name: /khai giảng CN 07\/02/ }));
    const dialog = screen.getByRole('dialog', { name: 'Giữ chỗ khóa IC3 Spark' });
    expect(within(dialog).getByText('CN 07/02')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Giữ chỗ' }));
    expect(within(dialog).getAllByRole('alert')).toHaveLength(3);
    expect(sent).toHaveLength(0);
    await fill(user);
    await user.click(within(dialog).getByRole('button', { name: 'Giữ chỗ' }));
    expect(await within(dialog).findByText('Đã giữ chỗ')).toBeInTheDocument();
    expect(sent).toHaveLength(1);
    expect(sent[0].url).toBe('/api/openings/a2/hold');
    expect(sent[0].body).toMatchObject({ name: 'Bé An', phone: '0901234567', grade: 'Lớp 7', wait: false });
  });

  it('lớp vừa hết chỗ: báo lỗi, nút đổi thành danh sách chờ, gửi lại thì vào danh sách chờ', async () => {
    const live = [opening()];
    const sent = server(live, [409, { error: 'Lớp vừa hết chỗ.' }]);
    const user = userEvent.setup();
    renderWithSite(<ScheduleSection />);
    await act(loadOpenings);
    await user.click(screen.getByRole('button', { name: /^Giữ chỗ IC3/ }));
    const dialog = screen.getByRole('dialog');
    await fill(user);
    live[0] = opening({ seatsLeft: 0 });
    await user.click(within(dialog).getByRole('button', { name: 'Giữ chỗ' }));
    expect(await within(dialog).findByText('Lớp vừa hết chỗ.')).toBeInTheDocument();
    const wait = await within(dialog).findByRole('button', { name: 'Vào danh sách chờ' });
    vi.mocked(fetch).mockImplementation((_i, init) => {
      if (init?.method === 'POST') sent.push({ url: '', body: JSON.parse(String(init.body)) });
      return mockFetchOnce(200, init?.method === 'POST' ? { state: 'WAIT' } : { openings: live });
    });
    await user.click(wait);
    expect(await within(dialog).findByText('Đã vào danh sách chờ')).toBeInTheDocument();
    expect(sent[1].body.wait).toBe(true);
    expect(sent[1].body.requestKey).toBe(sent[0].body.requestKey);
  });

  it('mất mạng: báo lỗi, giữ nguyên thông tin đã điền, vẫn nhắn Zalo được', async () => {
    const messages = captureZaloMessages();
    server([opening()]);
    const user = userEvent.setup();
    renderWithSite(<ScheduleSection />);
    await act(loadOpenings);
    await user.click(screen.getByRole('button', { name: /^Giữ chỗ IC3/ }));
    await fill(user);
    vi.mocked(fetch).mockRejectedValue(new TypeError('mạng'));
    await user.click(screen.getByRole('button', { name: 'Giữ chỗ' }));
    expect(await screen.findByText(/Chưa gửi được/)).toBeInTheDocument();
    expect(screen.getByLabelText('Họ tên học viên')).toHaveValue('Bé An');
    await user.click(screen.getByRole('button', { name: 'Nhắn Zalo cho thầy' }));
    await vi.waitFor(() => expect(messages[0]).toMatch(/giữ chỗ khóa IC3 Spark – đợt Khai giảng 10\/01/));
  });
});
