/**
 * Chuyển dữ liệu từ data/academy.sqlite (bản live cũ, nhánh vps-live) sang file JSON của v2.
 * Chạy trên VPS, trong thư mục dự án, SAU khi đã sao lưu và DỪNG server:
 *   pm2 stop tuananhtinhoc-academy
 *   npx tsx scripts/migrate-codex-sqlite.ts                  # chạy thử: chỉ in báo cáo, không ghi gì
 *   npx tsx scripts/migrate-codex-sqlite.ts --apply          # ghi thật (tự sao lưu file JSON cũ trước)
 *   pm2 start tuananhtinhoc-academy
 * Tùy chọn: --sqlite <đường dẫn> (mặc định data/academy.sqlite), --data <thư mục> (mặc định DATA_DIR hoặc data).
 * Không sửa academy.sqlite (mở chỉ đọc). Không in mật khẩu hay mã băm.
 */
import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import type { Booking, Lead, User } from '../server/db';
import { readRecords, writeRecords } from '../server/lms/jsonFile';
import { migrateCodex, type CodexData, type V2Data } from '../server/migrate/codexToV2';
import type { Assignment, Certificate, LmsClass, Submission } from '../src/lib/lms/contract';

const args = process.argv.slice(2);
const option = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const apply = args.includes('--apply');
const dataDir = path.resolve(option('--data') ?? process.env.DATA_DIR ?? 'data');
const sqlitePath = path.resolve(option('--sqlite') ?? path.join(dataDir, 'academy.sqlite'));

const FILES = {
  users: path.join(dataDir, 'users.json'),
  leads: path.join(dataDir, 'leads.json'),
  bookings: path.join(dataDir, 'bookings.json'),
  classes: path.join(dataDir, 'lms', 'classes.json'),
  assignments: path.join(dataDir, 'lms', 'assignments.json'),
  submissions: path.join(dataDir, 'lms', 'submissions.json'),
  certificates: path.join(dataDir, 'lms', 'certificates.json'),
} as const;

function readCodex(file: string): CodexData {
  const db = new DatabaseSync(file, { readOnly: true });
  const has = (table: string) => db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(table) !== undefined;
  const all = <T>(table: string, sql: string): T[] => (has(table) ? (db.prepare(sql).all() as unknown as T[]) : []);
  try {
    return {
      classes: all('classes', 'SELECT * FROM classes'),
      requests: all('requests', 'SELECT * FROM requests ORDER BY createdAt'),
      students: all('students', 'SELECT id,email,name,secret,role FROM students'),
      enrollments: all('enrollments', 'SELECT id,requestId,classId,userId,studentName,attended,assessment,(certificate IS NOT NULL) AS hasCertificate FROM enrollments'),
      tasks: all('tasks', 'SELECT * FROM tasks'),
      answers: all('answers', 'SELECT * FROM answers'),
      progress: all('lesson_progress', 'SELECT * FROM lesson_progress'),
    };
  } finally {
    db.close();
  }
}

/** Nội dung PDF theo mã ghi danh; chỉ mở khi ghi thật. */
function readCertificates(file: string, enrollmentIds: readonly string[]): Map<string, Uint8Array> {
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const query = db.prepare('SELECT certificate FROM enrollments WHERE id=?');
    return new Map(enrollmentIds.flatMap((id) => {
      const bytes = (query.get(id) as { certificate?: unknown } | undefined)?.certificate;
      return bytes instanceof Uint8Array ? [[id, bytes] as const] : [];
    }));
  } finally {
    db.close();
  }
}

async function readV2(): Promise<V2Data> {
  return {
    users: (await readRecords<User>(FILES.users)) ?? [],
    leads: (await readRecords<Lead>(FILES.leads)) ?? [],
    bookings: (await readRecords<Booking>(FILES.bookings)) ?? [],
    classes: (await readRecords<LmsClass>(FILES.classes)) ?? [],
    assignments: (await readRecords<Assignment>(FILES.assignments)) ?? [],
    submissions: (await readRecords<Submission>(FILES.submissions)) ?? [],
  };
}

async function main(): Promise<void> {
  await fs.access(sqlitePath).catch(() => {
    throw new Error(`Không thấy ${sqlitePath}. Truyền --sqlite <đường dẫn>.`);
  });
  const codex = readCodex(sqlitePath);
  const current = await readV2();
  const { data, extra, report, certificates } = migrateCodex(codex, current);
  const issued = (await readRecords<Certificate>(FILES.certificates)) ?? [];
  const toCopy = certificates.filter((c) => !issued.some((x) => x.classId === c.classId && x.studentId === c.studentId));

  console.log(`Nguồn: ${sqlitePath}\nĐích: ${dataDir}\n`);
  console.log(`Bản cũ có: ${codex.students.length} tài khoản, ${codex.requests.length} đăng ký, ${codex.classes.length} lớp, ${codex.enrollments.length} ghi danh, ${codex.tasks.length} bài tập, ${codex.answers.length} bài làm.`);
  console.log('Sẽ thêm:', { ...report.added, certificates: toCopy.length });
  console.log(`Lớp chỉ là lịch mở (không có học viên, không chuyển): ${extra.scheduleOnlyClasses.length}`);
  for (const s of report.skipped) console.log(`  · bỏ qua: ${s}`);
  for (const w of report.warnings) console.log(`  ! cảnh báo: ${w}`);
  if (process.env.DATABASE_URL) console.log('  ! DATABASE_URL đang đặt: v2 đọc đăng ký từ PostgreSQL, phần đăng ký ghi vào leads.json sẽ không hiện.');

  if (!apply) {
    console.log('\nChạy thử xong, CHƯA ghi gì. Kiểm tra số liệu rồi chạy lại với --apply.');
    return;
  }

  const backup = path.join(dataDir, `backup-truoc-chuyen-du-lieu-${new Date().toISOString().replace(/[:.]/g, '-')}`);
  await fs.mkdir(backup, { recursive: true });
  for (const file of Object.values(FILES)) {
    await fs.copyFile(file, path.join(backup, path.relative(dataDir, file).replace(/[\\/]/g, '__'))).catch(() => undefined);
  }
  await writeRecords(FILES.users, data.users);
  await writeRecords(FILES.leads, data.leads);
  await writeRecords(FILES.classes, data.classes);
  await writeRecords(FILES.assignments, data.assignments);
  await writeRecords(FILES.submissions, data.submissions);
  if (toCopy.length > 0) {
    const pdfs = readCertificates(sqlitePath, toCopy.map((c) => c.enrollmentId));
    const uploads = path.join(dataDir, 'uploads');
    await fs.mkdir(uploads, { recursive: true });
    for (const c of toCopy) {
      const bytes = pdfs.get(c.enrollmentId);
      if (!bytes) continue;
      const fileId = crypto.randomUUID();
      await fs.writeFile(path.join(uploads, fileId), bytes, { mode: 0o600 });
      const name = `Chứng nhận - ${c.className.replace(/[\\/:*?"<>|]/g, '-').slice(0, 100)}.pdf`;
      issued.push({ id: `cdx-${c.enrollmentId}`, classId: c.classId, studentId: c.studentId, file: { id: fileId, name, size: bytes.byteLength }, issuedAt: new Date().toISOString() });
    }
    await writeRecords(FILES.certificates, issued);
  }
  await fs.mkdir(path.join(dataDir, 'migration'), { recursive: true });
  await fs.writeFile(path.join(dataDir, 'migration', 'codex-extra.json'), JSON.stringify(extra, null, 2), 'utf-8');
  console.log(`\nĐã ghi. Bản sao lưu JSON cũ: ${backup}\nThông tin bản cũ v2 không có chỗ chứa (điểm danh, nhận xét, lịch mở): data/migration/codex-extra.json`);
}

main().then(
  () => process.exit(0),
  (err: unknown) => {
    console.error('Lỗi:', err instanceof Error ? err.message : err);
    process.exit(1);
  },
);
