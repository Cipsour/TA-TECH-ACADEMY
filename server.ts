import express from "express";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

import nodemailer from "nodemailer";
import { 
  getAllLeads, 
  createLead, 
  updateLead, 
  generateLeadsCsv, 
  getAllBookings,
  createBooking,
  updateBookingStatus,
  Lead,
  Booking,
  findUserByEmail,
  findUserById,
  updateUserPasswordHash
} from "./server/db";
import { hashPassword, verifyPassword, isLeakedDefaultPassword } from "./server/password";
import {
  escapeHtml,
  isInvalid,
  isValidId,
  validateLeadInput,
  validateBookingInput,
  validateLeadUpdate,
  validateBookingUpdate
} from "./server/validation";
import { RateLimiter, rateLimit, clientIp } from "./server/rateLimit";

// Giới hạn tần suất (tính theo IP thật của khách, xem 'trust proxy' bên dưới)
const loginFailByIp = new RateLimiter(20, 15 * 60 * 1000);       // 20 lần sai / 15 phút / IP
const loginFailByAccount = new RateLimiter(5, 15 * 60 * 1000);   // 5 lần sai / 15 phút / IP + email
const publicFormLimiter = new RateLimiter(10, 60 * 60 * 1000);   // 10 lần gửi form / giờ / IP
const aiChatLimiter = new RateLimiter(20, 60 * 60 * 1000);       // 20 câu hỏi AI / giờ / IP

// JWT_SECRET bắt buộc ở production. Dev: sinh ngẫu nhiên mỗi lần chạy (token cũ mất hiệu lực khi restart).
const JWT_SECRET: string = (() => {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === 'production') {
    console.error("❌ JWT_SECRET chưa đặt hoặc ngắn hơn 32 ký tự. Tạo bằng: openssl rand -hex 32");
    process.exit(1);
  }
  console.warn("⚠️ [AUTH] JWT_SECRET chưa đặt – dùng secret ngẫu nhiên tạm thời (chỉ cho môi trường dev).");
  return crypto.randomBytes(32).toString('hex');
})();

// Hash giả để so sánh khi email không tồn tại → thời gian phản hồi như nhau, tránh dò email.
const DUMMY_PASSWORD_HASH = hashPassword(crypto.randomBytes(16).toString('hex'));

interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
  exp: number;
}

// Hàm sinh token xác thực có chữ ký HMAC-SHA256 (Hạn 7 ngày)
function generateToken(payload: Omit<TokenPayload, 'exp'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
  return `${data}.${signature}`;
}

// Hàm xác minh tính hợp lệ và thời hạn của token
function verifyToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [data, signature] = parts;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(data).digest();
    const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
    const payload: TokenPayload = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8'));
    if (typeof payload.exp !== 'number' || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

// Ghi log chi tiết ở server, chỉ trả thông báo chung cho client (không lộ lỗi DB/stack)
function sendServerError(res: express.Response, err: unknown): void {
  console.error('[API ERROR]', err);
  res.status(500).json({ success: false, error: "Đã có lỗi máy chủ, vui lòng thử lại sau." });
}

// Middleware xác thực và phân quyền truy cập
function requireAuth(allowedRoles?: string[]) {
  return (req: any, res: any, next: any) => {
    // Chỉ nhận token qua header – không nhận qua URL (?token=) vì sẽ lọt vào log Nginx/lịch sử trình duyệt.
    let token = '';
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }

    if (!token) {
      return res.status(401).json({ success: false, error: "Yêu cầu đăng nhập để truy cập tài nguyên này." });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return res.status(401).json({ success: false, error: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại." });
    }

    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(payload.role)) {
      return res.status(403).json({ success: false, error: "Bạn không có quyền truy cập vào phân hệ này." });
    }

    req.user = payload;
    next();
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Sau Nginx: chỉ tin header X-Forwarded-For từ proxy trên cùng máy → req.ip là IP thật của khách.
  // Lưu ý: Nginx phải gửi `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`
  app.set('trust proxy', 'loopback');
  app.disable('x-powered-by');
  app.use(express.json({ limit: '20kb' }));

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "TA TECH Academy Backend", timestamp: new Date() });
  });

  // API Đăng nhập
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body ?? {};
      const ip = clientIp(req);
      const accountKey = `${ip}|${typeof email === 'string' ? email.trim().toLowerCase() : ''}`;
      const wait = Math.max(loginFailByIp.retryAfter(ip), loginFailByAccount.retryAfter(accountKey));
      if (wait > 0) {
        res.setHeader('Retry-After', String(wait));
        return res.status(429).json({
          success: false,
          error: `Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ${Math.ceil(wait / 60)} phút.`
        });
      }
      if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
        return res.status(400).json({ success: false, error: "Vui lòng nhập đầy đủ Email và Mật khẩu." });
      }
      if (email.length > 254 || password.length > 200) {
        return res.status(400).json({ success: false, error: "Email hoặc mật khẩu quá dài." });
      }

      const user = await findUserByEmail(email);
      const check = verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
      if (!user || !check.valid) {
        loginFailByIp.hit(ip);
        loginFailByAccount.hit(accountKey);
        return res.status(401).json({ success: false, error: "Email hoặc mật khẩu không chính xác." });
      }

      // Mật khẩu mặc định từng nằm trong mã nguồn → coi như đã lộ, buộc đặt lại.
      if (isLeakedDefaultPassword(password)) {
        console.warn(`[AUTH] Chặn đăng nhập ${user.email}: đang dùng mật khẩu mặc định đã bị lộ.`);
        return res.status(403).json({
          success: false,
          error: "Tài khoản đang dùng mật khẩu mặc định đã bị lộ. Quản trị viên cần đặt lại bằng lệnh `npm run set-password` trên server."
        });
      }

      loginFailByAccount.reset(accountKey);

      // Tự nâng cấp hash cũ (HMAC-SHA256) sang scrypt
      if (check.needsRehash) {
        try {
          await updateUserPasswordHash(user.id, hashPassword(password));
          console.log(`[AUTH] Đã nâng cấp hash mật khẩu của ${user.email} sang scrypt.`);
        } catch (err) {
          console.error('[AUTH] Không thể nâng cấp hash mật khẩu:', err);
        }
      }

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        name: user.name
      });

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
      sendServerError(res, err);
    }
  });

  // API Kiểm tra phiên đăng nhập hiện tại
  app.get("/api/auth/me", requireAuth(), async (req: any, res) => {
    try {
      const user = await findUserById(req.user.userId);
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
      sendServerError(res, err);
    }
  });

  // Get all leads (Bảo vệ: Chỉ ADMIN mới được xem danh sách tuyển sinh)
  app.get("/api/leads", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const leads = await getAllLeads();
      res.json({ success: true, count: leads.length, leads });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // Xuất danh sách Lead ra file CSV chuẩn UTF-8 (Bảo vệ: Chỉ ADMIN)
  app.get("/api/leads/export/csv", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const csvData = await generateLeadsCsv();
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=leads-tuananhtinhoc-${new Date().toISOString().slice(0, 10)}.csv`);
      res.send(csvData);
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

// Helper function to send instant Gmail notification to Teacher
async function sendGmailNotification(subject: string, htmlContent: string) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const receiver = process.env.NOTIFICATION_RECEIVER_EMAIL || user || "tuananh.tinhoc@gmail.com";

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
      html: htmlContent
    });
    console.log(`[GMAIL NOTIFICATION SUCCESS] Sent email alert to ${receiver}`);
  } catch (err: any) {
    console.error('[GMAIL NOTIFICATION ERROR]', err.message);
  }
}

const nowVN = () => new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });

// Gửi tin nhắn Telegram dạng HTML: mọi giá trị người dùng nhập đều phải qua escapeHtml
async function sendTelegramMessage(html: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.log('[BOT NOTIFICATION] TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured in .env');
    return;
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: html,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });
    const result = await response.json() as { ok: boolean; description?: string };
    if (result.ok) {
      console.log('[BOT NOTIFICATION SUCCESS] Sent alert to Telegram.');
    } else {
      console.error('[BOT NOTIFICATION FAILED]', result.description ?? result);
    }
  } catch (err: any) {
    console.error('[BOT NOTIFICATION ERROR]', err.message);
  }
}

// Helper function to send instant Telegram notification to Teacher's phone for Leads
async function sendTelegramBotNotification(lead: Lead) {
  const e = escapeHtml;
  const text = `🔔 <b>THÔNG BÁO HỌC VIÊN ĐĂNG KÝ MỚI!</b>\n\n` +
    `👤 <b>Họ tên:</b> ${e(lead.name)}\n` +
    `📞 <b>SĐT:</b> ${e(lead.phone)}\n` +
    `📧 <b>Email:</b> ${e(lead.email || 'Chưa cung cấp')}\n` +
    `🏫 <b>Khối lớp:</b> ${e(lead.grade || 'Mọi độ tuổi')}\n` +
    `📚 <b>Khóa học:</b> ${e(lead.desiredCourse)}\n` +
    `📝 <b>Ghi chú:</b> ${e(lead.notes || 'Không có')}\n` +
    `⏱ <b>Thời gian:</b> ${e(nowVN())}\n\n` +
    `👉 <b>Chat Zalo ngay với học viên:</b> https://zalo.me/${lead.phone}`;
  await sendTelegramMessage(text);
}

// Helper function to send instant Telegram notification for Bookings
async function sendTelegramBookingNotification(booking: Booking) {
  const e = escapeHtml;
  const formatText = booking.format === 'ONLINE' ? '💻 Học Online qua Zoom' : '🏫 Học Trực tiếp tại Trung tâm';

  const text = `📅 <b>LỊCH HẸN ĐÁNH GIÁ NĂNG LỰC 1-1 MỚI!</b>\n\n` +
    `👤 <b>Phụ huynh/Học viên:</b> ${e(booking.name)}\n` +
    `📞 <b>SĐT:</b> ${e(booking.phone)}\n` +
    `📧 <b>Email:</b> ${e(booking.email || 'Chưa cung cấp')}\n` +
    `🏫 <b>Khối lớp:</b> ${e(booking.grade || 'Mọi độ tuổi')}\n` +
    `📚 <b>Khóa học quan tâm:</b> ${e(booking.desiredCourse)}\n` +
    `🗓 <b>Ngày hẹn:</b> ${e(booking.bookingDate)}\n` +
    `⏰ <b>Khung giờ:</b> ${e(booking.timeSlot)}\n` +
    `📍 <b>Hình thức:</b> ${formatText}\n` +
    `📝 <b>Ghi chú:</b> ${e(booking.notes || 'Không có')}\n` +
    `⏱ <b>Thời gian đặt:</b> ${e(nowVN())}\n\n` +
    `👉 <b>Chat Zalo xác nhận lịch:</b> https://zalo.me/${booking.phone}`;
  await sendTelegramMessage(text);
}

  // Create new lead (Public Registration Form - lưu trữ vĩnh viễn)
  app.post("/api/leads", rateLimit(publicFormLimiter, "Bạn gửi quá nhiều lần. Vui lòng thử lại sau hoặc liên hệ Zalo 0901315275."), async (req, res) => {
    try {
      const parsed = validateLeadInput(req.body);
      if (isInvalid(parsed)) {
        return res.status(400).json({ success: false, error: parsed.error });
      }
      const { name, phone, email, grade, desiredCourse, notes, source } = parsed.data;

      const newLead = await createLead({
        name,
        phone,
        email,
        grade: grade || "General",
        desiredCourse,
        notes,
        source
      });

      // Tự động gửi tin nhắn báo về điện thoại Thầy ngay lập tức qua Telegram Bot & Gmail
      sendTelegramBotNotification(newLead).catch(e => console.error("Notification trigger error:", e));

      const e = escapeHtml;
      const emailSubject = `🔔 [TA TECH ACADEMY] Đăng ký mới từ ${name} (${phone})`;
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #0f172a; color: #ffffff; border-radius: 12px;">
          <h2 style="color: #38bdf8;">🔔 THÔNG BÁO HỌC VIÊN ĐĂNG KÝ MỚI</h2>
          <hr style="border-color: #334155;" />
          <p><strong>👤 Họ tên:</strong> ${e(name)}</p>
          <p><strong>📞 Số điện thoại:</strong> ${e(phone)}</p>
          <p><strong>📧 Email:</strong> ${e(email || 'Chưa cung cấp')}</p>
          <p><strong>🏫 Khối lớp:</strong> ${e(grade || 'General')}</p>
          <p><strong>📚 Khóa học đăng ký:</strong> ${e(desiredCourse)}</p>
          <p style="white-space: pre-wrap;"><strong>📝 Ghi chú:</strong> ${e(notes || 'Không có')}</p>
          <p><strong>⏱ Thời gian:</strong> ${e(nowVN())}</p>
          <br />
          <a href="https://zalo.me/${phone}" style="background-color: #0284c7; color: white; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">👉 Chat Zalo Với Học Viên</a>
        </div>
      `;
      sendGmailNotification(emailSubject, emailHtml).catch(e => console.error("Gmail trigger error:", e));

      res.status(201).json({
        success: true,
        message: "Registration received successfully! Our academic advisor will contact you within 15 minutes.",
        lead: newLead,
        zaloRedirectUrl: `https://zalo.me/0901315275?text=${encodeURIComponent(`Xin chào Thầy Tuấn Anh, tôi vừa đăng ký khóa học ${desiredCourse} cho học viên ${name} (SĐT: ${phone}).`)}`
      });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // GET all Bookings (Admin CRM)
  app.get("/api/bookings", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const bookings = await getAllBookings();
      res.json({ success: true, bookings });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // POST create new Booking slot
  app.post("/api/bookings", rateLimit(publicFormLimiter, "Bạn gửi quá nhiều lần. Vui lòng thử lại sau hoặc liên hệ Zalo 0901315275."), async (req, res) => {
    try {
      const parsed = validateBookingInput(req.body);
      if (isInvalid(parsed)) {
        return res.status(400).json({ success: false, error: parsed.error });
      }
      const { name, phone, email, grade, desiredCourse, bookingDate, timeSlot, format, notes } = parsed.data;

      const newBooking = await createBooking({
        name,
        phone,
        email,
        grade: grade || "General",
        desiredCourse,
        bookingDate,
        timeSlot,
        format,
        notes
      });

      // Tự động bắn thông báo tức thì Telegram + Gmail
      sendTelegramBookingNotification(newBooking).catch(e => console.error("Telegram booking error:", e));

      const e = escapeHtml;
      const formatText = format === 'ONLINE' ? '💻 Học Online qua Zoom' : '🏫 Học Trực tiếp tại Trung tâm';
      const emailSubject = `📅 [LỊCH HẸN] Đặt lịch Đánh giá Năng lực từ ${name} (${bookingDate} ${timeSlot})`;
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #0f172a; color: #ffffff; border-radius: 12px;">
          <h2 style="color: #f59e0b;">📅 LỊCH HẸN ĐÁNH GIÁ NĂNG LỰC 1-1 MỚI</h2>
          <hr style="border-color: #334155;" />
          <p><strong>👤 Phụ huynh/Học viên:</strong> ${e(name)}</p>
          <p><strong>📞 Số điện thoại:</strong> ${e(phone)}</p>
          <p><strong>📧 Email:</strong> ${e(email || 'Chưa cung cấp')}</p>
          <p><strong>🏫 Khối lớp:</strong> ${e(grade || 'General')}</p>
          <p><strong>📚 Khóa học quan tâm:</strong> ${e(desiredCourse)}</p>
          <p><strong>🗓 Ngày hẹn:</strong> ${e(bookingDate)}</p>
          <p><strong>⏰ Khung giờ:</strong> ${e(timeSlot)}</p>
          <p><strong>📍 Hình thức:</strong> ${formatText}</p>
          <p style="white-space: pre-wrap;"><strong>📝 Ghi chú:</strong> ${e(notes || 'Không có')}</p>
          <br />
          <a href="https://zalo.me/${phone}" style="background-color: #2563eb; color: white; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">👉 Chat Zalo Xác Nhận Lịch Hẹn</a>
        </div>
      `;
      sendGmailNotification(emailSubject, emailHtml).catch(e => console.error("Gmail booking error:", e));

      res.status(201).json({
        success: true,
        message: "Booking appointment scheduled successfully!",
        booking: newBooking
      });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // PATCH update booking status
  app.patch("/api/bookings/:id", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const { id } = req.params;
      if (!isValidId(id)) {
        return res.status(400).json({ success: false, error: "ID không hợp lệ." });
      }
      const parsed = validateBookingUpdate(req.body);
      if (isInvalid(parsed)) {
        return res.status(400).json({ success: false, error: parsed.error });
      }
      const updated = await updateBookingStatus(id, parsed.data.status, parsed.data.notes);
      if (!updated) {
        return res.status(404).json({ success: false, error: "Booking not found." });
      }
      res.json({ success: true, booking: updated });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // Update lead status (Admin CRM - bảo vệ: Chỉ ADMIN)
  app.patch("/api/leads/:id", requireAuth(['ADMIN']), async (req, res) => {
    try {
      const { id } = req.params;
      if (!isValidId(id)) {
        return res.status(400).json({ success: false, error: "ID không hợp lệ." });
      }
      const parsed = validateLeadUpdate(req.body);
      if (isInvalid(parsed)) {
        return res.status(400).json({ success: false, error: parsed.error });
      }

      const updated = await updateLead(id, parsed.data);
      if (!updated) {
        return res.status(404).json({ success: false, error: "Lead not found." });
      }

      res.json({ success: true, lead: updated });
    } catch (err: any) {
      sendServerError(res, err);
    }
  });

  // AI Learning Assistant Advisor Endpoint (Gemini API Integration)
  app.post("/api/ai/chat", rateLimit(aiChatLimiter, "Bạn đã hỏi quá nhiều trong 1 giờ. Vui lòng thử lại sau."), async (req, res) => {
    try {
      const { prompt, studentAge, goal } = req.body ?? {};
      const tooLong = (v: unknown, max: number) => v !== undefined && (typeof v !== 'string' || v.length > max);
      if (typeof prompt !== 'string' || !prompt.trim() || tooLong(prompt, 1000) || tooLong(studentAge, 100) || tooLong(goal, 200)) {
        return res.status(400).json({ reply: "Câu hỏi không hợp lệ hoặc quá dài (tối đa 1000 ký tự)." });
      }
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        // Fallback intelligent response if key is missing or default placeholder
        return res.json({
          reply: `Based on a student interested in "${goal || 'technology & AI'}" (Age/Grade: ${studentAge || 'All ages'}), here is our recommended roadmap:\n\n1. **Foundations**: Start with IC3 Spark or Scratch Logic for visual problem solving.\n2. **Core Programming**: Advance into Python & Algorithm fundamentals (16 sessions).\n3. **Applied AI**: Master Prompt Engineering, ChatGPT tools, and Python AI automation.\n\nWould you like to schedule a free 1-on-1 assessment with our master teacher?`
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const systemInstruction = `You are TA TECH Academy's AI Academic Consultant. Your goal is to provide concise, friendly, encouraging advice for parents and students choosing Physics & IT/AI courses (Physics / Vật Lý, IC3 Spark, MOS, Python, Scratch, Algorithms, Applied AI). Keep answers clear and actionable. Recommend specific courses based on student age/goals.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `${systemInstruction}\n\nUser Question: ${prompt}\nStudent Context: Age/Grade = ${studentAge || 'Not specified'}, Goal = ${goal || 'Learn Physics/AI/IT'}`
      });

      res.json({ reply: response.text || "Thank you for your question! We recommend exploring our Physics & IT/AI Roadmap for maximum future readiness." });
    } catch (err: any) {
      console.error("Gemini API Error:", err);
      res.json({
        reply: "TA TECH Academy recommends starting with our Physics / Vật Lý roadmap, Primary/Middle School Scratch & Python, or Applied AI for Adults. Fill out our quick form for a personalized consultation!"
      });
    }
  });

  // Phục vụ thư mục hình ảnh tĩnh assets/images
  app.use('/assets/images', express.static(path.join(process.cwd(), 'assets/images')));
  app.use('/assets', express.static(path.join(process.cwd(), 'assets')));

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TA TECH Academy Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
