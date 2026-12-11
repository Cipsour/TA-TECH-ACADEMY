import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  escapeHtml,
  escapeTelegramMarkdown,
  normalizeVnPhone,
  validateLeadInput,
  validateBookingInput,
  validateLeadUpdate,
  isInvalid,
  isValidId,
} from '../server/validation';
import { hashPassword, verifyPassword, checkPasswordStrength, isLeakedDefaultPassword } from '../server/password';
import { RateLimiter } from '../server/rateLimit';

test('escapeHtml escape đủ 5 ký tự đặc biệt', () => {
  assert.equal(escapeHtml(`<b>"a" & 'b'</b>`), '&lt;b&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/b&gt;');
  assert.equal(escapeHtml(undefined), '');
});

test('escapeTelegramMarkdown escape ký tự MarkdownV2', () => {
  assert.equal(escapeTelegramMarkdown('*a*_b_[c](d).!'), '\\*a\\*\\_b\\_\\[c\\]\\(d\\)\\.\\!');
});

test('normalizeVnPhone', () => {
  assert.equal(normalizeVnPhone('0912 345 678'), '0912345678');
  assert.equal(normalizeVnPhone('+84 987.654.321'), '0987654321');
  assert.equal(normalizeVnPhone('84987654321'), '0987654321');
  for (const bad of ['0212345678', '091234567', '09123456789', 'abc', '0112345678']) {
    assert.equal(normalizeVnPhone(bad), null, bad);
  }
});

test('validateLeadInput: hợp lệ & các lỗi', () => {
  const ok = validateLeadInput({ name: '  An  ', phone: '0912345678', desiredCourse: 'Python', email: 'A@B.VN' });
  assert.ok(ok.ok && ok.data.name === 'An' && ok.data.email === 'a@b.vn' && ok.data.source === 'FORM');

  const cases: Array<[unknown, RegExp]> = [
    [null, /không hợp lệ/],
    [{ phone: '0912345678', desiredCourse: 'X' }, /Họ tên/],
    [{ name: 'a'.repeat(101), phone: '0912345678', desiredCourse: 'X' }, /tối đa 100/],
    [{ name: 'A', phone: '0212345678', desiredCourse: 'X' }, /Số điện thoại/],
    [{ name: { x: 1 }, phone: '0912345678', desiredCourse: 'X' }, /Họ tên không hợp lệ/],
    [{ name: 'A', phone: '0912345678', desiredCourse: 'X', notes: 'n'.repeat(1001) }, /tối đa 1000/],
    [{ name: 'A', phone: '0912345678', desiredCourse: 'X', email: 'x@' }, /Email/],
  ];
  for (const [input, re] of cases) {
    const r = validateLeadInput(input);
    assert.ok(isInvalid(r) && re.test(r.error), JSON.stringify(input).slice(0, 60));
  }
});

test('validateBookingInput: ngày không tồn tại bị từ chối', () => {
  const base = { name: 'A', phone: '0812345678', desiredCourse: 'X', timeSlot: '09:00' };
  assert.ok(isInvalid(validateBookingInput({ ...base, bookingDate: '2026-02-30' })));
  const ok = validateBookingInput({ ...base, bookingDate: '2026-02-28', format: 'HACK' });
  assert.ok(ok.ok && ok.data.format === 'ONLINE');
});

test('validateLeadUpdate & isValidId', () => {
  assert.ok(isInvalid(validateLeadUpdate({ status: 'HACKED' })));
  assert.ok(isInvalid(validateLeadUpdate({})));
  assert.ok(validateLeadUpdate({ status: 'CONTACTED' }).ok);
  assert.ok(isValidId('lead-1a2b'));
  assert.ok(!isValidId('../etc'));
});

test('hashPassword/verifyPassword: scrypt, salt riêng, hash cũ tự nâng cấp', () => {
  const h1 = hashPassword('Correct-Horse-9');
  const h2 = hashPassword('Correct-Horse-9');
  assert.notEqual(h1, h2, 'mỗi lần băm phải có salt khác nhau');
  assert.deepEqual(verifyPassword('Correct-Horse-9', h1), { valid: true, needsRehash: false });
  assert.equal(verifyPassword('wrong', h1).valid, false);

  const legacy = crypto.createHmac('sha256', 'ta_tech_academy_auth_salt_2026').update('Old-Pass-123').digest('hex');
  assert.deepEqual(verifyPassword('Old-Pass-123', legacy), { valid: true, needsRehash: true });
  assert.equal(verifyPassword('x', 'garbage').valid, false);
  assert.equal(verifyPassword('x', '').valid, false);
});

test('chính sách mật khẩu', () => {
  assert.ok(isLeakedDefaultPassword('Admin@123456'));
  assert.match(checkPasswordStrength('short') ?? '', /tối thiểu/);
  assert.match(checkPasswordStrength('Admin@123456') ?? '', /lộ/);
  assert.equal(checkPasswordStrength('Đủ-dài-và-mới-2026'), null);
});

test('RateLimiter chặn sau N lần và reset được', () => {
  const rl = new RateLimiter(3, 60_000);
  for (let i = 0; i < 3; i++) {
    assert.equal(rl.retryAfter('k'), 0);
    rl.hit('k');
  }
  assert.ok(rl.retryAfter('k') > 0);
  assert.equal(rl.retryAfter('other'), 0);
  rl.reset('k');
  assert.equal(rl.retryAfter('k'), 0);
});
