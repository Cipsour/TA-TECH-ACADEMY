import ExcelJS from 'exceljs';
import archiver from 'archiver';
import type { Writable } from 'node:stream';
import { dayOffset, generateJoinCode, shiftByDays, toTenScale, weightedAverage, type GradingScale } from '@ta-lms/shared';
import { Prisma } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import type { Storage } from '../../lib/storage';
import { assertStaffRole, classRole } from '../classes/classes.service';
import { badRequest, forbidden, notFound } from '../../lib/errors';
import { writeAudit } from '../../lib/audit';
import { targetAccess } from '../../lib/targets';
import type { AuthUser } from '../../types/express';

const num = (d: Prisma.Decimal | null): number | null => (d === null ? null : Number(d));

export interface GradebookCell {
  targetId: string;
  score: number | null;
  /** Điểm còn nháp: GV thấy, HS chưa thấy, chưa tính vào trung bình. */
  draft: boolean;
  submitted: boolean;
  late: boolean;
}
export interface GradebookRow {
  student: { id: string; fullName: string; username: string | null; studentNo: number | null };
  cells: GradebookCell[];
  average: number | null;
}

interface TargetMeta { id: string; title: string; scale: GradingScale; categoryId: string | null; closeAt: Date; dueAt: Date; missingAsZero: boolean }

/** Điểm quy thang 10 của 1 ô; null = chưa tính. Bài quá hạn không nộp và bật "tính 0" → 0. */
export function cellTen(cell: GradebookCell, t: Pick<TargetMeta, 'scale' | 'closeAt' | 'missingAsZero'>, now: Date): number | null {
  if (cell.score !== null && !cell.draft) return toTenScale(cell.score, t.scale);
  if (!cell.submitted && t.missingAsZero && now.getTime() > t.closeAt.getTime()) return 0;
  return null;
}

export async function gradebook(db: Db, user: AuthUser, classId: string, now = new Date()) {
  assertStaffRole(await classRole(db, user, classId));
  const cls = await db.class.findUniqueOrThrow({ where: { id: classId }, include: { categories: { orderBy: { order: 'asc' } } } });
  const targets = await db.assignmentTarget.findMany({ where: { classId, status: { not: 'DRAFT' } }, include: { assignment: true }, orderBy: { dueAt: 'asc' } });
  const enrolls = await db.enrollment.findMany({ where: { classId, role: 'STUDENT', status: 'ACTIVE' }, include: { user: { select: { id: true, fullName: true, username: true } } } });
  enrolls.sort((a, b) => (a.studentNo ?? 1e9) - (b.studentNo ?? 1e9) || a.user.fullName.localeCompare(b.user.fullName, 'vi'));
  const ids = enrolls.map((e) => e.userId);
  const tids = targets.map((t) => t.id);
  const [grades, subs] = await Promise.all([
    db.grade.findMany({ where: { targetId: { in: tids }, studentId: { in: ids } } }),
    db.submission.findMany({ where: { targetId: { in: tids }, studentId: { in: ids }, state: 'SUBMITTED' }, orderBy: { version: 'desc' }, select: { targetId: true, studentId: true, isLate: true } })
  ]);
  const gradeBy = new Map(grades.map((g) => [`${g.targetId}:${g.studentId}`, g]));
  const subBy = new Map<string, { isLate: boolean }>();
  for (const s of subs) { const k = `${s.targetId}:${s.studentId}`; if (!subBy.has(k)) subBy.set(k, s); }

  const metas: TargetMeta[] = targets.map((t) => ({ id: t.id, title: t.assignment.title, scale: t.assignment.gradingScale, categoryId: t.categoryId, closeAt: t.closeAt, dueAt: t.dueAt, missingAsZero: t.assignment.missingAsZero }));
  const rows: GradebookRow[] = enrolls.map((e) => {
    const cells = metas.map<GradebookCell>((m) => {
      const g = gradeBy.get(`${m.id}:${e.userId}`);
      const s = subBy.get(`${m.id}:${e.userId}`);
      const visible = g && g.status !== 'REVISION_REQUESTED';
      return { targetId: m.id, score: visible ? num(g.finalScore) : null, draft: g?.status === 'DRAFT', submitted: Boolean(s), late: s?.isLate ?? false };
    });
    const average = weightedAverage(cls.categories.map((c) => ({
      categoryId: c.id, weight: c.weight,
      scores: metas.map((m, i) => (m.categoryId === c.id ? cellTen(cells[i]!, m, now) : undefined)).filter((v): v is number | null => v !== undefined)
    })));
    return { student: { id: e.user.id, fullName: e.user.fullName, username: e.user.username, studentNo: e.studentNo }, cells, average };
  });
  return {
    class: { id: cls.id, name: cls.name, gradesLockedAt: cls.gradesLockedAt },
    categories: cls.categories.map((c) => ({ id: c.id, name: c.name, weight: c.weight })),
    columns: metas.map((m) => ({ id: m.id, title: m.title, scale: m.scale, categoryId: m.categoryId, dueAt: m.dueAt })),
    rows
  };
}

export async function gradebookXlsx(db: Db, user: AuthUser, classId: string, now = new Date()): Promise<Buffer> {
  const gb = await gradebook(db, user, classId, now);
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Bảng điểm');
  ws.addRow(['STT', 'Họ tên', 'Tên đăng nhập', ...gb.columns.map((c) => c.title), 'Điểm trung bình']);
  ws.getRow(1).font = { bold: true };
  gb.rows.forEach((r, i) => ws.addRow([r.student.studentNo ?? i + 1, r.student.fullName, r.student.username ?? '', ...r.cells.map((c) => (c.score === null ? '' : c.score)), r.average ?? '']));
  ws.views = [{ state: 'frozen', xSplit: 2, ySplit: 1 }];
  ws.getColumn(2).width = 28;
  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf as ArrayBuffer);
}

const safeFileName = (name: string) => [...name].map((ch) => (ch.charCodeAt(0) < 32 || '\\/:*?"<>|'.includes(ch) ? '_' : ch)).join('');
const safeFolder = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').replace(/[^a-zA-Z0-9]+/g, '').slice(0, 40) || 'HS';

/** ZIP bài nộp mới nhất của mọi HS: <STT>_<HoTen>/<file>. Chỉ staff của bài. Ghi thẳng ra stream (không giữ cả ZIP trong RAM). */
export async function assertStaffOfTarget(db: Db, user: AuthUser, targetId: string) {
  const { target, role } = await targetAccess(db, user, targetId);
  if (role !== 'STAFF') throw notFound('Bài tập');
  return target;
}

export async function submissionsZip(db: Db, storage: Storage, user: AuthUser, targetId: string, out: Writable): Promise<string> {
  const target = await assertStaffOfTarget(db, user, targetId);
  const subs = await db.submission.findMany({ where: { targetId, state: 'SUBMITTED' }, orderBy: { version: 'desc' }, include: { files: { where: { scan: 'OK' } }, student: { select: { id: true, fullName: true } } } });
  const latest = new Map<string, (typeof subs)[number]>();
  for (const s of subs) if (!latest.has(s.studentId)) latest.set(s.studentId, s);
  const nos = target.classId ? await db.enrollment.findMany({ where: { classId: target.classId }, select: { userId: true, studentNo: true } }) : [];
  const noBy = new Map(nos.map((n) => [n.userId, n.studentNo]));
  const list = [...latest.values()].sort((a, b) => a.student.fullName.localeCompare(b.student.fullName, 'vi'));

  const zip = archiver('zip', { zlib: { level: 6 } });
  zip.pipe(out);
  const used = new Set<string>();
  let i = 0;
  for (const s of list) {
    i += 1;
    const no = String(noBy.get(s.studentId) ?? i).padStart(2, '0');
    const dir = `${no}_${safeFolder(s.student.fullName)}`;
    for (const f of s.files) {
      const base = safeFileName(f.originalName);
      let name = `${dir}/${base}`;
      for (let n = 2; used.has(name); n += 1) name = `${dir}/${n}_${base}`;
      used.add(name);
      zip.append(await storage.getStream(f.storageKey), { name });
    }
    if (s.textContent) zip.append(s.textContent, { name: `${dir}/bai-viet.txt` });
    if (s.links.length) zip.append(s.links.join('\n'), { name: `${dir}/lien-ket.txt` });
  }
  if (list.length === 0) zip.append('Chưa có bài nộp.', { name: 'README.txt' });
  await zip.finalize();
  return `${safeFolder(target.assignment.title)}.zip`;
}

export async function setGradesLock(db: Db, user: AuthUser, classId: string, locked: boolean) {
  const role = await classRole(db, user, classId);
  if (role !== 'ADMIN') throw forbidden('Chỉ quản trị viên được chốt/mở điểm.');
  await db.class.update({ where: { id: classId }, data: { gradesLockedAt: locked ? new Date() : null } });
  await writeAudit(db, { actorId: user.id, action: locked ? 'class.lock_grades' : 'class.unlock_grades', entity: 'Class', entityId: classId });
}

/** Sao chép lớp sang học kỳ mới: bài giao dịch theo ngày khai giảng mới, ở trạng thái Nháp; không chép HS/bài nộp. */
export async function duplicateClass(db: Db, user: AuthUser, classId: string, input: { name: string; startDate: string }) {
  const src = await db.class.findUnique({ where: { id: classId }, include: { categories: true, targets: true } });
  if (!src) throw notFound('Lớp');
  const base = src.startDate ?? (src.targets.length ? new Date(Math.min(...src.targets.map((t) => t.openAt.getTime()))) : null);
  const newStart = new Date(`${input.startDate}T00:00:00Z`);
  const days = base ? dayOffset(base, newStart) : 0;
  if (Number.isNaN(newStart.getTime())) throw badRequest('Ngày khai giảng không hợp lệ.');
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const copy = await db.$transaction(async (tx) => {
        const c = await tx.class.create({
          data: { name: input.name, type: src.type, courseId: src.courseId, schoolYear: src.schoolYear, startDate: newStart, joinApproval: src.joinApproval, joinCode: generateJoinCode() }
        });
        const catMap = new Map<string, string>();
        for (const cat of src.categories) {
          const n = await tx.gradeCategory.create({ data: { classId: c.id, name: cat.name, weight: cat.weight, order: cat.order } });
          catMap.set(cat.id, n.id);
        }
        for (const t of src.targets) {
          await tx.assignmentTarget.create({
            data: {
              assignmentId: t.assignmentId, scope: 'CLASS', classId: c.id, categoryId: t.categoryId ? catMap.get(t.categoryId) ?? null : null,
              openAt: shiftByDays(t.openAt, days), dueAt: shiftByDays(t.dueAt, days), closeAt: shiftByDays(t.closeAt, days), status: 'DRAFT'
            }
          });
        }
        return c;
      });
      await writeAudit(db, { actorId: user.id, action: 'class.duplicate', entity: 'Class', entityId: copy.id, after: { from: classId, shiftDays: days } });
      return { id: copy.id, shiftDays: days };
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') continue;
      throw err;
    }
  }
  throw badRequest('Không tạo được mã lớp, thử lại nhé.');
}

/** Điểm của chính HS: chỉ bài đã trả; tỉ lệ nộp đúng hạn (Q-43). */
export async function myGradebook(db: Db, user: AuthUser, now = new Date()) {
  const enrolls = await db.enrollment.findMany({ where: { userId: user.id, role: 'STUDENT', status: 'ACTIVE', class: { archivedAt: null } }, include: { class: { include: { categories: true } } } });
  const out = [];
  for (const e of enrolls) {
    const targets = await db.assignmentTarget.findMany({ where: { classId: e.classId, status: { not: 'DRAFT' }, openAt: { lte: now } }, include: { assignment: true }, orderBy: { dueAt: 'asc' } });
    const tids = targets.map((t) => t.id);
    const [grades, subs] = await Promise.all([
      db.grade.findMany({ where: { studentId: user.id, targetId: { in: tids }, status: 'RELEASED' } }),
      db.submission.findMany({ where: { studentId: user.id, targetId: { in: tids }, state: 'SUBMITTED' }, orderBy: { version: 'desc' } })
    ]);
    const gBy = new Map(grades.map((g) => [g.targetId, g]));
    const sBy = new Map<string, (typeof subs)[number]>();
    for (const s of subs) if (!sBy.has(s.targetId)) sBy.set(s.targetId, s);
    const items = targets.map((t) => ({ targetId: t.id, title: t.assignment.title, scale: t.assignment.gradingScale, categoryId: t.categoryId, score: num(gBy.get(t.id)?.finalScore ?? null), late: sBy.get(t.id)?.isLate ?? false, submitted: sBy.has(t.id) }));
    const average = weightedAverage(e.class.categories.map((c) => ({
      categoryId: c.id, weight: c.weight,
      scores: targets.filter((t) => t.categoryId === c.id).map((t) => {
        const it = items.find((i) => i.targetId === t.id)!;
        if (it.score !== null) return toTenScale(it.score, t.assignment.gradingScale);
        return !it.submitted && t.assignment.missingAsZero && now.getTime() > t.closeAt.getTime() ? 0 : null;
      })
    })));
    const submitted = items.filter((i) => i.submitted);
    out.push({ classId: e.classId, className: e.class.name, average, onTimeRate: submitted.length ? Math.round((submitted.filter((i) => !i.late).length / submitted.length) * 100) : null, items });
  }
  return out;
}
