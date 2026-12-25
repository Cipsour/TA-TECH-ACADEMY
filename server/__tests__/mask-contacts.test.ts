// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { maskContacts } from '../maskContacts';

describe('maskContacts', () => {
  it('che SĐT và email, giữ nguyên số khác', () => {
    expect(maskContacts('Con em lớp 7, gọi 0901 315 275 hoặc +84 901.315.275 nhé')).toBe('Con em lớp 7, gọi [số điện thoại] hoặc [số điện thoại] nhé');
    expect(maskContacts('mail: phu.huynh+1@gmail.com.vn')).toBe('mail: [email]');
    expect(maskContacts('Học phí 1500000 đồng, lớp 6–9, năm 2026')).toBe('Học phí 1500000 đồng, lớp 6–9, năm 2026');
    expect(maskContacts('0901315275')).toBe('[số điện thoại]');
  });
});
