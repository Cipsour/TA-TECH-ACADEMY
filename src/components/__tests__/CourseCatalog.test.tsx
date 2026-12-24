import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { CourseCatalog } from '../CourseCatalog';

it('Lộ trình THCS: ghi theo buổi, không còn nhãn phút, giữ số buổi khóa và học phần', async () => {
  render(<CourseCatalog onOpenRegisterModal={vi.fn()} />);
  const heading = screen.getByRole('heading', { name: 'Lộ trình Lập trình THCS 72 Buổi' });
  const card = heading.closest('.rounded-2xl') as HTMLElement;
  expect(card).toHaveTextContent('72 Buổi');
  expect(card).not.toHaveTextContent(/phút/i);

  await userEvent.click([...card.querySelectorAll('button')].find((b) => b.textContent?.includes('Xem Khung Chương Trình'))!);
  const syllabus = screen.getByText('Mô-đun & Bài Học Chi Tiết:').parentElement as HTMLElement;
  expect(screen.getAllByText('1 buổi')).toHaveLength(10);
  expect(syllabus).not.toHaveTextContent(/phút/i);
  const perModule = [...syllabus.textContent!.matchAll(/\((\d+) Buổi\)/g)].map((m) => Number(m[1]));
  expect(perModule).toEqual([8, 12, 10, 16, 12, 8, 6]);
});
