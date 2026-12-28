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

import { emailConfigProblems } from '../lms/notify';

describe('cấu hình email', () => {
  it('thiếu biến nào báo tên biến đó, không trả giá trị', () => {
    expect(emailConfigProblems({ GMAIL_USER: 'a@b.vn', GMAIL_APP_PASSWORD: 'x', NOTIFICATION_RECEIVER_EMAIL: 'c@d.vn' })).toEqual([]);
    expect(emailConfigProblems({ GMAIL_USER: 'a@b.vn', GMAIL_APP_PASSWORD: 'x' })).toEqual(['NOTIFICATION_RECEIVER_EMAIL']);
    expect(emailConfigProblems({ GMAIL_USER: 'your_gmail' })).toEqual(['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'NOTIFICATION_RECEIVER_EMAIL']);
  });
});
