import { describe, expect, it, vi } from 'vitest';
import { buildZaloMessage, openZalo, ZALO_URL, ZALO_TOAST_EVENT } from '../zalo';
import { sanitizeParams, track } from '../analytics';

describe('buildZaloMessage', () => {
  it('giữ chỗ: có khóa, đợt, khối lớp; không có "đặt cọc"', () => {
    const msg = buildZaloMessage({ intent: 'hold_seat', course: 'IC3 Spark', grade: 'Lớp 5', intakeLabel: 'Khai giảng 26/12' });
    expect(msg).toContain('giữ chỗ khóa IC3 Spark – đợt Khai giảng 26/12');
    expect(msg).toContain('Khối lớp: Lớp 5.');
    expect(msg).not.toMatch(/đặt cọc/);
  });

  it('giữ chỗ khi thiếu khóa vẫn ra câu đọc được', () => {
    expect(buildZaloMessage({ intent: 'hold_seat' })).toContain('(chưa chọn khóa)');
  });

  it('kết quả test có tóm tắt và lời nhờ gửi lộ trình', () => {
    const msg = buildZaloMessage({ intent: 'test_result', course: 'HSG Tin học', grade: 'THCS (lớp 6–9)', resultSummary: 'Gợi ý: HSG Tin học.' });
    expect(msg).toContain('vừa làm test đầu vào');
    expect(msg).toContain('Gợi ý: HSG Tin học.');
    expect(msg).toContain('lộ trình chi tiết');
  });

  it('hỏi chung khi không có khóa', () => {
    expect(buildZaloMessage({ intent: 'ask' })).toContain('học phí các khóa Tin học');
  });

  it('cắt chuỗi quá dài và gộp khoảng trắng/xuống dòng', () => {
    const msg = buildZaloMessage({ intent: 'ask', course: `A\n\n${'B'.repeat(500)}` });
    const line = msg.split('\n')[1];
    expect(line.length).toBeLessThan(200);
  });

  it('không chứa SĐT', () => {
    expect(buildZaloMessage({ intent: 'registration', course: 'MOS', grade: 'Lớp 9' })).not.toMatch(/\d{9,}/);
  });
});

describe('openZalo', () => {
  it('mở đúng link, sao chép tin nhắn, bắn toast và event zalo_click', async () => {
    const onToast = vi.fn();
    window.addEventListener(ZALO_TOAST_EVENT, onToast);
    openZalo('test_location', { intent: 'ask', course: 'MOS', grade: 'Lớp 10' });

    expect(window.open).toHaveBeenCalledWith(ZALO_URL, '_blank', 'noopener,noreferrer');
    expect(window.gtag).toHaveBeenCalledWith('event', 'zalo_click', { location: 'test_location', intent: 'ask', course: 'MOS', grade: 'Lớp 10' });
    await vi.waitFor(() => expect(onToast).toHaveBeenCalled());
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(expect.stringContaining('khóa MOS'));
    expect((onToast.mock.calls[0][0] as CustomEvent).detail.copied).toBe(true);
    window.removeEventListener(ZALO_TOAST_EVENT, onToast);
  });

  it('không có tin nhắn → chỉ mở Zalo, không sao chép', () => {
    openZalo('footer');
    expect(window.open).toHaveBeenCalledTimes(1);
    expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
  });

  it('clipboard lỗi → toast báo chưa sao chép (copied=false)', async () => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: vi.fn(() => Promise.reject(new Error('denied'))) } });
    document.execCommand = vi.fn(() => false);
    const onToast = vi.fn();
    window.addEventListener(ZALO_TOAST_EVENT, onToast);
    openZalo('x', { intent: 'ask' });
    await vi.waitFor(() => expect(onToast).toHaveBeenCalled());
    expect((onToast.mock.calls[0][0] as CustomEvent).detail.copied).toBe(false);
    window.removeEventListener(ZALO_TOAST_EVENT, onToast);
  });
});

describe('analytics', () => {
  it('sanitizeParams bỏ PII (mọi kiểu viết hoa), giá trị rỗng, cắt chuỗi dài', () => {
    const out = sanitizeParams({ name: 'A', Phone: '09', EMAIL: 'x', sdt: '1', course: 'MOS', grade: '', n: 0, ok: false, long: 'x'.repeat(300) });
    expect(out).toEqual({ course: 'MOS', n: 0, ok: false, long: 'x'.repeat(100) });
  });

  it('track gọi gtag với tham số đã làm sạch', () => {
    track('lead_submit', { form: 'lead', phone: '0901315275' });
    expect(window.gtag).toHaveBeenCalledWith('event', 'lead_submit', { form: 'lead' });
  });

  it('track không lỗi khi chưa có gtag', () => {
    window.gtag = undefined;
    expect(() => track('test_start')).not.toThrow();
  });
});
