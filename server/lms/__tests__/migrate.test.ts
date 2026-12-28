// @vitest-environment node
import { randomBytes, scryptSync } from 'crypto';
import fs from 'fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { convertCodexSecret, migrateCodex, type CodexData } from '../../migrate/codexToV2';
import { readRecords, writeRecords } from '../jsonFile';
import type { User } from '../../db';
import { ADMIN, setupApp } from './helpers';

const ctx = setupApp();

/** Băm đúng như bản live: salt hex dùng làm chuỗi, scryptSync tham số mặc định. */
const codexSecret = (pw: string) => {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pw, salt, 32).toString('hex')}`;
};

/** Đúng cấu trúc bảng trong server/academy.ts của nhánh vps-live. */
function makeLiveDb(file: string, studentPassword: string) {
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE classes(id TEXT PRIMARY KEY, owner TEXT NOT NULL, program TEXT NOT NULL, title TEXT NOT NULL,
      teacher TEXT NOT NULL, starts TEXT NOT NULL, location TEXT NOT NULL, fee INTEGER NOT NULL, capacity INTEGER NOT NULL, open INTEGER NOT NULL, sessions INTEGER);
    CREATE TABLE requests(id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, grade TEXT,
      desiredCourse TEXT NOT NULL, notes TEXT, source TEXT NOT NULL, status TEXT NOT NULL, createdAt TEXT NOT NULL,
      classId TEXT REFERENCES classes(id), seat TEXT NOT NULL DEFAULT 'INQUIRY', requestKey TEXT UNIQUE);
    CREATE TABLE students(id TEXT PRIMARY KEY,email TEXT NOT NULL COLLATE NOCASE UNIQUE,name TEXT NOT NULL,secret TEXT NOT NULL,role TEXT NOT NULL DEFAULT 'STUDENT');
    CREATE TABLE enrollments(id TEXT PRIMARY KEY,requestId TEXT NOT NULL UNIQUE REFERENCES requests(id),
      classId TEXT NOT NULL REFERENCES classes(id),userId TEXT NOT NULL,studentName TEXT NOT NULL,attended INTEGER DEFAULT 0,assessment TEXT DEFAULT '',certificate BLOB, UNIQUE(classId,userId));
    CREATE TABLE tasks(id TEXT PRIMARY KEY,classId TEXT NOT NULL REFERENCES classes(id),title TEXT NOT NULL,body TEXT NOT NULL);
    CREATE TABLE lesson_progress(enrollmentId TEXT NOT NULL,lessonId TEXT NOT NULL, PRIMARY KEY(enrollmentId,lessonId));
    CREATE TABLE answers(taskId TEXT NOT NULL,enrollmentId TEXT NOT NULL, answer TEXT NOT NULL,feedback TEXT NOT NULL DEFAULT '',revision INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(taskId,enrollmentId));
  `);
  const run = (sql: string, ...p: (string | number | null)[]) => db.prepare(sql).run(...p);
  run("INSERT INTO classes VALUES('c1','t','course-middle-school-roadmap','Scratch & Python K12','Thầy TA','2026-12-01T12:00:00Z','Google Meet',1500000,5,1,16)");
  run("INSERT INTO classes VALUES('c2','t','hsg','HSG tháng 1 (chỉ là lịch mở)','Thầy TA','2027-01-10T12:00:00Z','Google Meet',2000000,5,1,12)");
  run("INSERT INTO requests VALUES('r1','Phụ huynh An','0901000001','an@x.vn','Lớp 7','Scratch','', 'FORM','CONVERTED','2026-11-20T01:00:00Z','c1','ENROLLED','k1')");
  run("INSERT INTO requests VALUES('r2','Phụ huynh Bình','0901000002',NULL,NULL,'HSG','gọi tối','WEB','NEW','2026-12-20T01:00:00Z',NULL,'INQUIRY','k2')");
  run("INSERT INTO students VALUES('s1','Hoc.Sinh@x.vn','Nguyễn Văn Học',?, 'STUDENT')", codexSecret(studentPassword));
  run("INSERT INTO students VALUES('s2','admin@tuananhtinhoc.info.vn','Trùng admin',?, 'TEACHER')", codexSecret('khac'));
  run("INSERT INTO enrollments VALUES('e1','r1','c1','s1','Nguyễn Văn Học',1,'Tiến bộ tốt',NULL)");
  run("INSERT INTO tasks VALUES('t1','c1','Bài 1: Mèo đuổi chuột','Làm game mèo đuổi chuột')");
  run("INSERT INTO answers VALUES('t1','e1','link scratch của em','Tốt, thêm điểm số nhé',2)");
  run("INSERT INTO lesson_progress VALUES('e1','b1')");
  db.close();
}

describe('chuyển dữ liệu từ academy.sqlite (bản live) sang v2', () => {
  it('đổi mã băm mật khẩu bản live sang định dạng v2; chuỗi lạ trả null', () => {
    expect(convertCodexSecret(codexSecret('abc'))).toMatch(/^scrypt\$16384\$8\$1\$/);
    expect(convertCodexSecret('khong-hop-le')).toBeNull();
  });

  it('học viên đăng nhập v2 bằng mật khẩu cũ, thấy lớp và bài làm; chạy lại không nhân đôi', async () => {
    const sqlite = ctx.file('academy.sqlite');
    makeLiveDb(sqlite, 'MatKhauCu@2026');
    // tạo users.json có admin như trên VPS
    await ctx.token(ADMIN);

    const db = new DatabaseSync(sqlite, { readOnly: true });
    const q = <T>(sql: string) => db.prepare(sql).all() as unknown as T[];
    const codex: CodexData = {
      classes: q('SELECT * FROM classes'), requests: q('SELECT * FROM requests'), students: q('SELECT id,email,name,secret,role FROM students'),
      enrollments: q('SELECT id,requestId,classId,userId,studentName,attended,assessment,(certificate IS NOT NULL) AS hasCertificate FROM enrollments'),
      tasks: q('SELECT * FROM tasks'), answers: q('SELECT * FROM answers'), progress: q('SELECT * FROM lesson_progress'),
    };
    db.close();

    const users = (await readRecords<User>(ctx.file('users.json'))) ?? [];
    const empty = { users, leads: [], bookings: [], classes: [], assignments: [], submissions: [] };
    const { data, extra, report } = migrateCodex(codex, empty);
    expect(report.added).toEqual({ users: 1, leads: 2, classes: 1, assignments: 1, submissions: 1 });
    expect(report.skipped.join(' ')).toContain('admin@tuananhtinhoc.info.vn');
    expect(extra.scheduleOnlyClasses.map((c) => c.title)).toEqual(['HSG tháng 1 (chỉ là lịch mở)']);
    expect(extra.enrollments[0]).toMatchObject({ attended: true, assessment: 'Tiến bộ tốt', completedLessons: ['b1'] });
    expect(data.leads.find((l) => l.id === 'r2')).toMatchObject({ source: 'FORM', status: 'NEW', email: '' });
    expect(data.leads.find((l) => l.id === 'r1')?.status).toBe('CONVERTED');
    expect(JSON.stringify(data.users)).not.toContain('MatKhauCu');

    // chạy lại trên kết quả: không thêm gì
    expect(migrateCodex(codex, data).report.added).toEqual({ users: 0, leads: 0, classes: 0, assignments: 0, submissions: 0 });

    await writeRecords(ctx.file('users.json'), data.users);
    await writeRecords(ctx.file('leads.json'), data.leads);
    await writeRecords(ctx.file('lms/classes.json'), data.classes);
    await writeRecords(ctx.file('lms/assignments.json'), data.assignments);
    await writeRecords(ctx.file('lms/submissions.json'), data.submissions);
    ctx.restart();

    await ctx.login('hoc.sinh@x.vn', 'sai-mat-khau').expect(401);
    const token = await ctx.token({ email: 'hoc.sinh@x.vn', password: 'MatKhauCu@2026' });
    const overview = (await ctx.as(token).get('/api/lms/me/overview').expect(200)).body.overview;
    expect(overview.classes[0].class.name).toBe('Scratch & Python K12');
    expect(overview.classes[0].submissions[0]).toMatchObject({ status: 'graded', feedback: 'Tốt, thêm điểm số nhé', attempt: 2 });
    const admin = await ctx.token(ADMIN);
    const leads = (await ctx.as(admin).get('/api/leads').expect(200)).body;
    expect(JSON.stringify(leads)).toContain('Phụ huynh Bình');
    await fs.rm(sqlite);
  });
});
