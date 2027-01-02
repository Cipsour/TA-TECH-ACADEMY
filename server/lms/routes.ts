import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Router, type Request, type RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { z } from 'zod';
import {
  LMS_LIMITS, assignmentSchema, changePasswordSchema, classSchema, createStudentSchema, gradeSchema, parentLookupSchema, sessionSchema, submissionSchema, updateStudentSchema,
  type Assignment, type Certificate, type ClassDetail, type ClassSession, type LmsClass, type LmsStudent, type ParentReport, type StudentOverview, type Submission,
  type SubmissionFile, type SubmissionWithContext,
} from '../../src/lib/lms/contract';
import { patchOf } from '../../src/lib/zodPatch';
import { createUser, findUserById, getAllUsers, setUserLocked, updatePassword, updateUser, type User, type UserRole } from '../db';
import { HttpError, isRealDate, parse, wrap } from './http';
import { isNotFound } from './jsonFile';
import type { SubmissionNotice } from './notify';
import { generateTemporaryPassword, verifyPassword } from './password';
import type { LmsData, LmsStore } from './store';

export interface LmsRouterDeps {
  store: LmsStore;
  requireAuth: (roles?: readonly UserRole[]) => RequestHandler;
  currentUser: (req: Request) => User;
  issueToken: (user: User) => string;
  onSubmission: (notice: SubmissionNotice) => void;
}

const STAFF: readonly UserRole[] = ['ADMIN', 'TEACHER'];
const isStaff = (user: { role: UserRole }) => STAFF.includes(user.role);
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;
const now = () => new Date().toISOString();

const notFound = (what: string) => new HttpError(404, `Không tìm thấy ${what}.`);
function must<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw notFound(what);
  return value;
}

function assertRealDate(date: string | undefined): void {
  if (date !== undefined && !isRealDate(date)) throw new HttpError(400, 'Ngày học không có thật.');
}

const isLate = (submittedAt: string, dueAt: string | null) => dueAt !== null && Date.parse(submittedAt) > Date.parse(dueAt);

/** Tên gốc chỉ để hiển thị và tải về: bỏ đường dẫn, ký tự điều khiển, giới hạn độ dài nhưng giữ đuôi. */
function cleanFileName(raw: string): string {
  const base = (raw.normalize('NFC').split(/[\\/]/).pop() ?? '').replace(/[\p{Cc}\p{Cf}<>:"|?*]/gu, '').trim();
  const ext = path.extname(base);
  return `${Array.from(path.basename(base, ext)).slice(0, 120).join('')}${ext}`;
}

async function isPdf(file: string): Promise<boolean> {
  const handle = await fs.promises.open(file, 'r');
  try {
    const { bytesRead, buffer } = await handle.read(Buffer.alloc(5), 0, 5, 0);
    return bytesRead === 5 && buffer.toString('latin1') === '%PDF-';
  } finally {
    await handle.close();
  }
}

/* ---------------------------- Dữ liệu trả về client ---------------------------- */

type SafeUser = Omit<User, 'passwordHash'>;

function toStudent(user: SafeUser, classes: readonly LmsClass[]): LmsStudent {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    ...(user.phone ? { phone: user.phone } : {}),
    ...(user.lockedAt ? { lockedAt: user.lockedAt } : {}),
    classIds: classes.filter((c) => c.studentIds.includes(user.id)).map((c) => c.id),
    createdAt: user.createdAt,
  };
}

function classDetail(data: LmsData, cls: LmsClass): Omit<ClassDetail, 'students'> {
  const assignments = data.assignments.filter((a) => a.classId === cls.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const ids = new Set(assignments.map((a) => a.id));
  return {
    class: cls,
    sessions: data.sessions.filter((s) => s.classId === cls.id).sort((a, b) => a.number - b.number || a.date.localeCompare(b.date)),
    assignments,
    submissions: data.submissions.filter((s) => ids.has(s.assignmentId)).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    certificates: data.certificates.filter((c) => c.classId === cls.id),
  };
}

/** Bản dành cho học viên: không lộ danh sách bạn cùng lớp, điểm danh và bài của người khác. */
function studentClassDetail(data: LmsData, cls: LmsClass, studentId: string): ClassDetail {
  const detail = classDetail(data, cls);
  return {
    ...detail,
    class: { ...cls, studentIds: [studentId] },
    students: [],
    sessions: detail.sessions.map((s) => {
      const own = s.attendance[studentId];
      return { ...s, attendance: own ? { [studentId]: own } : {} };
    }),
    submissions: detail.submissions.filter((s) => s.studentId === studentId),
    certificates: detail.certificates.filter((c) => c.studentId === studentId),
  };
}

/** Mã ngẫu nhiên ~59 bit nên SHA-256 là đủ, không cần scrypt. */
const hashParentCode = (code: string) => crypto.createHash('sha256').update(code).digest('hex');

function parentReport(data: LmsData, user: SafeUser): ParentReport {
  const classes = data.classes
    .filter((c) => c.studentIds.includes(user.id))
    .sort((a, b) => a.status.localeCompare(b.status) || b.createdAt.localeCompare(a.createdAt))
    .map((c) => {
      const detail = studentClassDetail(data, c, user.id);
      return {
        name: c.name,
        schedule: c.schedule,
        status: c.status,
        sessions: detail.sessions.map((s) => ({ number: s.number, date: s.date, title: s.title, attendance: s.attendance[user.id] ?? null })),
        assignments: detail.assignments.map((a) => {
          const s = detail.submissions.find((x) => x.assignmentId === a.id);
          return {
            title: a.title, dueAt: a.dueAt, maxScore: a.maxScore,
            status: s?.status ?? ('missing' as const), isLate: s?.isLate ?? false, score: s?.score ?? null, feedback: s?.feedback ?? '',
          };
        }),
      };
    });
  return { studentName: user.name, classes };
}

/** Lấy bài tập học viên được phép nộp; dùng cả trước khi nhận file và lại lần nữa khi ghi. */
function submittable(data: LmsData, assignmentId: string, studentId: string) {
  const assignment = must(data.assignments.find((a) => a.id === assignmentId), 'bài tập');
  const cls = data.classes.find((c) => c.id === assignment.classId);
  if (!cls?.studentIds.includes(studentId)) throw notFound('bài tập');
  if (cls.status === 'archived') throw new HttpError(409, 'Lớp đã kết thúc, không nhận bài nộp nữa.');
  const previous = data.submissions.find((s) => s.assignmentId === assignmentId && s.studentId === studentId);
  if (previous?.status === 'graded') throw new HttpError(409, 'Bài đã được chấm, không nộp lại được.');
  return { assignment, cls, previous };
}

/* ----------------------------------- Router ----------------------------------- */

export function createLmsRouter({ store, requireAuth, currentUser, issueToken, onSubmission }: LmsRouterDeps): Router {
  const router = Router();
  const staff = requireAuth(STAFF);
  const student = requireAuth(['STUDENT']);
  const anyone = requireAuth();

  const perUserLimit = (windowMinutes: number, limit: number, failuresOnly = false) =>
    rateLimit({
      windowMs: windowMinutes * 60_000,
      limit,
      skipSuccessfulRequests: failuresOnly,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      keyGenerator: (req) => currentUser(req).id,
      message: { success: false, error: `Thao tác quá nhiều lần, vui lòng thử lại sau ${windowMinutes} phút.` },
    });

  const assertStudents = async (ids: readonly string[]) => {
    if (ids.length === 0) return;
    const known = new Set((await getAllUsers()).filter((u) => u.role === 'STUDENT').map((u) => u.id));
    if (ids.some((id) => !known.has(id))) throw new HttpError(400, 'Danh sách lớp có học viên không tồn tại.');
  };

  /* Học viên */

  router.get('/me/overview', student, wrap(async (req, res) => {
    const user = currentUser(req);
    const data = await store.read();
    const mine = data.classes
      .filter((c) => c.studentIds.includes(user.id))
      .sort((a, b) => a.status.localeCompare(b.status) || b.createdAt.localeCompare(a.createdAt)); // active trước archived
    const overview: StudentOverview = { student: toStudent(user, mine), classes: mine.map((c) => studentClassDetail(data, c, user.id)) };
    res.json({ success: true, overview });
  }));

  router.post('/me/password', anyone, perUserLimit(15, 10, true), wrap(async (req, res) => {
    const input = parse(changePasswordSchema, req.body);
    const user = currentUser(req);
    // 400 chứ không 401: phiên vẫn hợp lệ, chỉ nhập sai mật khẩu
    if (!(await verifyPassword(input.currentPassword, user.passwordHash))) throw new HttpError(400, 'Mật khẩu hiện tại chưa đúng.');
    if (input.newPassword === input.currentPassword) throw new HttpError(400, 'Mật khẩu mới phải khác mật khẩu hiện tại.');
    const updated = await updatePassword(user.id, input.newPassword);
    res.json({ success: true, token: issueToken(updated) });
  }));

  router.get('/students', staff, wrap(async (_req, res) => {
    const [users, { classes, parentAccess }] = await Promise.all([getAllUsers(), store.read()]);
    const codeAt = new Map(parentAccess.map((p) => [p.id, p.createdAt]));
    const students = users
      .filter((u) => u.role === 'STUDENT')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((u) => ({ ...toStudent(u, classes), ...(codeAt.has(u.id) ? { parentCodeAt: codeAt.get(u.id) } : {}) }));
    res.json({ success: true, students });
  }));

  router.post('/students', staff, wrap(async (req, res) => {
    const { classIds, ...input } = parse(createStudentSchema, req.body);
    const created = await store.mutate(async (data) => {
      const targets = [...new Set(classIds)].map((id) => must(data.classes.find((c) => c.id === id), 'lớp học'));
      if (targets.some((c) => c.studentIds.length >= 100)) throw new HttpError(409, 'Lớp đã đủ 100 học viên.');
      const { user, temporaryPassword } = await createUser({ ...input, role: 'STUDENT' });
      for (const cls of targets) cls.studentIds.push(user.id);
      return { student: toStudent(user, data.classes), temporaryPassword };
    });
    res.status(201).json({ success: true, ...created });
  }));

  router.patch('/students/:id', staff, wrap(async (req, res) => {
    const { locked, ...fields } = parse(updateStudentSchema, req.body);
    const user = await findUserById(req.params.id);
    if (user?.role !== 'STUDENT') throw notFound('học viên');
    if (Object.keys(fields).length > 0) await updateUser(user.id, fields);
    if (locked !== undefined) await setUserLocked(user.id, locked);
    const [updated, { classes }] = await Promise.all([findUserById(user.id), store.read()]);
    res.json({ success: true, student: toStudent(must(updated ?? undefined, 'học viên'), classes) });
  }));

  router.post('/students/:id/reset-password', staff, wrap(async (req, res) => {
    const user = await findUserById(req.params.id);
    if (user?.role !== 'STUDENT') throw notFound('học viên');
    const temporaryPassword = generateTemporaryPassword();
    await updatePassword(user.id, temporaryPassword);
    res.json({ success: true, temporaryPassword });
  }));

  /* Phụ huynh */

  router.post('/students/:id/parent-code', staff, wrap(async (req, res) => {
    const user = await findUserById(req.params.id);
    if (user?.role !== 'STUDENT') throw notFound('học viên');
    const code = generateTemporaryPassword();
    const codeHash = hashParentCode(parse(parentLookupSchema, { code }).code);
    await store.mutate((data) => {
      data.parentAccess = [...data.parentAccess.filter((p) => p.id !== user.id), { id: user.id, codeHash, createdAt: now() }];
    });
    res.status(201).json({ success: true, code });
  }));

  router.delete('/students/:id/parent-code', staff, wrap(async (req, res) => {
    await store.mutate((data) => {
      data.parentAccess = data.parentAccess.filter((p) => p.id !== req.params.id);
    });
    res.json({ success: true });
  }));

  // Không đăng nhập: giới hạn số lần nhập sai theo IP nằm ở server/app.ts
  router.post('/parent/lookup', wrap(async (req, res) => {
    const { code } = parse(parentLookupSchema, req.body);
    const data = await store.read();
    const codeHash = hashParentCode(code);
    const access = data.parentAccess.find((p) => p.codeHash === codeHash);
    const user = access ? await findUserById(access.id) : null;
    if (user?.role !== 'STUDENT') throw new HttpError(404, 'Mã chưa đúng hoặc đã được thay. Kiểm tra lại tin nhắn của thầy.');
    res.json({ success: true, report: parentReport(data, user) });
  }));

  /* Lớp học */

  router.get('/classes', staff, wrap(async (_req, res) => {
    const { classes } = await store.read();
    res.json({ success: true, classes: classes.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
  }));

  router.post('/classes', staff, wrap(async (req, res) => {
    const input = parse(classSchema, req.body);
    const studentIds = [...new Set(input.studentIds)];
    await assertStudents(studentIds);
    const cls: LmsClass = { ...input, id: newId('class'), studentIds, createdAt: now() };
    await store.mutate((data) => void data.classes.push(cls));
    res.status(201).json({ success: true, class: cls });
  }));

  router.patch('/classes/:id', staff, wrap(async (req, res) => {
    const input = parse(patchOf(classSchema), req.body);
    if (input.studentIds) {
      input.studentIds = [...new Set(input.studentIds)];
      await assertStudents(input.studentIds);
    }
    const cls = await store.mutate((data) => Object.assign(must(data.classes.find((c) => c.id === req.params.id), 'lớp học'), input));
    res.json({ success: true, class: cls });
  }));

  router.get('/classes/:id', anyone, wrap(async (req, res) => {
    const user = currentUser(req);
    const data = await store.read();
    const cls = data.classes.find((c) => c.id === req.params.id);
    // Không phải lớp của mình thì trả 404 như lớp không tồn tại
    if (!cls || (!isStaff(user) && !cls.studentIds.includes(user.id))) throw notFound('lớp học');
    if (!isStaff(user)) return res.json({ success: true, detail: studentClassDetail(data, cls, user.id) });
    const students = (await getAllUsers()).filter((u) => cls.studentIds.includes(u.id)).map((u) => toStudent(u, data.classes));
    const detail: ClassDetail = { ...classDetail(data, cls), students };
    res.json({ success: true, detail });
  }));

  /* Buổi học */

  const assertAttendance = (attendance: ClassSession['attendance'] | undefined, allowed: readonly string[]) => {
    if (Object.keys(attendance ?? {}).some((id) => !allowed.includes(id))) throw new HttpError(400, 'Điểm danh có học viên không thuộc lớp.');
  };

  router.post('/classes/:id/sessions', staff, wrap(async (req, res) => {
    const input = parse(sessionSchema, req.body);
    assertRealDate(input.date);
    const session = await store.mutate((data) => {
      const cls = must(data.classes.find((c) => c.id === req.params.id), 'lớp học');
      assertAttendance(input.attendance, cls.studentIds);
      const created: ClassSession = { ...input, id: newId('session'), classId: cls.id };
      data.sessions.push(created);
      return created;
    });
    res.status(201).json({ success: true, session });
  }));

  router.patch('/sessions/:id', staff, wrap(async (req, res) => {
    const input = parse(patchOf(sessionSchema), req.body);
    assertRealDate(input.date);
    const session = await store.mutate((data) => {
      const current = must(data.sessions.find((s) => s.id === req.params.id), 'buổi học');
      const cls = data.classes.find((c) => c.id === current.classId);
      // Giữ được điểm danh cũ của học viên đã rời lớp
      assertAttendance(input.attendance, [...(cls?.studentIds ?? []), ...Object.keys(current.attendance)]);
      return Object.assign(current, input);
    });
    res.json({ success: true, session });
  }));

  router.delete('/sessions/:id', staff, wrap(async (req, res) => {
    await store.mutate((data) => {
      const session = must(data.sessions.find((s) => s.id === req.params.id), 'buổi học');
      data.sessions = data.sessions.filter((s) => s !== session);
    });
    res.json({ success: true });
  }));

  /* Bài tập */

  router.post('/classes/:id/assignments', staff, wrap(async (req, res) => {
    const input = parse(assignmentSchema, req.body);
    const assignment = await store.mutate((data) => {
      const cls = must(data.classes.find((c) => c.id === req.params.id), 'lớp học');
      const created: Assignment = { ...input, id: newId('assignment'), classId: cls.id, createdAt: now() };
      data.assignments.push(created);
      return created;
    });
    res.status(201).json({ success: true, assignment });
  }));

  router.patch('/assignments/:id', staff, wrap(async (req, res) => {
    const input = parse(patchOf(assignmentSchema), req.body);
    const assignment = await store.mutate((data) => {
      const current = must(data.assignments.find((a) => a.id === req.params.id), 'bài tập');
      const submissions = data.submissions.filter((s) => s.assignmentId === current.id);
      const { maxScore } = input;
      if (maxScore !== undefined && submissions.some((s) => s.score !== null && s.score > maxScore)) {
        throw new HttpError(409, 'Đã có bài được chấm cao hơn điểm tối đa mới.');
      }
      Object.assign(current, input);
      // Đổi hạn nộp thì tính lại nộp trễ
      for (const s of submissions) s.isLate = isLate(s.deadlineBasis ?? s.submittedAt, current.dueAt);
      return current;
    });
    res.json({ success: true, assignment });
  }));

  router.delete('/assignments/:id', staff, wrap(async (req, res) => {
    await store.mutate((data) => {
      const assignment = must(data.assignments.find((a) => a.id === req.params.id), 'bài tập');
      if (data.submissions.some((s) => s.assignmentId === assignment.id)) throw new HttpError(409, 'Bài tập đã có học viên nộp, không xóa được.');
      data.assignments = data.assignments.filter((a) => a !== assignment);
    });
    res.json({ success: true });
  }));

  /* Nộp bài và chấm bài */

  const allowedExtensions: readonly string[] = LMS_LIMITS.extensions;
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => fs.mkdir(store.uploadsDir, { recursive: true }, (err) => cb(err, store.uploadsDir)),
    filename: (_req, _file, cb) => cb(null, crypto.randomUUID()),
  });
  const upload = multer({
    storage,
    // Mặc định multer đọc tên file theo latin1, làm hỏng dấu tiếng Việt
    defParamCharset: 'utf8',
    limits: {
      files: LMS_LIMITS.maxFiles,
      fileSize: LMS_LIMITS.maxFileBytes,
      fields: 10,
      fieldSize: LMS_LIMITS.maxTextLength * 4, // UTF-8 tối đa 4 byte mỗi ký tự
      fieldNestingDepth: 1,
      fieldArrayIndexLimit: 10,
    },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(cleanFileName(file.originalname)).toLowerCase();
      if (allowedExtensions.includes(ext)) cb(null, true);
      else cb(new HttpError(400, `Không nhận file loại ${ext || 'không có đuôi'}. Các loại được nhận: ${allowedExtensions.join(', ')}.`));
    },
  }).fields([{ name: 'files', maxCount: LMS_LIMITS.maxFiles }, { name: 'files[]', maxCount: LMS_LIMITS.maxFiles }]);

  // Từ chối sớm, trước khi ghi file nào xuống đĩa
  const precheckSubmission = wrap(async (req, _res, next) => {
    submittable(await store.read(), req.params.id, currentUser(req).id);
    next();
  });

  router.post('/assignments/:id/submission', student, perUserLimit(15, 30), precheckSubmission, upload, wrap(async (req, res) => {
    const user = currentUser(req);
    const uploaded = Object.values((req.files ?? {}) as Record<string, Express.Multer.File[]>).flat();
    let result: { submission: Submission; replaced: string[]; notice: SubmissionNotice };
    try {
      const input = parse(submissionSchema, req.body);
      if (!input.text.trim() && !input.code.trim() && !input.link && uploaded.length === 0) {
        throw new HttpError(400, 'Bài nộp đang trống: hãy viết nội dung, dán code, gửi link hoặc đính kèm file.');
      }
      const files: SubmissionFile[] = uploaded.map((f) => ({ id: f.filename, name: cleanFileName(f.originalname), size: f.size }));
      result = await store.mutate((data) => {
        const { assignment, cls, previous } = submittable(data, req.params.id, user.id);
        const submittedAt = now();
        // Thầy yêu cầu làm lại thì không tính trễ vì lần nộp lại
        const redoing = previous && (previous.status === 'returned' || (previous.deadlineBasis ?? previous.submittedAt) !== previous.submittedAt);
        const deadlineBasis = redoing ? (previous.deadlineBasis ?? previous.submittedAt) : submittedAt;
        const submission: Submission = {
          ...input,
          id: previous?.id ?? newId('submission'),
          assignmentId: assignment.id,
          studentId: user.id,
          files,
          attempt: (previous?.attempt ?? 0) + 1,
          submittedAt,
          isLate: isLate(deadlineBasis, assignment.dueAt),
          deadlineBasis,
          status: 'submitted',
          score: null,
          feedback: previous?.feedback ?? '', // giữ nhận xét lần trước để đối chiếu khi chấm lại
          gradedAt: null,
        };
        if (previous) data.submissions[data.submissions.indexOf(previous)] = submission;
        else data.submissions.push(submission);
        return {
          submission,
          replaced: previous?.files.map((f) => f.id) ?? [],
          notice: { studentName: user.name, className: cls.name, assignmentTitle: assignment.title, attempt: submission.attempt, isLate: submission.isLate },
        };
      });
    } catch (err) {
      await store.removeUploads(uploaded.map((f) => f.filename));
      throw err;
    }
    await store.removeUploads(result.replaced);
    res.status(201).json({ success: true, submission: result.submission });
    onSubmission(result.notice);
  }));

  router.get('/submissions', staff, wrap(async (req, res) => {
    const { status } = parse(z.object({ status: z.enum(['submitted', 'graded', 'returned']).optional() }), req.query);
    const [data, users] = await Promise.all([store.read(), getAllUsers()]);
    const names = new Map(users.map((u) => [u.id, u.name]));
    const assignments = new Map(data.assignments.map((a) => [a.id, a]));
    const classes = new Map(data.classes.map((c) => [c.id, c]));
    const submissions = data.submissions
      .filter((s) => !status || s.status === status)
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
      .flatMap((s): SubmissionWithContext[] => {
        const assignment = assignments.get(s.assignmentId);
        if (!assignment) return [];
        return [{
          ...s,
          studentName: names.get(s.studentId) ?? 'Học viên đã xóa',
          assignmentTitle: assignment.title,
          classId: assignment.classId,
          className: classes.get(assignment.classId)?.name ?? '',
          maxScore: assignment.maxScore,
        }];
      });
    res.json({ success: true, submissions });
  }));

  router.patch('/submissions/:id/grade', staff, wrap(async (req, res) => {
    const { attempt, ...input } = parse(gradeSchema, req.body);
    if (input.status === 'graded' && input.score === null) throw new HttpError(400, 'Nhập điểm trước khi chấm xong.');
    const submission = await store.mutate((data) => {
      const current = must(data.submissions.find((s) => s.id === req.params.id), 'bài nộp');
      if (attempt !== undefined && attempt !== current.attempt) throw new HttpError(409, 'Học viên vừa nộp bản mới. Tải lại trang để xem bản mới rồi chấm.');
      const assignment = must(data.assignments.find((a) => a.id === current.assignmentId), 'bài tập');
      if (input.score !== null && input.score > assignment.maxScore) throw new HttpError(400, `Điểm tối đa của bài này là ${assignment.maxScore}.`);
      return Object.assign(current, input, { gradedAt: now() });
    });
    res.json({ success: true, submission });
  }));

  /* Chứng nhận hoàn thành (PDF) */

  const receivePdf = multer({
    storage,
    defParamCharset: 'utf8',
    limits: { files: 1, fileSize: LMS_LIMITS.maxCertificateBytes, fields: 0 },
  }).single('file');
  const uploadCertificate: RequestHandler = (req, res, next) =>
    receivePdf(req, res, (err: unknown) => {
      const tooBig = err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE';
      next(tooBig ? new HttpError(413, `File chứng nhận tối đa ${LMS_LIMITS.maxCertificateBytes / 1024 / 1024} MB.`) : err);
    });

  const enrolled = (data: LmsData, classId: string, studentId: string): LmsClass => {
    const cls = must(data.classes.find((c) => c.id === classId), 'lớp học');
    if (!cls.studentIds.includes(studentId)) throw new HttpError(404, 'Học viên không thuộc lớp này.');
    return cls;
  };
  const certificateOf = (data: LmsData, classId: string, studentId: string) =>
    data.certificates.find((c) => c.classId === classId && c.studentId === studentId);
  // Từ chối sớm, trước khi ghi file xuống đĩa
  const precheckCertificate = wrap(async (req, _res, next) => {
    enrolled(await store.read(), req.params.id, req.params.studentId);
    next();
  });

  router.put('/classes/:id/certificates/:studentId', staff, precheckCertificate, uploadCertificate, wrap(async (req, res) => {
    const { id: classId, studentId } = req.params;
    const file = req.file;
    if (!file) throw new HttpError(400, 'Chọn file PDF chứng nhận.');
    let result: { certificate: Certificate; replaced: string | undefined };
    try {
      // Xem nội dung thật, không tin đuôi file
      if (!(await isPdf(file.path))) throw new HttpError(400, 'File này không phải PDF. Xuất chứng nhận ra PDF rồi chọn lại.');
      result = await store.mutate((data) => {
        const cls = enrolled(data, classId, studentId);
        const previous = certificateOf(data, classId, studentId);
        const certificate: Certificate = {
          id: previous?.id ?? newId('certificate'),
          classId,
          studentId,
          file: { id: file.filename, name: cleanFileName(`Chứng nhận - ${cls.name.replace(/[\\/]/g, '-')}.pdf`), size: file.size },
          issuedAt: now(),
        };
        data.certificates = [...data.certificates.filter((c) => c !== previous), certificate];
        return { certificate, replaced: previous?.file.id };
      });
    } catch (err) {
      await store.removeUploads([file.filename]);
      throw err;
    }
    if (result.replaced) await store.removeUploads([result.replaced]);
    res.json({ success: true, certificate: result.certificate });
  }));

  router.delete('/classes/:id/certificates/:studentId', staff, wrap(async (req, res) => {
    const removed = await store.mutate((data) => {
      const certificate = must(certificateOf(data, req.params.id, req.params.studentId), 'chứng nhận');
      data.certificates = data.certificates.filter((c) => c !== certificate);
      return certificate.file.id;
    });
    await store.removeUploads([removed]);
    res.json({ success: true });
  }));

  router.get('/files/:fileId', anyone, wrap(async (req, res, next) => {
    const user = currentUser(req);
    const { submissions, certificates } = await store.read();
    const owned = [...submissions, ...certificates.map((c) => ({ studentId: c.studentId, files: [c.file] }))];
    const owner = owned.find((s) => s.files.some((f) => f.id === req.params.fileId));
    const file = owner?.files.find((f) => f.id === req.params.fileId);
    if (!owner || !file || (!isStaff(user) && owner.studentId !== user.id)) throw notFound('file');
    res.attachment(file.name); // tự mã hóa tên tiếng Việt (filename*)
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    res.sendFile(path.basename(store.uploadPath(file.id)), { root: store.uploadsDir, cacheControl: false }, (err?: Error) => {
      if (!err || res.headersSent) return; // khách ngắt tải giữa chừng
      res.removeHeader('Content-Disposition');
      next(isNotFound(err) ? notFound('file') : err);
    });
  }));

  return router;
}
