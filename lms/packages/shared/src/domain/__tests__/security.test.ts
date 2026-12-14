import { describe, expect, it } from 'vitest';
import { checkPasswordPolicy, isEmbeddedBrowser, safeNextPath } from '../security';

describe('checkPasswordPolicy', () => {
  it('độ dài theo nhóm HS', () => {
    expect(checkPasswordPolicy({ password: 'meo123', isYoungLearner: true })).toEqual([]);
    expect(checkPasswordPolicy({ password: 'meo123', isYoungLearner: false })[0]).toMatch(/8 ký tự/);
    expect(checkPasswordPolicy({ password: 'a'.repeat(129), isYoungLearner: false })).toContain('Mật khẩu tối đa 128 ký tự.');
  });
  it('chặn mật khẩu dễ đoán, lặp ký tự, chứa username', () => {
    expect(checkPasswordPolicy({ password: '12345678', isYoungLearner: false }).join()).toMatch(/dễ đoán/);
    expect(checkPasswordPolicy({ password: 'aaaaaaaa', isYoungLearner: false }).join()).toMatch(/lặp/);
    expect(checkPasswordPolicy({ password: 'an.nv2027x', isYoungLearner: false, username: 'an.nv' }).join()).toMatch(/tên đăng nhập/);
    expect(checkPasswordPolicy({ password: 'Bauto-Gialai9', isYoungLearner: false, username: 'an.nv' })).toEqual([]);
  });
});

describe('safeNextPath', () => {
  it('nhận đường dẫn nội bộ', () => {
    expect(safeNextPath('/classes/abc?tab=bai-tap')).toBe('/classes/abc?tab=bai-tap');
  });
  it.each(['https://evil.com', '//evil.com', '/\\evil.com', 'javascript:alert(1)', '/a\nb', '', 42, undefined])(
    'chặn %s',
    (value) => {
      expect(safeNextPath(value)).toBe('/dashboard');
    }
  );
});

describe('isEmbeddedBrowser', () => {
  it('nhận diện Zalo và Facebook', () => {
    expect(isEmbeddedBrowser('Mozilla/5.0 (Linux; Android 13) Chrome/120 Mobile Safari/537.36 Zalo android/12060')).toBe(true);
    expect(isEmbeddedBrowser('Mozilla/5.0 (iPhone) [FBAN/FBIOS;FBAV/450.0]')).toBe(true);
    expect(isEmbeddedBrowser('Mozilla/5.0 (Windows NT 10.0) Chrome/131.0 Safari/537.36')).toBe(false);
  });
});
