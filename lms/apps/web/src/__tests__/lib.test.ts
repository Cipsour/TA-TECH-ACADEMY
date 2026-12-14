import { describe, expect, it } from 'vitest';
import { t } from '../i18n';
import { chunk, slipStore } from '../lib/slipStore';

describe('t()', () => {
  it('thay tham số và giữ nguyên tham số thiếu', () => {
    expect(t('dashboard.hello', { name: 'An' })).toBe('Chào An');
    expect(t('dashboard.hello')).toBe('Chào {name}');
    expect(t('dashboard.hello', {})).toBe('Chào {name}');
  });
});

describe('slipStore', () => {
  it('chia 8 phiếu/trang', () => {
    expect(chunk([1, 2, 3, 4, 5, 6, 7, 8, 9], 8)).toEqual([[1, 2, 3, 4, 5, 6, 7, 8], [9]]);
    expect(chunk([], 8)).toEqual([]);
  });
  it('xoá mật khẩu tạm khỏi bộ nhớ', () => {
    slipStore.set([{ userId: 'u', fullName: 'A', username: 'a', tempPassword: 'abcd-efgh', note: null }], '/dashboard');
    expect(slipStore.get()?.slips).toHaveLength(1);
    slipStore.clear();
    expect(slipStore.get()).toBeNull();
  });
});
