import { GoogleGenAI } from '@google/genai';
import express, { type Express } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { leadSchema } from '../src/lib/leadSchema';
import {
  authenticate, createBooking, createLead, dataDir, generateLeadsCsv, getAllBookings, getAllLeads, updateBooking, updateLead, updatePassword, findUserByEmail, type User,
} from './db';
import { LOCKED_MESSAGE, assertAuthConfig, currentUser, issueResetToken, issueToken, requireAuth, userFromResetToken } from './lms/auth';
import { forgotPasswordSchema, resetPasswordSchema } from '../src/lib/lms/contract';
import { HttpError, apiErrorHandler, isRealDate, parse, wrap } from './lms/http';
import { notifyBooking, notifyLead, notifySubmission, studentMailer, type ResetMailer, type SubmissionNotice } from './lms/notify';
import { createLmsRouter } from './lms/routes';
import { createLmsStore } from './lms/store';
import { createOpeningsRouters } from './openings';
import { appendTrialEvent, readTrialEvents } from './trialEvents';
import { maskContacts } from './maskContacts';
import { TRIAL_RANGES, summarizeTrialEvents, trialEventSchema, type TrialRange } from '../src/lib/trialStats';

const loginSchema = z.object({
  email: z.string({ required_error: 'Nhập email.' }).trim().min(1, 'Nhập email.').max(200, 'Email quá dài.'),
  password: z.string({ required_error: 'Nhập mật khẩu.' }).min(1, 'Nhập mật khẩu.').max(200, 'Mật khẩu quá dài.'),
});

/** Form trên web gửi leadSchema + notes/source; các trường khác giữ tùy chọn cho bản client cũ. */
const contactSchema = leadSchema.extend({
  grade: z.string().trim().max(60, 'Khối lớp quá dài.').default(''),
  email: z.union([z.literal(''), z.string().trim().max(120).email('Email chưa đúng.')]).default(''),
  notes: z.string().trim().max(1000, 'Ghi chú tối đa 1000 ký tự.').default(''),
});
const leadBodySchema = contactSchema.extend({ source: z.enum(['FORM', 'ZALO', 'LANDING']).default('FORM') });
const bookingBodySchema = contactSchema.extend({
  bookingDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày hẹn chưa đúng (YYYY-MM-DD).')
    .refine(isRealDate, 'Ngày hẹn không có thật.'),
  timeSlot: z.string().trim().min(1, 'Chọn khung giờ.').max(40, 'Khung giờ quá dài.'),
  format: z.enum(['ONLINE', 'OFFLINE']).default('ONLINE'),
});
const adminNotes = z.string().max(5000, 'Ghi chú tối đa 5000 ký tự.').optional();
const leadPatchSchema = z.object({ status: z.enum(['NEW', 'CONTACTED', 'CONVERTED']).optional(), notes: adminNotes });
const bookingPatchSchema = z.object({ status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']).optional(), notes: adminNotes });
const chatSchema = z.object({
  prompt: z.string().trim().min(1, 'Nhập câu hỏi.').max(2000, 'Câu hỏi tối đa 2000 ký tự.'),
  studentAge: z.coerce.string().max(100).optional(),
  goal: z.string().max(300).optional(),
});

const CHAT_FALLBACK =
  'Gợi ý: IC3 Spark cho tiểu học, Lập trình THCS (Scratch → Python) cho lớp 6–9, HSG Tin cho bạn đã biết lập trình, Applied AI cho THPT và người đi làm. Làm test 3 phút hoặc nhắn Zalo để thầy tư vấn.';

function publicUser({ id, email, name, role, avatarUrl, phone }: User) {
  return { id, email, name, role, avatarUrl, phone };
}

function ipLimiter(minutes: number, limit: number, error: string, failuresOnly = false) {
  return rateLimit({
    windowMs: minutes * 60_000,
    limit,
    skipSuccessfulRequests: failuresOnly,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, error },
  });
}

/** Mỗi tài khoản nhận tối đa bấy nhiêu email đặt lại mật khẩu mỗi giờ, để không ai dùng web làm phiền học viên. */
const MAX_RESET_MAILS_PER_HOUR = 3;

/** Toàn bộ API. Phần static/vite/SPA do server.ts gắn sau. */
export function createApp(options: { onSubmission?: (notice: SubmissionNotice) => void; resetMailer?: ResetMailer } = {}): Express {
  assertAuthConfig();
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // đứng sau đúng 1 lớp Nginx: rate-limit theo IP thật
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  app.use('/api', express.json({ limit: '256kb' }));

  const formLimiter = ipLimiter(15, 20, 'Quá nhiều yêu cầu, vui lòng thử lại sau 15 phút.');
  const loginLimiter = ipLimiter(15, 20, 'Đăng nhập sai quá nhiều lần, vui lòng thử lại sau 15 phút.', true);
  const aiLimiter = ipLimiter(1, 5, 'Trợ lý AI đang bận, vui lòng thử lại sau 1 phút.');
  const admin = requireAuth(['ADMIN']);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'TA TECH Academy Backend', timestamp: new Date() });
  });

  /* Đăng nhập */

  app.post('/api/auth/login', loginLimiter, wrap(async (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    const user = await authenticate(email, password);
    if (!user) throw new HttpError(401, 'Email hoặc mật khẩu không chính xác.');
    // Chỉ báo bị khóa cho người đã nhập đúng mật khẩu
    if (user.lockedAt) throw new HttpError(403, LOCKED_MESSAGE);
    res.json({ success: true, message: 'Đăng nhập thành công!', token: issueToken(user), user: publicUser(user) });
  }));

  const resetMails = new Map<string, number[]>();
  const sendResetMail = async (email: string, mailer: ResetMailer) => {
    const user = await findUserByEmail(email);
    if (user?.role !== 'STUDENT' || user.lockedAt) return;
    const recent = (resetMails.get(user.id) ?? []).filter((t) => t > Date.now() - 3_600_000);
    if (recent.length >= MAX_RESET_MAILS_PER_HOUR) return;
    resetMails.set(user.id, [...recent, Date.now()]);
    await mailer({ to: user.email, name: user.name, token: issueResetToken(user) });
  };

  app.post('/api/auth/forgot-password', ipLimiter(15, 10, 'Quá nhiều yêu cầu, vui lòng thử lại sau 15 phút.'), wrap(async (req, res) => {
    const { email } = parse(forgotPasswordSchema, req.body);
    const mailer = options.resetMailer ?? studentMailer();
    if (!mailer) throw new HttpError(503, 'Web chưa gửi được email. Nhắn Zalo cho thầy để đặt lại mật khẩu.');
    // Trả lời trước rồi mới tra và gửi: nội dung lẫn thời gian phản hồi đều không lộ email nào có tài khoản
    res.status(202).json({ success: true });
    sendResetMail(email, mailer).catch((err: unknown) => console.error('[EMAIL] Không gửi được link đặt lại mật khẩu:', err instanceof Error ? err.message : err));
  }));

  app.post('/api/auth/reset-password', ipLimiter(15, 20, 'Thử quá nhiều lần, vui lòng thử lại sau 15 phút.', true), wrap(async (req, res) => {
    const { token, newPassword } = parse(resetPasswordSchema, req.body);
    const user = await userFromResetToken(token);
    if (!user) throw new HttpError(400, 'Liên kết đã hết hạn hoặc đã được dùng. Bấm "Quên mật khẩu" để nhận liên kết mới.');
    await updatePassword(user.id, newPassword);
    res.json({ success: true });
  }));

  app.get('/api/auth/me', requireAuth(), (req, res) => {
    res.json({ success: true, user: publicUser(currentUser(req)) });
  });

  /* Đăng ký học */

  app.get('/api/leads', admin, wrap(async (_req, res) => {
    const leads = await getAllLeads();
    res.json({ success: true, count: leads.length, leads });
  }));

  app.get('/api/leads/export/csv', requireAuth(['ADMIN']), wrap(async (_req, res) => {
    const csv = await generateLeadsCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=leads-tuananhtinhoc-${new Date().toISOString().slice(0, 10)}.csv`);
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.send(csv);
  }));

  app.post('/api/leads', formLimiter, wrap(async (req, res) => {
    const lead = await createLead(parse(leadBodySchema, req.body));
    notifyLead(lead);
    const text = `Xin chào Thầy Tuấn Anh, tôi vừa đăng ký khóa học ${lead.desiredCourse} cho học viên ${lead.name} (SĐT: ${lead.phone}).`;
    res.status(201).json({
      success: true,
      message: 'Đã nhận đăng ký. Thầy sẽ liên hệ sớm.',
      lead,
      zaloRedirectUrl: `https://zalo.me/0901315275?text=${encodeURIComponent(text)}`,
    });
  }));

  app.patch('/api/leads/:id', admin, wrap(async (req, res) => {
    const lead = await updateLead(req.params.id, parse(leadPatchSchema, req.body));
    if (!lead) throw new HttpError(404, 'Không tìm thấy đăng ký này.');
    res.json({ success: true, lead });
  }));

  /* Lớp mở và giữ chỗ */

  const openings = createOpeningsRouters({ dataDir: dataDir(), admin, formLimiter });
  app.use('/api/openings', openings.site);
  app.use('/api/lms/openings', openings.staff);

  /* Lịch hẹn */

  app.get('/api/bookings', admin, wrap(async (_req, res) => {
    res.json({ success: true, bookings: await getAllBookings() });
  }));

  app.post('/api/bookings', formLimiter, wrap(async (req, res) => {
    const booking = await createBooking(parse(bookingBodySchema, req.body));
    notifyBooking(booking);
    res.status(201).json({ success: true, message: 'Đã đặt lịch hẹn.', booking });
  }));

  app.patch('/api/bookings/:id', admin, wrap(async (req, res) => {
    const booking = await updateBooking(req.params.id, parse(bookingPatchSchema, req.body));
    if (!booking) throw new HttpError(404, 'Không tìm thấy lịch hẹn này.');
    res.json({ success: true, booking });
  }));

  /* Tư vấn AI (Gemini) */

  app.post('/api/ai/chat', aiLimiter, wrap(async (req, res) => {
    const { prompt, studentAge, goal } = parse(chatSchema, req.body);
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return res.json({ reply: CHAT_FALLBACK });
    try {
      const systemInstruction = `You are TA TECH Academy's AI Academic Consultant. Your goal is to provide concise, friendly, encouraging advice for parents and students choosing IT/AI courses (IC3 Spark, MOS, Middle-school programming with Scratch & Python, HSG Informatics olympiad training, Applied AI). All classes are online via Google Meet, max 5 students, free trial lesson. Never invent statistics, pass rates or student results. Reply in Vietnamese. Keep answers clear and actionable. Recommend specific courses based on student age/goals.`;
      const response = await new GoogleGenAI({ apiKey }).models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${systemInstruction}\n\nUser Question: ${maskContacts(prompt)}\nStudent Context: Age/Grade = ${maskContacts(studentAge || 'Not specified')}, Goal = ${maskContacts(goal || 'Learn IT/AI')}`,
      });
      res.json({ reply: response.text || CHAT_FALLBACK });
    } catch (err) {
      console.error('[AI] Gemini:', err);
      res.json({ reply: CHAT_FALLBACK });
    }
  }));

  /* Thống kê học thử: ghi ẩn danh, chỉ thầy xem */

  const trialLimiter = ipLimiter(10, 120, 'Quá nhiều yêu cầu, vui lòng thử lại sau.');
  app.post('/api/analytics/trial-event', trialLimiter, wrap(async (req, res) => {
    const input = parse(trialEventSchema, req.body);
    const stored = await appendTrialEvent(dataDir(), input);
    if (!stored) console.warn('[trial] trial-events.jsonl đã đầy, bỏ qua sự kiện mới');
    res.status(202).json({ ok: true });
  }));

  app.get('/api/lms/trial-stats', requireAuth(['ADMIN', 'TEACHER']), wrap(async (req, res) => {
    const raw = String(req.query.days ?? '30');
    const range: TrialRange = (TRIAL_RANGES as readonly string[]).includes(raw) ? (raw as TrialRange) : '30';
    res.json({ summary: summarizeTrialEvents(await readTrialEvents(dataDir()), range) });
  }));

  /* LMS */

  app.use('/api/lms/parent', ipLimiter(15, 10, 'Nhập sai mã quá nhiều lần, vui lòng thử lại sau 15 phút.', true));
  app.use('/api/lms', createLmsRouter({
    store: createLmsStore(dataDir()),
    requireAuth,
    currentUser,
    issueToken,
    onSubmission: options.onSubmission ?? notifySubmission,
  }));

  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Không tìm thấy API này.')));
  app.use('/api', apiErrorHandler);
  return app;
}
