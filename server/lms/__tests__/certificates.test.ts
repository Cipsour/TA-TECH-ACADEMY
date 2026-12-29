// @vitest-environment node
import { execFile } from 'child_process';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'util';
import { describe, expect, it } from 'vitest';
import { LMS_LIMITS, type Certificate } from '../../../src/lib/lms/contract';
import { ADMIN, setupApp } from './helpers';

const ctx = setupApp();
const PDF = Buffer.from('%PDF-1.4\nchứng nhận của An');

async function scenario() {
  const teacher = ctx.as(await ctx.token(ADMIN));
  const classId = (await teacher.post('/api/lms/classes', { name: 'Python 1/2 <K1>' })).body.class.id as string;
  const make = async (name: string, email: string, classIds: string[]) => {
    const { body } = await teacher.post('/api/lms/students', { name, email, classIds });
    return { id: body.student.id as string, api: ctx.as(await ctx.token({ email, password: body.temporaryPassword })) };
  };
  const an = await make('Trần Văn An', 'an@example.com', [classId]);
  const binh = await make('Lê Thị Bình', 'binh@example.com', [classId]);
  const la = await make('Người Lạ', 'la@example.com', []);
  const url = (id: string) => `/api/lms/classes/${classId}/certificates/${id}`;
  const put = (who: ReturnType<typeof ctx.as>, id: string, body: Buffer = PDF, name = 'cn.pdf') => who.put(url(id)).attach('file', body, name);
  return { teacher, classId, an, binh, la, url, put };
}

describe('chứng nhận PDF', () => {
  it('cấp → đúng học viên thấy và tải được; bạn cùng lớp không thấy', async () => {
    const s = await scenario();
    const res = await s.put(s.teacher, s.an.id);
    expect(res.status).toBe(200);
    const cert = res.body.certificate as Certificate;
    expect(cert.file.name).toBe('Chứng nhận - Python 1-2 K1.pdf');

    const mine = (await s.an.api.get('/api/lms/me/overview')).body.overview.classes[0];
    expect(mine.certificates).toEqual([cert]);
    const file = await s.an.api.get(`/api/lms/files/${cert.file.id}`).buffer(true);
    expect(Buffer.from(file.body as Uint8Array).equals(PDF)).toBe(true);
    expect(file.headers['content-disposition']).toMatch(/^attachment/);

    expect((await s.binh.api.get('/api/lms/me/overview')).body.overview.classes[0].certificates).toEqual([]);
    expect((await s.binh.api.get(`/api/lms/files/${cert.file.id}`)).status).toBe(404);
    expect((await s.teacher.get(`/api/lms/classes/${s.classId}`)).body.detail.certificates).toEqual([cert]);
  });

  it('cấp lại thay file cũ, thu hồi xóa file', async () => {
    const s = await scenario();
    const first = (await s.put(s.teacher, s.an.id)).body.certificate as Certificate;
    const second = (await s.put(s.teacher, s.an.id, Buffer.from('%PDF-1.7 mới'))).body.certificate as Certificate;
    expect(second.id).toBe(first.id);
    expect(await ctx.uploads()).toEqual([second.file.id]);
    expect((await s.an.api.get(`/api/lms/files/${first.file.id}`)).status).toBe(404);
    expect((await s.teacher.del(s.url(s.an.id))).status).toBe(200);
    expect(await ctx.uploads()).toEqual([]);
    expect((await s.teacher.del(s.url(s.an.id))).status).toBe(404);
  });

  it('từ chối: học viên tự cấp, file giả PDF, quá lớn, thiếu file, học viên ngoài lớp; không để lại file rác', async () => {
    const s = await scenario();
    expect((await s.an.api.put(s.url(s.an.id))).status).toBe(403);
    expect((await s.an.api.del(s.url(s.an.id))).status).toBe(403);
    const fake = await s.put(s.teacher, s.an.id, Buffer.from('<script>'));
    expect(fake.status).toBe(400);
    expect(fake.body.error).toContain('không phải PDF');
    expect((await s.put(s.teacher, s.an.id, Buffer.alloc(0))).status).toBe(400);
    const big = await s.put(s.teacher, s.an.id, Buffer.concat([PDF, Buffer.alloc(LMS_LIMITS.maxCertificateBytes)]));
    expect(big.status).toBe(413);
    expect(big.body.error).toContain('5 MB');
    expect((await s.teacher.put(s.url(s.an.id))).status).toBe(400);
    expect((await s.teacher.put(s.url(s.la.id))).status).toBe(404);
    expect(await ctx.uploads()).toEqual([]);
  });

  it('script chuyển dữ liệu chép PDF của bản cũ, chạy lại không nhân đôi', async () => {
    await ctx.token(ADMIN);
    const db = new DatabaseSync(ctx.file('academy.sqlite'));
    db.exec(`
      CREATE TABLE classes(id TEXT, program TEXT, title TEXT, teacher TEXT, starts TEXT, location TEXT, fee INTEGER, capacity INTEGER, open INTEGER);
      CREATE TABLE students(id TEXT, email TEXT, name TEXT, secret TEXT, role TEXT);
      CREATE TABLE enrollments(id TEXT, requestId TEXT, classId TEXT, userId TEXT, studentName TEXT, attended INTEGER, assessment TEXT, certificate BLOB);
      INSERT INTO classes VALUES('c1','p','Scratch K1','T','2026-09-01T12:00:00Z','Meet',0,5,1);
      INSERT INTO students VALUES('s1','cu@example.com','Học Viên Cũ','ab:${'0'.repeat(64)}','STUDENT');
    `);
    db.prepare("INSERT INTO enrollments VALUES('e1','r1','c1','s1','Học Viên Cũ',1,'',?)").run(PDF);
    db.close();
    const run = () => promisify(execFile)('npx', ['tsx', 'scripts/migrate-codex-sqlite.ts', '--data', ctx.dir, '--apply'], { env: { ...process.env, DATABASE_URL: '' } });
    expect((await run()).stdout).toContain('certificates: 1');
    expect((await run()).stdout).toContain('certificates: 0');

    const saved = await ctx.readJson<Certificate[]>('lms/certificates.json');
    expect(saved).toHaveLength(1);
    expect(await ctx.uploads()).toEqual([saved[0]!.file.id]);
    ctx.restart();
    const teacher = ctx.as(await ctx.token(ADMIN));
    const file = await teacher.get(`/api/lms/files/${saved[0]!.file.id}`).buffer(true);
    expect(Buffer.from(file.body as Uint8Array).equals(PDF)).toBe(true);
  });
});
