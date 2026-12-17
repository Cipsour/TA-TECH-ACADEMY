import express from "express";
import path from "path";
import crypto from "crypto";
import { readFileSync } from "node:fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { academyStore } from "./server/academy";
import { rateLimit } from "./server/rate-limit";
import { renderDocument, sitemapXml, robotsTxt } from "./server/seo";
import { routeSlug } from "./src/routes";

dotenv.config();

import nodemailer from "nodemailer";
import {
  generateLeadsCsv, 
  getAllBookings,

  updateBookingStatus,
  findUserByEmail,
  findUserById,
  isDemoAccount,
  verifyPassword
} from "./server/db";

const production = process.env.NODE_ENV === "production";
const csp = (nonce: string) => [
  "default-src 'self'",
  `script-src 'self' 'nonce-${nonce}'`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:", "object-src 'none'", "base-uri 'none'",
  "frame-ancestors 'none'", "form-action 'self'",
].join("; ");

function sessionKey() {
  const configured = process.env.JWT_SECRET;
  if (!configured && !production) return crypto.randomBytes(32);
  if (!configured || !/^[a-f0-9]{64}$/i.test(configured)) {
    throw new Error("JWT_SECRET phải là khóa ngẫu nhiên gồm 64 ký tự hex.");
  }
  return Buffer.from(configured, "hex");
}

interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
  /** Thời điểm phát hành (ms). Token cũ không có trường này được coi là 0. */
  iat: number;
  exp: number;
}

// Hàm sinh token xác thực có chữ ký HMAC-SHA256 (Hạn 7 ngày)
function generateToken(payload: Omit<TokenPayload, 'exp' | 'iat'>, key: Buffer): string {
  const issuedAt = Date.now();
  const fullPayload: TokenPayload = {
    ...payload,
    iat: issuedAt,
    exp: issuedAt + 7 * 24 * 60 * 60 * 1000
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto.createHmac('sha256', key).update(data).digest('base64url');
  return `${data}.${signature}`;
}

// Hàm xác minh tính hợp lệ và thời hạn của token
function verifyToken(token: string, key: Buffer): TokenPayload | null {
  try {
    const [data, signature, extra] = token.split('.');
    if (!data || !signature || extra !== undefined) return null;
    const expectedSignature = crypto.createHmac('sha256', key).update(data).digest();
    const actual = Buffer.from(signature, 'base64url');
    if (signature !== actual.toString('base64url') || actual.length !== expectedSignature.length ||
      !crypto.timingSafeEqual(actual, expectedSignature)) return null;
    const payload: TokenPayload = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8'));
    if (!Number.isFinite(payload.exp) || payload.exp <= Date.now() || isDemoAccount(payload.userId)) return null;
    return payload;
  } catch {
    return null;
  }
}

// Middleware xác thực và phân quyền truy cập.
// `revokedAt` trả về mốc thu hồi phiên của người dùng: token phát hành trước mốc đó bị từ chối.
function authorizer(key: Buffer, revokedAt: (userId: string) => number) {
  return function requireAuth(allowedRoles?: string[]) {
    return (req: any, res: any, next: any) => {
      res.set("Cache-Control", "no-store");
      let token = '';
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      } else if (req.query && typeof req.query.token === 'string') {
        token = req.query.token; // Cho phép tải file qua URL query (như xuất CSV)
      }

      if (!token) {
        return res.status(401).json({ success: false, error: "Yêu cầu đăng nhập để truy cập tài nguyên này." });
      }

      const payload = verifyToken(token, key);
      if (!payload) {
        return res.status(401).json({ success: false, error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại." });
      }

      const issuedAt = Number.isFinite(payload.iat) ? payload.iat : 0;
      if (issuedAt < revokedAt(payload.userId)) {
        return res.status(401).json({
          success: false,
          code: "SESSION_REVOKED",
          error: "Phiên đăng nhập đã bị thu hồi. Vui lòng đăng nhập lại.",
        });
      }

      if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(payload.role)) {
        return res.status(403).json({ success: false, error: "Bạn không có quyền truy cập vào phân hệ này." });
      }

      req.user = payload;
      next();
    };
  };
}

async function startServer() {
  const key = sessionKey();
  if (production && (process.env.AUTH_SALT ?? "").length < 16) {
    throw new Error("AUTH_SALT phải có ít nhất 16 ký tự khi NODE_ENV=production.");
  }
  if (process.argv[2] === "--check-config") return;

  if (process.argv[2] === "--create-admin") {
    const [, , , email, name] = process.argv;
    if (!email || !name) throw new Error("Cần nhập email và tên quản trị viên.");
    const password = readFileSync(0, "utf8").replace(/\r?\n$/, "");
    const academy = await academyStore();
    await academy.createAdmin(email, name, password);
    console.log("Đã tạo tài khoản quản trị.");
    return;
  }

  const app = express();
  const PORT = Number(process.env.PORT || 3000);
  const host = process.env.HOST || (production ? "127.0.0.1" : "0.0.0.0");
  // Sau Nginx, IP thật nằm ở X-Forwarded-For; chỉ tin proxy nội bộ để không bị giả mạo.
  app.set("trust proxy", "loopback");

  const academy = await academyStore();
  const requireAuth = authorizer(key, (userId) => academy.sessionsRevokedAt(userId));
  app.disable("x-powered-by");
  if (production) app.use((_req, res, next) => {
    // Nonce cho phép đúng khối JSON-LD nội tuyến, chặn mọi script lạ khác.
    const nonce = crypto.randomBytes(16).toString("base64");
    res.locals.nonce = nonce;
    res.set({
      "Content-Security-Policy": csp(nonce),
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    });
    next();
  });
  app.all("/api/parent/lookup", (_req, res) => {
    res.set("Cache-Control", "no-store").status(410).json({
      error: "Tra cứu bằng số điện thoại đã tạm dừng. Vui lòng liên hệ học viện để được hỗ trợ.",
    });
  });
  app.use(express.json({ limit: "2mb" }));

  // Giới hạn tần suất: chặn dò mật khẩu, spam form đăng ký và lạm dụng endpoint AI.
  const loginLimiter = rateLimit({
    windowMs: 15 * 60_000,
    max: 10,
    message: "Bạn đã thử đăng nhập quá nhiều lần. Vui lòng chờ 15 phút rồi thử lại.",
  });
  const leadLimiter = rateLimit({
    windowMs: 60 * 60_000,
    max: 6,
    message: "Bạn đã gửi nhiều yêu cầu đăng ký. Vui lòng liên hệ Zalo 0901 315 275 để được hỗ trợ ngay.",
  });
  const bookingLimiter = rateLimit({
    windowMs: 60 * 60_000,
    max: 12,
    message: "Bạn đã gửi nhiều yêu cầu giữ chỗ. Vui lòng thử lại sau ít phút.",
  });
  const aiLimiter = rateLimit({
    windowMs: 60 * 60_000,
    max: 30,
    message: "Trợ lý AI đang nhận nhiều câu hỏi. Vui lòng thử lại sau vài phút.",
  });
  const parentLookupLimiter = rateLimit({
    windowMs: 15 * 60_000,
    max: 10,
    message: "Bạn đã thử tra cứu quá nhiều lần. Vui lòng chờ 15 phút hoặc liên hệ Zalo 0901 315 275.",
  });
  const trialEventLimiter = rateLimit({
    windowMs: 15 * 60_000,
    max: 120,
    message: "Quá nhiều sự kiện gửi lên trong thời gian ngắn.",
  });
  // Đặt trước academy.mount: chỉ đếm, không xử lý, rồi chuyển tiếp cho handler thật.
  app.post("/api/ai/chat", aiLimiter, (_req, _res, next) => next());
  app.post("/api/placement-test", aiLimiter, (_req, _res, next) => next());
  app.post("/api/parent/verified-lookup", parentLookupLimiter, (_req, _res, next) => next());
  app.post("/api/analytics/trial-event", trialEventLimiter, (_req, _res, next) => next());

  // Thu hồi toàn bộ phiên của chính người dùng (đổi máy, nghi lộ token, đổi mật khẩu).
  app.post("/api/auth/logout-all", requireAuth(), (req: any, res) => {
    const revokedAt = academy.revokeSessions(req.user.userId);
    res.set("Cache-Control", "no-store").json({
      success: true,
      message: "Đã đăng xuất khỏi mọi thiết bị. Vui lòng đăng nhập lại.",
      revokedAt,
    });
  });
  // Browsers refetch the public class list after a change. No student records travel over this stream.
  const classListeners = new Set<express.Response>();
  app.get('/api/classes/events', (req,res)=>{
    res.set({'Content-Type':'text/event-stream','Cache-Control':'no-cache','X-Accel-Buffering':'no'});
    res.flushHeaders(); res.write(': connected\n\n');
    classListeners.add(res);
    const heartbeat=setInterval(()=>res.write(': heartbeat\n\n'),25000);
    res.on('close',()=>{clearInterval(heartbeat);classListeners.delete(res);});
  });
  app.use((req,res,next)=>{
    if (['POST','PUT','PATCH','DELETE'].includes(req.method) && /^\/api\/(?:classes|requests|leads|bookings)(?:\/|$)/.test(req.path))
      res.once('finish',()=>{if(res.statusCode<300)for(const listener of classListeners)listener.write('event: classes\ndata: {}\n\n');});
    next();
  });
  academy.mount(app, requireAuth);

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "TA TECH Academy Backend", timestamp: new Date() });
  });

  // API Đăng nhập
  app.post("/api/auth/login", loginLimiter, async (req, res) => {
    res.set("Cache-Control", "no-store");
    try {
      const { email, password } = req.body ?? {};
      if (typeof email !== "string" || !email.trim() || email.length > 240 ||
        typeof password !== "string" || !password || password.length > 1024) {
        return res.status(400).json({ success: false, error: "Vui lòng nhập đầy đủ Email và Mật khẩu." });
      }

      const existing = await findUserByEmail(email);
      const user = existing && verifyPassword(password, existing.passwordHash) ? existing : academy.authenticate(email.trim(), password);
      if (!user) {
        return res.status(401).json({ success: false, error: "Email hoặc mật khẩu không chính xác." });
      }

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name
      }, key);

      const safeUser = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatarUrl: user.avatarUrl,
        phone: user.phone
      };

      res.json({
        success: true,
        message: "Đăng nhập thành công!",
        token,
        user: safeUser
      });
    } catch (err: any) {
      res.status(err.status || 500).json({ success: false, error: err.status ? err.message : "Không thể hoàn tất yêu cầu." });
    }
  });

  // API Kiểm tra phiên đăng nhập hiện tại
  app.get("/api/auth/me", requireAuth(), async (req: any, res) => {
    try {
      const user = await findUserById(req.user.userId) || academy.studentById(req.user.userId);
      if (!user) {
        return res.status(404).json({ success: false, error: "Không tìm thấy thông tin tài khoản." });
      }
      const safeUser = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatarUrl: user.avatarUrl,
        phone: user.phone
      };
      res.json({ success: true, user: safeUser });
    } catch (err: any) {
      res.status(err.status || 500).json({ success: false, error: err.status ? err.message : "Không thể hoàn tất yêu cầu." });
    }
  });

  // Get all leads (Bảo vệ: Chỉ ADMIN mới được xem danh sách tuyển sinh)
  app.get("/api/leads", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const leads = academy.listLeads();
      res.json({ success: true, count: leads.length, leads });
    } catch (err: any) {
      res.status(err.status || 500).json({ success: false, error: err.status ? err.message : "Không thể hoàn tất yêu cầu." });
    }
  });

  // Xuất danh sách Lead ra file CSV chuẩn UTF-8 (Bảo vệ: Chỉ ADMIN)
  app.get("/api/leads/export/csv", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const csvData = await generateLeadsCsv(academy.listLeads());
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=leads-tuananhtinhoc-${new Date().toISOString().slice(0, 10)}.csv`);
      res.send(csvData);
    } catch (err: any) {
      res.status(err.status || 500).json({ success: false, error: err.status ? err.message : "Không thể hoàn tất yêu cầu." });
    }
  });

function notifyRegistrationEmail(lead: { name: string; phone: string; email?: string; grade?: string; desiredCourse: string; notes?: string; seat: string; parentCode?: string }) {
  const cleanPhone = lead.phone.replace(/[^0-9]/g, "");
  const details = [
    "Họ tên: " + lead.name,
    "Số điện thoại: " + lead.phone,
    "Email: " + (lead.email || "Chưa cung cấp"),
    "Khối lớp / Đối tượng: " + (lead.grade || "Mọi độ tuổi"),
    "Lớp hoặc nhu cầu: " + lead.desiredCourse,
    "Trạng thái chỗ: " + ({HELD:"Giữ chỗ", WAIT:"Danh sách chờ"}[lead.seat] ?? "Yêu cầu tư vấn"),
    "Mã tra cứu phụ huynh: " + (lead.parentCode || "Chưa cấp"),
    "Kết quả Test đầu vào / Ghi chú: " + (lead.notes || "Không có"),
    "Chat Zalo ngay: https://zalo.me/" + cleanPhone,
  ].join("\n");
  void sendGmailNotification("[TA Tech Academy] Đăng ký mới - " + lead.name, details);
  if (lead.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) && lead.parentCode) {
    const parentBody = [
      `Xin chào gia đình học viên ${lead.name},`,
      "",
      `TA Tech Academy đã tiếp nhận đăng ký chương trình: ${lead.desiredCourse}.`,
      `Mã tra cứu tiến độ phụ huynh của gia đình là: ${lead.parentCode}`,
      "",
      "Phụ huynh có thể dùng số điện thoại đã đăng ký cùng mã này tại mục Cổng học viên (/cong-hoc-vien) để theo dõi tình trạng xếp lớp, điểm danh và nhận xét bài tập của con.",
      "Cần hỗ trợ nhanh, vui lòng nhắn Zalo Thầy Tuấn Anh: 0901 315 275.",
    ].join("\n");
    void sendGmailNotification("[TA Tech Academy] Xác nhận đăng ký & Mã tra cứu phụ huynh", parentBody, lead.email);
  }
}

// Helper function to send instant Gmail notification to Teacher (or specified recipient)
async function sendGmailNotification(subject: string, textContent: string, targetEmail?: string) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const receiver = targetEmail || process.env.NOTIFICATION_RECEIVER_EMAIL || "cipcola2@gmail.com";

  if (!user || !pass) {
    console.log('[GMAIL NOTIFICATION] GMAIL_USER or GMAIL_APP_PASSWORD not configured in .env, skipping Gmail alert.');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass }
    });

    await transporter.sendMail({
      from: `"TA TECH ACADEMY Notification" <${user}>`,
      to: receiver,
      subject: subject,
      text: textContent
    });
    console.log(`[GMAIL NOTIFICATION SUCCESS] Sent email alert to ${receiver}`);
  } catch (err: any) {
    console.error('[GMAIL NOTIFICATION ERROR]', err.message);
  }
}

// Helper function to send instant Telegram notification to Teacher's phone for Leads
async function sendTelegramBotNotification(lead: any) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.log('[BOT NOTIFICATION] TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured in .env');
    return;
  }

  const text = `🔔 *THÔNG BÁO HỌC VIÊN ĐĂNG KÝ MỚI!*\n\n` +
    `👤 *Họ tên:* ${lead.name}\n` +
    `📞 *SĐT:* ${lead.phone}\n` +
    `📧 *Email:* ${lead.email || 'Chưa cung cấp'}\n` +
    `🏫 *Khối lớp:* ${lead.grade || 'Mọi độ tuổi'}\n` +
    `📚 *Khóa học:* ${lead.desiredCourse}\n` +
    `🔑 *Mã phụ huynh:* ${lead.parentCode || 'Chưa cấp'}\n` +
    `📝 *Ghi chú:* ${lead.notes || 'Không có'}\n` +
    `⏱ *Thời gian:* ${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}\n\n` +
    `👉 *Chat Zalo ngay với học viên:* https://zalo.me/${lead.phone.replace(/[^0-9]/g, '')}`;

  try {
    const telegramUrl = `https://api.telegram.org/bot${token}/sendMessage`;
    const response = await fetch(telegramUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: 'Markdown'
      })
    });
    const result = await response.json();
    if (result.ok) {
      console.log(`[BOT NOTIFICATION SUCCESS] Sent lead alert for ${lead.name} (${lead.phone}) to Telegram.`);
    } else {
      console.error('[BOT NOTIFICATION FAILED]', result);
    }
  } catch (err: any) {
    console.error('[BOT NOTIFICATION ERROR]', err.message);
  }
}

  // Create new lead (Public Registration Form - lưu trữ vĩnh viễn)
  app.post("/api/leads", leadLimiter, async (req, res) => {
    try {
      const { name, phone, email, grade, desiredCourse, notes, source } = req.body;
      
      if (!name || !phone || !desiredCourse) {
        return res.status(400).json({ success: false, error: "Name, phone, and desired course are required." });
      }

      const {lead:newLead,created} = academy.register(req.body);
      if (!created) return res.json({success:true,lead:{id:newLead.id,seat:newLead.seat,parentCode:newLead.parentCode}});
      // Tự động gửi tin nhắn báo về điện thoại Thầy ngay lập tức qua Telegram Bot & Gmail
      sendTelegramBotNotification(newLead).catch(e => console.error("Notification trigger error:", e));

      notifyRegistrationEmail(newLead);

      res.status(201).json({
        success: true,
        message: "Registration received successfully! Our academic advisor will contact you within 15 minutes.",
        lead: { id: newLead.id, seat:newLead.seat, parentCode: newLead.parentCode },
        zaloRedirectUrl: `https://zalo.me/0901315275?text=${encodeURIComponent(`Xin chào Thầy Tuấn Anh, tôi vừa đăng ký khóa học ${desiredCourse} cho học viên ${name} (SĐT: ${phone}).`)}`
      });
    } catch (err: any) {
      res.status(err.status || 500).json({ success: false, error: err.status ? err.message : "Không thể hoàn tất yêu cầu." });
    }
  });

  // GET all Bookings (Admin CRM)
  app.get("/api/bookings", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const bookings = await getAllBookings();
      res.json({ success: true, bookings });
    } catch (err: any) {
      res.status(err.status || 500).json({ success: false, error: err.status ? err.message : "Không thể hoàn tất yêu cầu." });
    }
  });

  // Old clients cannot book arbitrary dates. Reservations use published class IDs.
  app.post("/api/bookings", bookingLimiter, (req,res) => {
    if (!req.body.classId) return res.status(409).json({error:"Chọn ca đã công bố trên trang Lớp đang mở.",path:"/lop-dang-mo"});
    try {
      const {lead,created}=academy.register(req.body);
      if (created) notifyRegistrationEmail(lead);
      res.status(201).json({success:true,booking:{id:lead.id,classId:lead.classId,seat:lead.seat}});
    } catch(e:any) {res.status(e.status||500).json({error:e.message});}
  });

  // PATCH update booking status
  app.patch("/api/bookings/:id", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;
      const updated = await updateBookingStatus(id, status, notes);
      if (!updated) {
        return res.status(404).json({ success: false, error: "Booking not found." });
      }
      res.json({ success: true, booking: updated });
    } catch (err: any) {
      res.status(err.status || 500).json({ success: false, error: err.status ? err.message : "Không thể hoàn tất yêu cầu." });
    }
  });

  // Update lead status (Admin CRM - bảo vệ: Chỉ ADMIN)
  app.patch("/api/leads/:id", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const { id } = req.params;
      const { status, notes } = req.body;

      const updated = academy.patchLead(id, { status, notes });
      if (!updated) {
        return res.status(404).json({ success: false, error: "Lead not found." });
      }

      res.json({ success: true, lead: updated });
    } catch (err: any) {
      res.status(err.status || 500).json({ success: false, error: err.status ? err.message : "Không thể hoàn tất yêu cầu." });
    }
  });

  if (!production) {
    app.use('/assets', express.static(path.join(process.cwd(), 'assets')));
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const publicDir = path.join(__dirname, 'public');
    let indexTemplate: string;
    try {
      indexTemplate = readFileSync(path.join(publicDir, 'index.html'), 'utf8');
    } catch {
      throw new Error('Không đọc được dist/public/index.html. Chạy "npm run build" trước khi khởi động chế độ production.');
    }
    app.use(express.static(publicDir, { index: false }));
    app.get('/sitemap.xml', (_req, res) => {
      res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(sitemapXml());
    });
    app.get('/robots.txt', (_req, res) => {
      res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(robotsTxt());
    });
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/') || path.extname(req.path)) return res.sendStatus(404);
      const slug = routeSlug(req.path);
      const nonce = typeof res.locals.nonce === 'string' ? res.locals.nonce : '';
      res.set('Cache-Control', 'no-cache').type('html').send(renderDocument(indexTemplate, slug, nonce));
    });
  }

  app.listen(PORT, host, () => {
    console.log(`TA TECH Academy Server running on http://${host}:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
  process.exitCode = 1;
});
