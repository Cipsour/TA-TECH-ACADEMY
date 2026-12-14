#!/usr/bin/env node
// Kiểm thử tải: N học sinh đăng nhập + nộp file M MB cùng lúc vào server đang chạy.
// Dùng DB DEV/TEST, KHÔNG chạy trên production (script tạo lớp + tài khoản giả).
//   BASE_URL=http://127.0.0.1:4000 ADMIN_USER=tuananh ADMIN_PASSWORD=... node scripts/loadtest.mjs [soHS=40] [MB=10]
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4000';
const ORIGIN = process.env.ORIGIN ?? 'http://localhost:5173';
const N = Number(process.argv[2] ?? 40);
const MB = Number(process.argv[3] ?? 10);
const adminUser = process.env.ADMIN_USER ?? 'tuananh';
const adminPass = process.env.ADMIN_PASSWORD;
if (!adminPass) { console.error('Thiếu ADMIN_PASSWORD (đặt qua biến môi trường).'); process.exit(2); }
if (/tuananhtinhoc\.info\.vn/.test(BASE)) { console.error('Từ chối chạy trên production.'); process.exit(2); }

class Client {
  cookie = '';
  async call(method, path, body, raw) {
    const headers = { Origin: ORIGIN, ...(this.cookie ? { Cookie: this.cookie } : {}) };
    let payload;
    if (raw) { payload = raw; headers['Content-Type'] = 'application/octet-stream'; }
    else if (body !== undefined) { payload = JSON.stringify(body); headers['Content-Type'] = 'application/json'; }
    const url = path.startsWith('http') || path.startsWith('/api/') ? (path.startsWith('/') ? BASE + path : path) : `${BASE}/api/v1${path}`;
    const res = await fetch(url, { method, headers, body: payload });
    const set = res.headers.getSetCookie?.() ?? [];
    for (const c of set) if (c.startsWith('ta_sid=')) this.cookie = c.split(';')[0];
    const text = await res.text();
    let json = null; try { json = text ? JSON.parse(text) : null; } catch { /* không phải JSON */ }
    if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${text.slice(0, 160)}`);
    return json;
  }
}

const pct = (arr, p) => arr.slice().sort((a, b) => a - b)[Math.min(arr.length - 1, Math.floor((p / 100) * arr.length))] ?? 0;
const now = Date.now();
const vn = (ms) => new Date(ms + 7 * 3600_000).toISOString().slice(0, 16);

const admin = new Client();
await admin.call('POST', '/auth/login', { identifier: adminUser, password: adminPass, remember: false });
const tag = Date.now().toString(36);
const cls = await admin.call('POST', '/classes', { name: `LoadTest ${tag}`, type: 'SCHOOL', schoolYear: '2026-2027' });
const imp = await admin.call('POST', '/users/import/commit', { rows: Array.from({ length: N }, (_, i) => ({ fullName: `Tải Thử ${tag} ${String.fromCharCode(65 + (i % 26))}${i}`, dob: null, note: null })), classId: cls.id, isYoungLearner: false, guardianConsent: true });
const a = await admin.call('POST', '/assignments', { title: `Load ${tag}`, submissionTypes: ['FILE'], allowedExt: ['pdf'] });
const t = await admin.call('POST', `/assignments/${a.id}/targets`, { scope: 'CLASS', classId: cls.id, openAt: vn(now - 3600_000), dueAt: vn(now + 86400_000), status: 'PUBLISHED' });

// File PDF giả: magic bytes hợp lệ + đệm cho đủ dung lượng.
const head = Buffer.from('%PDF-1.4\n');
const file = Buffer.concat([head, Buffer.alloc(MB * 1024 * 1024 - head.length - 6, 0x20), Buffer.from('%%EOF\n')]);

console.log(`Chuẩn bị xong: ${imp.slips.length} HS, file ${MB} MB. Bắt đầu nộp đồng thời…`);
const lat = []; let fail = 0; const errors = [];
const t0 = performance.now();
await Promise.all(imp.slips.map(async (s) => {
  const c = new Client();
  const start = performance.now();
  try {
    await c.call('POST', '/auth/login', { identifier: s.username, password: s.tempPassword, remember: false });
    const np = `Mat-khau-${tag}-${Math.random().toString(36).slice(2, 10)}`;
    await c.call('POST', '/auth/change-password', { currentPassword: s.tempPassword, newPassword: np, confirmPassword: np });
    const init = await c.call('POST', `/targets/${t.id}/uploads`, { name: 'bai.pdf', size: file.length, mime: 'application/pdf' });
    await c.call('PUT', init.uploadUrl, undefined, file);
    await c.call('POST', `/targets/${t.id}/submissions`, { fileIds: [init.fileId], links: [] });
    lat.push(performance.now() - start);
  } catch (e) { fail += 1; errors.push(String(e.message ?? e)); }
}));
const total = (performance.now() - t0) / 1000;
const ok = lat.length;
console.log(`\nKết quả: ${ok}/${N} thành công, ${fail} lỗi, tổng ${total.toFixed(1)} giây`);
if (ok) console.log(`Thời gian mỗi HS (đăng nhập→nộp): p50 ${(pct(lat, 50) / 1000).toFixed(1)}s · p95 ${(pct(lat, 95) / 1000).toFixed(1)}s · max ${(Math.max(...lat) / 1000).toFixed(1)}s`);
if (errors.length) console.log('Lỗi mẫu:', [...new Set(errors)].slice(0, 3));
const list = await admin.call('GET', `/targets/${t.id}/submissions`);
const submitted = list.rows.filter((r) => r.latest).length;
console.log(`Server ghi nhận ${submitted}/${N} bài nộp.`);
process.exit(fail === 0 && submitted === N ? 0 : 1);
