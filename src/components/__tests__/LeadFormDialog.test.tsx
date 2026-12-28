import React, { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithSite, gtagEvents, mockFetchOnce } from '../../test/utils';
import { useSiteActions } from '../../context/SiteActions';

const OpenLead: React.FC<{ course?: string }> = ({ course }) => {
  const { openLeadForm } = useSiteActions();
  useEffect(() => openLeadForm('test', course), [openLeadForm, course]);
  return null;
};

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Họ tên phụ huynh'), '  Trần Thị Hoa ');
  await user.type(screen.getByLabelText('Số điện thoại / Zalo'), '+84 901.315.275');
  await user.selectOptions(screen.getByLabelText('Khối lớp'), 'Lớp 7');
}

describe('LeadFormDialog – form đăng ký học thử', () => {
  it('chỉ có 3 ô bắt buộc + khóa chọn sẵn', () => {
    renderWithSite(<OpenLead course="MOS" />);
    const dialog = screen.getByRole('dialog', { name: 'Đăng ký học thử miễn phí' });
    expect(within(dialog).getAllByRole('textbox')).toHaveLength(2); // tên, SĐT
    expect(within(dialog).getAllByRole('combobox')).toHaveLength(2); // khối lớp, khóa
    expect(screen.getByLabelText('Khóa quan tâm')).toHaveValue('MOS');
  });

  it('lộ trình theo yêu cầu (ngoài danh sách đang tuyển sinh) → vẫn giữ tên để thầy biết', () => {
    renderWithSite(<OpenLead course="Python đại học" />);
    expect(screen.getByLabelText('Khóa quan tâm')).toHaveValue('Python đại học');
  });

  it('bấm gửi khi trống → 3 lỗi tiếng Việt, không gọi API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();
    renderWithSite(<OpenLead />);
    await user.click(screen.getByRole('button', { name: 'Gửi đăng ký học thử' }));
    const alerts = screen.getAllByRole('alert').map((a) => a.textContent);
    expect(alerts).toEqual(['Nhập họ tên phụ huynh (hoặc học viên).', 'SĐT/Zalo chưa đúng (10 số, ví dụ 0901 315 275).', 'Chọn khối lớp.']);
    expect(screen.getByLabelText('Họ tên phụ huynh')).toHaveAttribute('aria-invalid', 'true');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sửa ô bị lỗi → lỗi của ô đó biến mất', async () => {
    const user = userEvent.setup();
    renderWithSite(<OpenLead />);
    await user.click(screen.getByRole('button', { name: 'Gửi đăng ký học thử' }));
    await user.type(screen.getByLabelText('Họ tên phụ huynh'), 'Hoa');
    expect(screen.queryByText('Nhập họ tên phụ huynh (hoặc học viên).')).not.toBeInTheDocument();
    expect(screen.getByText('Chọn khối lớp.')).toBeInTheDocument();
  });

  it('thành công: gửi đúng dữ liệu đã chuẩn hóa, hiện màn cảm ơn, bắn lead_submit', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => mockFetchOnce(201, { success: true, lead: { id: 'l1' } }));
    const user = userEvent.setup();
    renderWithSite(<OpenLead course="Lập trình THCS" />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Gửi đăng ký học thử' }));

    expect(await screen.findByRole('dialog', { name: 'Đã nhận thông tin' })).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/leads');
    expect(JSON.parse(String(init.body))).toEqual({
      name: 'Trần Thị Hoa', phone: '0901315275', grade: 'Lớp 7', desiredCourse: 'Lập trình THCS', notes: 'Nguồn: test', source: 'FORM',
    });
    const ev = gtagEvents().find((e) => e.name === 'lead_submit');
    expect(ev?.params).toEqual({ form: 'lead', source: 'test', course: 'Lập trình THCS', grade: 'Lớp 7' });
    expect(JSON.stringify(gtagEvents())).not.toMatch(/0901315275|Trần Thị Hoa/); // không gửi PII lên analytics
  });

  it('máy chủ trả lỗi 500 → báo lỗi + nút Zalo, KHÔNG báo thành công, KHÔNG bắn lead_submit', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => mockFetchOnce(500, { success: false, error: 'db down' }));
    const user = userEvent.setup();
    renderWithSite(<OpenLead />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Gửi đăng ký học thử' }));
    expect(await screen.findByText(/Chưa gửi được/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Đã nhận thông tin' })).not.toBeInTheDocument();
    expect(gtagEvents().some((e) => e.name === 'lead_submit')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Nhắn Zalo cho thầy' }));
    expect(window.open).toHaveBeenCalled();
  });

  it('mất mạng (fetch throw) → báo lỗi, dữ liệu đã nhập còn nguyên', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    const user = userEvent.setup();
    renderWithSite(<OpenLead />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Gửi đăng ký học thử' }));
    expect(await screen.findByText(/Chưa gửi được/)).toBeInTheDocument();
    expect(screen.getByLabelText('Họ tên phụ huynh')).toHaveValue('  Trần Thị Hoa ');
  });

  it('máy chủ trả HTML/không phải JSON → coi là lỗi', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('<html>502</html>', { status: 502 }));
    const user = userEvent.setup();
    renderWithSite(<OpenLead />);
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: 'Gửi đăng ký học thử' }));
    expect(await screen.findByText(/Chưa gửi được/)).toBeInTheDocument();
  });

  it('bấm gửi 2 lần liên tiếp → chỉ gọi API 1 lần', async () => {
    let resolve: (r: Response) => void = () => undefined;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise<Response>((r) => { resolve = r; }));
    const user = userEvent.setup();
    renderWithSite(<OpenLead />);
    await fillValid(user);
    const btn = screen.getByRole('button', { name: 'Gửi đăng ký học thử' });
    await user.click(btn);
    expect(screen.getByRole('button', { name: 'Đang gửi…' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Đang gửi…' }));
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    resolve(new Response(JSON.stringify({ success: true }), { status: 201 }));
    expect(await screen.findByRole('dialog', { name: 'Đã nhận thông tin' })).toBeInTheDocument();
  });
});
