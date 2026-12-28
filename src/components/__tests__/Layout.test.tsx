import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithSite, captureZaloMessages } from '../../test/utils';
import { ScheduleSection } from '../home/ScheduleSection';
import { SiteHeader } from '../layout/SiteHeader';
import { THEME_STORAGE_KEY } from '../../lib/theme';

afterEach(() => {
  delete document.documentElement.dataset.theme;
  window.localStorage.clear();
});

describe('ScheduleSection – lịch khai giảng', () => {
  it('hiện 4 dòng sớm nhất, nút "Xem thêm 1 lớp" mở dòng còn lại', async () => {
    const user = userEvent.setup();
    renderWithSite(<ScheduleSection />);
    const list = () => within(document.getElementById('lich-khai-giang')!).getAllByRole('listitem');
    expect(list()).toHaveLength(4);
    expect(list()[0]).toHaveTextContent('18/12');
    expect(list()[0]).toHaveTextContent('HSG Tin học');
    await user.click(screen.getByRole('button', { name: 'Xem thêm 1 lớp' }));
    expect(list()).toHaveLength(5);
    expect(screen.queryByRole('button', { name: /Xem thêm/ })).not.toBeInTheDocument();
  });

  it('bấm "Giữ chỗ" trên một dòng → mở đúng hộp thoại khóa đó', async () => {
    const user = userEvent.setup();
    renderWithSite(<ScheduleSection />);
    await user.click(screen.getByRole('button', { name: 'Giữ chỗ MOS, khai giảng T2 04/01' }));
    expect(screen.getByRole('dialog', { name: 'Giữ chỗ khóa MOS' })).toBeInTheDocument();
  });

  it('khi một khóa đã qua ngày khai giảng: bỏ khỏi danh sách, nhắc "Đang xếp lớp mới"', () => {
    vi.setSystemTime(new Date('2026-12-20T03:00:00Z'));
    renderWithSite(<ScheduleSection />);
    expect(screen.queryByText('HSG Tin học', { selector: 'p.font-display' })).not.toBeInTheDocument();
    expect(screen.getByText(/Đang xếp lớp mới/)).toHaveTextContent('HSG Tin học');
  });

  it('không còn đợt nào → hiện hướng dẫn hỏi lịch qua Zalo', async () => {
    vi.setSystemTime(new Date('2027-06-01T03:00:00Z'));
    const messages = captureZaloMessages();
    const user = userEvent.setup();
    renderWithSite(<ScheduleSection />);
    expect(screen.getByText(/Các lớp đang xếp đợt mới/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Hỏi lịch qua Zalo' }));
    expect(window.open).toHaveBeenCalled();
    await vi.waitFor(() => expect(messages).toHaveLength(1));
  });
});

describe('SiteHeader – nền sáng/tối', () => {
  it('mặc định sáng; bấm nút → tối, nhớ lựa chọn; bấm lại → sáng', async () => {
    const user = userEvent.setup();
    renderWithSite(<SiteHeader />);
    expect(document.documentElement.dataset.theme).toBe('light');
    await user.click(screen.getByRole('button', { name: 'Chuyển sang nền tối' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    await user.click(screen.getByRole('button', { name: 'Chuyển sang nền sáng' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('mở lại trang: dùng giao diện đã lưu', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    renderWithSite(<SiteHeader />);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('menu mobile: 5 mục + Khu học viên, nút test, nút Zalo, nút đổi nền; Esc để đóng', async () => {
    const user = userEvent.setup();
    renderWithSite(<SiteHeader />);
    await user.click(screen.getByRole('button', { name: 'Mở menu' }));
    const menu = screen.getByRole('navigation', { name: 'Menu' });
    expect(within(menu).getAllByRole('link')).toHaveLength(6);
    expect(within(menu).getByRole('link', { name: /Khu học viên/ })).toHaveAttribute('href', '/hoc-vien');
    expect(within(menu).getByRole('button', { name: 'Cho con làm test 4 phút' })).toBeInTheDocument();
    expect(within(menu).getByRole('button', { name: 'Hỏi qua Zalo' })).toBeInTheDocument();
    expect(within(menu).getByRole('button', { name: /Chuyển sang nền/ })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('navigation', { name: 'Menu' })).not.toBeInTheDocument();
  });

  it('nút test trên header mở bài test', async () => {
    const user = userEvent.setup();
    renderWithSite(<SiteHeader />);
    await user.click(screen.getByRole('button', { name: /Làm test/ }));
    expect(screen.getByRole('dialog')).toHaveTextContent(/Câu 1/);
  });
});
