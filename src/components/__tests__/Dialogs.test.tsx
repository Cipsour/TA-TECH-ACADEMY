import React, { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithSite, gtagEvents, captureZaloMessages } from '../../test/utils';
import { useSiteActions } from '../../context/SiteActions';
import { CoursesSection } from '../home/CoursesSection';
import { Modal } from '../ui/Modal';
import { PlacementTest } from '../PlacementTest';

describe('Modal', () => {
  it('Esc và bấm nền tối để đóng; khóa cuộn nền khi mở, trả lại khi đóng', () => {
    const onClose = vi.fn();
    const { unmount } = render(<Modal open onClose={onClose} title="Hộp thoại">nội dung</Modal>);
    expect(screen.getByRole('dialog', { name: 'Hộp thoại' })).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalledTimes(2);
    fireEvent.mouseDown(screen.getByText('nội dung')); // bấm bên trong không đóng
    expect(onClose).toHaveBeenCalledTimes(2);
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('nút Đóng có nhãn cho trình đọc màn hình và kích thước ≥ 44px', () => {
    render(<Modal open onClose={() => undefined} title="X">a</Modal>);
    expect(screen.getByRole('button', { name: 'Đóng' }).className).toMatch(/w-11 h-11/);
  });
});

describe('CoursesSection – khóa học & lịch', () => {
  it('mặc định hiện cả 5 khóa, mỗi thẻ có học phí, giá/buổi, ngày khai giảng, nút giữ chỗ', () => {
    renderWithSite(<CoursesSection />);
    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(5);
    for (const c of cards) {
      expect(within(c).getByText(/\d\.\d{3}\.000đ/)).toBeInTheDocument();
      expect(within(c).getByText(/≈ .*\/buổi/)).toBeInTheDocument();
      expect(within(c).getAllByText(/Khai giảng/).length).toBeGreaterThan(0);
      expect(within(c).getByRole('button', { name: 'Giữ chỗ qua Zalo' })).toBeInTheDocument();
    }
  });

  it.each([
    ['Tiểu học', ['IC3 Spark']],
    ['THCS (lớp 6–9)', ['IC3 Spark', 'Lập trình THCS', 'MOS', 'HSG Tin học']],
    ['THPT', ['MOS', 'Applied AI', 'HSG Tin học']],
    ['Sinh viên & người đi làm', ['MOS', 'Applied AI']],
  ])('lọc "%s"', async (label, names) => {
    const user = userEvent.setup();
    renderWithSite(<CoursesSection />);
    await user.click(screen.getByRole('radio', { name: label }));
    expect(screen.getByRole('radio', { name: label })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(names);
  });

  it('sau ngày khai giảng, thẻ chuyển sang "Đang xếp lớp"', () => {
    vi.setSystemTime(new Date('2027-03-01T03:00:00Z'));
    renderWithSite(<CoursesSection />);
    expect(screen.getAllByText('Đang xếp lớp')).toHaveLength(5);
    expect(screen.getAllByText(/nhắn Zalo để được báo/)).toHaveLength(5);
  });
});

describe('HoldSeatDialog – giữ chỗ qua Zalo', () => {
  it('chưa chọn lớp → báo lỗi, không mở Zalo; chọn lớp → mở Zalo với tin nhắn đúng, đóng hộp thoại', async () => {
    const messages = captureZaloMessages();
    const user = userEvent.setup();
    renderWithSite(<CoursesSection />);
    const ic3 = screen.getAllByRole('article')[0];
    await user.click(within(ic3).getByRole('button', { name: 'Giữ chỗ qua Zalo' }));
    const dialog = screen.getByRole('dialog', { name: /Giữ chỗ khóa/ });
    await user.click(within(dialog).getByRole('button', { name: 'Mở Zalo để giữ chỗ' }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Chọn khối lớp');
    expect(window.open).not.toHaveBeenCalled();

    await user.selectOptions(within(dialog).getByLabelText('Con học lớp mấy?'), within(dialog).getAllByRole('option')[1]);
    await user.click(within(dialog).getByRole('button', { name: 'Mở Zalo để giữ chỗ' }));
    expect(window.open).toHaveBeenCalledWith('https://zalo.me/0901315275', '_blank', 'noopener,noreferrer');
    await vi.waitFor(() => expect(messages).toHaveLength(1));
    const msg = messages[0];
    expect(msg).toMatch(/giữ chỗ khóa .+ – đợt Khai giảng/);
    expect(msg).toMatch(/Khối lớp: /);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(gtagEvents().find((e) => e.name === 'zalo_click')?.params.location).toBe('hold_seat');
  });

  it('phụ huynh không dùng Zalo → chuyển sang form, khóa được chọn sẵn', async () => {
    const user = userEvent.setup();
    renderWithSite(<CoursesSection />);
    await user.click(within(screen.getAllByRole('article')[1]).getByRole('button', { name: 'Giữ chỗ qua Zalo' }));
    await user.click(screen.getByRole('button', { name: /Không dùng Zalo/ }));
    expect(screen.getByRole('dialog', { name: 'Đăng ký học thử miễn phí' })).toBeInTheDocument();
    expect(screen.getByLabelText('Khóa quan tâm')).not.toHaveValue('Chưa rõ – nhờ thầy tư vấn');
  });
});

describe('CourseDetailDialog', () => {
  it('xem chương trình: có học phí đầy đủ, nội dung học phần, và 2 hành động', async () => {
    const user = userEvent.setup();
    renderWithSite(<CoursesSection />);
    await user.click(within(screen.getAllByRole('article')[1]).getByRole('button', { name: /^Xem chi tiết khóa/ }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Nội dung chương trình')).toBeInTheDocument();
    expect(within(dialog).getByText('Học phí')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Giữ chỗ qua Zalo' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Để lại SĐT, thầy gọi lại' })).toBeInTheDocument();
  });
});

const ANSWERS = [
  'THCS (lớp 6–9)', 'Tự làm game, app', 'Đã làm Scratch', 'Gõ văn bản, làm slide cơ bản',
  'Hình vuông', 'Quay đầu và đi tiếp', '0, 2, 4 (mỗi số một dòng)', 'C4', 'Dòng 2', '7', 'A → B → C → D', '32',
];

describe('PlacementTest – test 4 phút, 12 câu', () => {
  it('test_start bắn đúng 1 lần ở câu đầu; test_complete khi xong; có nút quay lại', async () => {
    const user = userEvent.setup();
    render(<PlacementTest source="hero" onClose={() => undefined} onRequestCallback={() => undefined} />);
    expect(gtagEvents()).toHaveLength(0); // mở test chưa tính là bắt đầu
    await user.click(screen.getByRole('button', { name: ANSWERS[0], exact: true } as never));
    await user.click(screen.getByRole('button', { name: /Câu trước/ }));
    expect(screen.getByText(/Câu 1\/12/)).toBeInTheDocument();
    for (const a of ANSWERS) await user.click(screen.getByRole('button', { name: a }));
    const names = gtagEvents().map((e) => e.name);
    expect(names.filter((n) => n === 'test_start')).toHaveLength(1);
    expect(names.filter((n) => n === 'test_complete')).toHaveLength(1);
    expect(gtagEvents().find((e) => e.name === 'test_complete')?.params).toMatchObject({ source: 'hero', course: 'course-middle-school-roadmap', logic_correct: 2, correct_count: 8 });
  });

  it('màn kết quả: tên khóa, điểm bắt đầu, lớp gần nhất, 2 nút hành động, học phí', async () => {
    const onCallback = vi.fn();
    const messages = captureZaloMessages();
    const user = userEvent.setup();
    render(<PlacementTest source="hero" onClose={() => undefined} onRequestCallback={onCallback} />);
    for (const a of ANSWERS) await user.click(screen.getByRole('button', { name: a }));
    expect(screen.getByRole('heading', { name: 'Gợi ý cho con: Lập trình THCS' })).toBeInTheDocument();
    expect(screen.getByText(/Bắt đầu từ: Học phần 3/)).toBeInTheDocument();
    expect(screen.getByText(/Lớp gần nhất/)).toHaveTextContent('T7 02/01');
    await user.click(screen.getByRole('button', { name: 'Nhận lộ trình qua Zalo' }));
    expect(window.open).toHaveBeenCalled();
    await vi.waitFor(() => expect(messages[0]).toContain('Gợi ý: Lập trình THCS – bắt đầu từ Học phần 3'));
    await user.click(screen.getByRole('button', { name: 'Để lại SĐT, thầy gọi lại' }));
    expect(onCallback).toHaveBeenCalledWith('Lập trình THCS');
  });

  it('Làm lại test → về câu 1, xóa kết quả', async () => {
    const user = userEvent.setup();
    render(<PlacementTest source="hero" onClose={() => undefined} onRequestCallback={() => undefined} />);
    for (const a of ANSWERS) await user.click(screen.getByRole('button', { name: a }));
    await user.click(screen.getByRole('button', { name: 'Làm lại test' }));
    expect(screen.getByText(/Câu 1\/12/)).toBeInTheDocument();
  });
});

const OpenTest: React.FC = () => {
  const { startTest } = useSiteActions();
  useEffect(() => startTest('x'), [startTest]);
  return null;
};

describe('SiteDialogs', () => {
  it('chỉ 1 hộp thoại tại 1 thời điểm: từ kết quả test chuyển sang form', async () => {
    const user = userEvent.setup();
    renderWithSite(<OpenTest />);
    for (const a of ANSWERS) await user.click(screen.getByRole('button', { name: a }));
    await user.click(screen.getByRole('button', { name: 'Để lại SĐT, thầy gọi lại' }));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByLabelText('Khóa quan tâm')).toHaveValue('Lập trình THCS');
  });
});
