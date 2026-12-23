/**
 * Test tích hợp: render nguyên trang như phụ huynh thấy, đi hết hành trình đăng ký.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { parseRoute } from '../../lib/router';
import { gtagEvents, mockFetchOnce, captureZaloMessages } from '../../test/utils';

/** Đếm số lần bấm/gõ ô của phụ huynh để kiểm tra "dễ dàng" */
function countingUser() {
  const user = userEvent.setup();
  let actions = 0;
  return {
    get actions() { return actions; },
    click: async (el: Element) => { actions++; await user.click(el); },
    type: async (el: Element, text: string) => { actions++; await user.type(el, text); },
    select: async (el: Element, v: string) => { actions++; await user.selectOptions(el, v); },
  };
}

afterEach(() => {
  window.history.replaceState(null, '', '/');
  window.localStorage.clear();
});

describe('Hành trình phụ huynh', () => {
  it('màn hình đầu trả lời đủ: dạy gì, học phí, lịch, học ở đâu, có 1 nút chính', () => {
    render(<App />);
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent('Con học Tin học đúng lộ trình.');
    expect(h1.querySelectorAll('.mark')).toHaveLength(1);
    const hero = document.getElementById('top')!;
    expect(within(hero).getByText(/IC3, MOS, lập trình THCS/)).toBeInTheDocument(); // dạy gì
    expect(within(hero).getByText(/Google Meet/)).toBeInTheDocument(); // học ở đâu
    expect(within(hero).getByText('1,5 triệu')).toBeInTheDocument(); // học phí
    expect(within(hero).getByText('học phí từ / khóa 10 buổi')).toBeInTheDocument();
    // Lịch gần nhất: 3 đợt, sớm nhất trước
    const rows = within(hero).getAllByRole('button', { name: /^Giữ chỗ .*, khai giảng/ });
    expect(rows.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Giữ chỗ HSG Tin học, khai giảng T6 18/12',
      'Giữ chỗ IC3 Spark, khai giảng T7 26/12',
      'Giữ chỗ Lập trình THCS, khai giảng T7 02/01',
    ]);
    // Chỉ 1 nút chính trong hero
    expect(within(hero).getAllByRole('button', { name: /Cho con làm test 4 phút/ })).toHaveLength(1);
    // Không còn số liệu chưa có bằng chứng, không còn "Vật lý", không lộ mật khẩu
    const text = document.body.textContent ?? '';
    for (const bad of ['900+', '98%', '4.95', '1,200+', 'x10', '100%', 'Vật lý', 'Vật Lý', 'đặt cọc', 'không mất phí', 'Admin@123456']) expect(text).not.toContain(bad);
  });

  it('mỗi section có eyebrow + tiêu đề, mỗi tiêu đề tô nổi đúng 1 cụm từ', () => {
    render(<App />);
    const h2s = screen.getAllByRole('heading', { level: 2 }).filter((h) => h.closest('main'));
    expect(h2s.length).toBeGreaterThanOrEqual(7);
    for (const h of h2s) expect(h.querySelectorAll('.mark').length, h.textContent ?? '').toBe(1);
    for (const id of ['khoa-hoc', 'lich-khai-giang', 'cach-dang-ky', 'lo-trinh', 've-thay', 'hoi-dap']) {
      expect(document.getElementById(id), id).not.toBeNull();
      expect(document.getElementById(id)!.querySelector('.eyebrow'), id).not.toBeNull();
    }
  });

  it('menu trên cùng trỏ đúng tới section hoặc trang có thật', () => {
    render(<App />);
    const nav = screen.getByRole('navigation', { name: 'Điều hướng chính' });
    for (const a of within(nav).getAllByRole('link')) {
      const href = a.getAttribute('href')!;
      if (href.startsWith('#')) expect(document.getElementById(href.slice(1)), href).not.toBeNull();
      else expect(parseRoute(href).page, href).not.toBe('not-found');
    }
  });

  it('A. Làm test → để lại SĐT → đăng ký thành công (≤ 18 thao tác: 12 câu test + 6 thao tác khác)', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation((input) =>
      String(input) === '/api/leads' ? mockFetchOnce(201, { success: true, lead: { id: 'l1' } }) : mockFetchOnce(404, {}),
    );
    const u = countingUser();
    render(<App />);

    await u.click(screen.getAllByRole('button', { name: /Cho con làm test 4 phút/ })[0]);
    for (const a of ['THCS (lớp 6–9)', 'Tự làm game, app', 'Chưa học', 'Gõ văn bản, làm slide cơ bản', 'Hình vuông', 'Quay đầu và đi tiếp', '0, 2, 4 (mỗi số một dòng)', 'C4', 'Dòng 2', '7', 'A → B → C → D', '32'])
      await u.click(screen.getByRole('button', { name: a }));
    expect(screen.getByRole('heading', { name: 'Gợi ý cho con: Lập trình THCS' })).toBeInTheDocument();
    expect(screen.getByText(/Bắt đầu từ: Học phần 1/)).toBeInTheDocument();

    await u.click(screen.getByRole('button', { name: 'Để lại SĐT, thầy gọi lại' }));
    expect(screen.getByLabelText('Khóa quan tâm')).toHaveValue('Lập trình THCS'); // không phải chọn lại
    await u.type(screen.getByLabelText('Họ tên phụ huynh'), 'Nguyễn Thị Lan');
    await u.type(screen.getByLabelText('Số điện thoại / Zalo'), '0912 345 678');
    await u.select(screen.getByLabelText('Khối lớp'), 'Lớp 6');
    await u.click(screen.getByRole('button', { name: 'Gửi đăng ký học thử' }));

    expect(await screen.findByRole('dialog', { name: 'Đã nhận thông tin' })).toBeInTheDocument();
    expect(u.actions).toBeLessThanOrEqual(18);
    const body = JSON.parse(String((fetchSpy.mock.calls.find((c) => String(c[0]) === '/api/leads')![1] as RequestInit).body));
    expect(body).toMatchObject({ name: 'Nguyễn Thị Lan', phone: '0912345678', grade: 'Lớp 6', desiredCourse: 'Lập trình THCS', source: 'FORM' });
    expect(body.notes).toBe('Nguồn: test_result');
    expect(gtagEvents().map((e) => e.name)).toEqual(['test_start', 'test_complete', 'lead_submit']);
  });

  it('B. Chọn "Tiểu học" → giữ chỗ IC3 qua Zalo (4 thao tác)', async () => {
    const messages = captureZaloMessages();
    const u = countingUser();
    render(<App />);
    await u.click(screen.getByRole('radio', { name: 'Tiểu học' }));
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(1);
    await u.click(within(cards[0]).getByRole('button', { name: 'Giữ chỗ qua Zalo' }));
    await u.select(screen.getByLabelText('Con học lớp mấy?'), 'Lớp 4');
    await u.click(screen.getByRole('button', { name: 'Mở Zalo để giữ chỗ' }));
    expect(u.actions).toBe(4);
    expect(window.open).toHaveBeenCalledWith('https://zalo.me/0901315275', '_blank', 'noopener,noreferrer');
    await vi.waitFor(() => expect(messages).toHaveLength(1));
    expect(messages[0]).toBe('Chào thầy Tuấn Anh,\nTôi muốn giữ chỗ khóa IC3 Spark – đợt Khai giảng 26/12.\nKhối lớp: Lớp 4.');
    // Toast nhắc phụ huynh dán tin nhắn
    expect(await screen.findByRole('status')).toHaveTextContent('giữ ô chat → bấm "Dán"');
  });

  it('B2. Từ lịch ở màn hình đầu → giữ chỗ IC3 (3 thao tác)', async () => {
    const messages = captureZaloMessages();
    const u = countingUser();
    render(<App />);
    await u.click(screen.getAllByRole('button', { name: 'Giữ chỗ IC3 Spark, khai giảng T7 26/12' })[0]);
    expect(screen.getByRole('dialog', { name: 'Giữ chỗ khóa IC3 Spark' })).toBeInTheDocument();
    await u.select(screen.getByLabelText('Con học lớp mấy?'), 'Lớp 5');
    await u.click(screen.getByRole('button', { name: 'Mở Zalo để giữ chỗ' }));
    expect(u.actions).toBe(3);
    await vi.waitFor(() => expect(messages).toHaveLength(1));
    expect(messages[0]).toContain('IC3 Spark – đợt Khai giảng 26/12');
  });

  it('C. Mạng lỗi khi gửi form → phụ huynh vẫn có đường liên hệ (Zalo), không mất thông tin đã nhập', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const user = userEvent.setup();
    render(<App />);
    await user.click(within(screen.getAllByRole('article')[3]).getByRole('button', { name: /^Xem chi tiết khóa/ }));
    await user.click(screen.getByRole('button', { name: 'Để lại SĐT, thầy gọi lại' }));
    await user.type(screen.getByLabelText('Họ tên phụ huynh'), 'Lê Văn Bình');
    await user.type(screen.getByLabelText('Số điện thoại / Zalo'), '0987654321');
    await user.selectOptions(screen.getByLabelText('Khối lớp'), 'Sinh viên / Người đi làm');
    await user.click(screen.getByRole('button', { name: 'Gửi đăng ký học thử' }));
    expect(await screen.findByText(/Chưa gửi được/)).toBeInTheDocument();
    expect(screen.getByLabelText('Họ tên phụ huynh')).toHaveValue('Lê Văn Bình');
    await user.click(screen.getByRole('button', { name: 'Nhắn Zalo cho thầy' }));
    expect(window.open).toHaveBeenCalled();
    expect(gtagEvents().some((e) => e.name === 'lead_submit')).toBe(false);
  });

  it('nút Zalo nổi ẩn khi đang mở hộp thoại', async () => {
    const user = userEvent.setup();
    render(<App />);
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 5000 });
    window.dispatchEvent(new Event('scroll'));
    expect(await screen.findByRole('button', { name: 'Hỏi thầy qua Zalo' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Cho con làm test 4 phút/ })[0]);
    expect(screen.queryByRole('button', { name: 'Hỏi thầy qua Zalo' })).not.toBeInTheDocument();
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });
});

describe('Đăng nhập (footer)', () => {
  it('không hiện tài khoản/mật khẩu mẫu', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Quản trị' }));
    const dialog = screen.getByRole('dialog', { name: 'Đăng nhập quản trị' });
    expect(dialog.textContent).not.toMatch(/admin@|Admin@123456|Hocvien@123456|điền nhanh|demo/i);
  });

  it('tài khoản học viên đăng nhập qua nút "Quản trị" vẫn chỉ vào khu học viên', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) =>
      String(input) === '/api/auth/login'
        ? mockFetchOnce(200, { success: true, token: 't', user: { id: 'u', email: 'hv@x.vn', name: 'HV', role: 'STUDENT' } })
        : mockFetchOnce(200, { success: true, leads: [], bookings: [] }),
    );
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: 'Quản trị' }));
    await user.type(screen.getByLabelText('Email'), 'hv@x.vn');
    await user.type(screen.getByLabelText('Mật khẩu'), 'secret');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByRole('button', { name: 'Đăng xuất' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Quản trị' })).not.toBeInTheDocument(); // đã rời trang công khai
    expect(screen.getByText('Khu học viên')).toBeInTheDocument();
    expect(screen.queryByText('Quản trị tuyển sinh')).not.toBeInTheDocument();
  });

  it('sai mật khẩu → báo lỗi, ở lại hộp thoại', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => mockFetchOnce(401, { success: false, error: 'Email hoặc mật khẩu không chính xác.' }));
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getAllByRole('link', { name: /Khu học viên/ })[0]);
    await user.type(screen.getByLabelText('Email'), 'a@b.vn');
    await user.type(screen.getByLabelText('Mật khẩu'), 'x');
    await user.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email hoặc mật khẩu không chính xác.');
  });
});
