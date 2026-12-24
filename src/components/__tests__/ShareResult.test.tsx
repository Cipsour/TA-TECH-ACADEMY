import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithSite } from '../../test/utils';
import { ShareResult, type ShareResultProps } from '../share/ShareResult';
import { HomePage } from '../home/HomePage';
import { PracticePage } from '../practice/PracticePage';
import type { ShareImageInput } from '../../lib/shareCard';

const render = vi.fn<(input: ShareImageInput) => Promise<Blob>>();
vi.mock('../../lib/shareCardCanvas', () => ({ renderShareImage: (i: ShareImageInput) => render(i) }));

const props: ShareResultProps = {
  slug: 'python',
  shareText: 'Em vừa hoàn thành',
  input: { variant: 'card', eyebrow: 'E', title: 'Viết game đoán số', resultLine: '3/3', noteLine: 'n', sharePath: '/hoc-thu/python', qrCaption: 'q' },
};

let clicked: string[] = [];
beforeEach(() => {
  render.mockReset();
  render.mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
  clicked = [];
  URL.createObjectURL = vi.fn(() => 'blob:x');
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    clicked.push(this.download);
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('ShareResult', () => {
  it('tải PNG: tên đã làm sạch, đúng tên tệp, có ảnh xem trước', async () => {
    const user = userEvent.setup();
    renderWithSite(<ShareResult {...props} />);
    await user.type(screen.getByLabelText(/Tên in trên ảnh/), '  Minh   Quân ');
    await user.click(screen.getByRole('button', { name: 'Tải ảnh PNG' }));
    await screen.findByText(/Đã tải ảnh về máy/);
    expect(render).toHaveBeenCalledTimes(1);
    expect(render.mock.calls[0]![0]).toMatchObject({ studentName: 'Minh Quân', variant: 'card', sharePath: '/hoc-thu/python' });
    expect(clicked).toEqual(['ta-tech-ket-qua-python.png']);
    expect(screen.getByRole('img', { name: /Ảnh xem trước: Viết game đoán số/ })).toHaveAttribute('src', 'blob:x');
  });

  it('tên giới hạn 40 ký tự; trình duyệt không vẽ được thì báo, không tải', async () => {
    const user = userEvent.setup();
    render.mockRejectedValueOnce(new Error('canvas'));
    renderWithSite(<ShareResult {...props} />);
    expect(screen.getByLabelText(/Tên in trên ảnh/)).toHaveAttribute('maxLength', '40');
    await user.click(screen.getByRole('button', { name: 'Tải ảnh PNG' }));
    await screen.findByText(/Chưa vẽ được ảnh/);
    expect(clicked).toEqual([]);
  });

  it('máy không hỗ trợ gửi tệp thì ẩn nút chia sẻ; chép link khi bị chặn thì hiện link để chép tay', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('no')) }, configurable: true });
    renderWithSite(<ShareResult {...props} />);
    expect(screen.queryByRole('button', { name: /Gửi ảnh qua Zalo/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Chép link mời bạn' }));
    expect(await screen.findByText('https://www.tuananhtinhoc.info.vn/hoc-thu/python')).toBeInTheDocument();
  });

  it('chia sẻ: dùng bảng chia sẻ của máy; em tự đóng thì không báo; lỗi khác thì tải ảnh về', async () => {
    const user = userEvent.setup();
    const share = vi.fn().mockRejectedValueOnce(new DOMException('x', 'AbortError')).mockRejectedValueOnce(new Error('x'));
    Object.assign(navigator, { share, canShare: () => true });
    renderWithSite(<ShareResult {...props} />);
    const btn = await screen.findByRole('button', { name: /Gửi ảnh qua Zalo/ });
    await user.click(btn);
    await waitFor(() => expect(share).toHaveBeenCalledTimes(1));
    expect(share.mock.calls[0]![0]).toMatchObject({ text: 'Em vừa hoàn thành https://www.tuananhtinhoc.info.vn/hoc-thu/python' });
    expect(clicked).toEqual([]);
    await user.click(btn);
    await screen.findByText(/đã tải ảnh về máy để em gửi/);
    expect(clicked).toEqual(['ta-tech-ket-qua-python.png']);
    Reflect.deleteProperty(navigator, 'share');
    Reflect.deleteProperty(navigator, 'canShare');
  });

  it('giấy chứng nhận: không có nút chép link, tên tệp chung-nhan', async () => {
    const user = userEvent.setup();
    renderWithSite(<ShareResult {...props} slug="cum-hsg" input={{ ...props.input, variant: 'certificate' }} />);
    expect(screen.queryByRole('button', { name: 'Chép link mời bạn' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tải ảnh PNG' }));
    await screen.findByText(/Đã tải ảnh về máy/);
    expect(clicked).toEqual(['ta-tech-chung-nhan-cum-hsg.png']);
  });
});

describe('giấy chứng nhận cụm trên /hoc-thu', () => {
  it('chỉ hiện khi đã xong trọn cụm', async () => {
    window.localStorage.setItem('ta_practice_done_v1', JSON.stringify(['timduong', 'vnoj', 'hsg']));
    const { unmount } = renderWithSite(<PracticePage />);
    expect(screen.queryByRole('heading', { name: /giấy chứng nhận/ })).not.toBeInTheDocument();
    unmount();
    window.localStorage.setItem('ta_practice_done_v1', JSON.stringify(['timduong', 'vnoj', 'hsg', 'ioi']));
    renderWithSite(<PracticePage />);
    expect(await screen.findAllByRole('heading', { name: /Nhận giấy chứng nhận/ })).toHaveLength(1);
  });
});

describe('link /?test=qr trong mã QR', () => {
  it('mở bài test và bỏ tham số khỏi thanh địa chỉ', async () => {
    window.history.replaceState(null, '', '/?test=qr&utm=x#a');
    renderWithSite(<HomePage teaser={null} />);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/?utm=x#a');
    window.history.replaceState(null, '', '/');
  });
});
