import express from "express";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import { applyPageMeta, buildSitemap, getPageMeta, matchRoute } from "./src/lib/seo";
import { academyStore } from "./server/academy";

dotenv.config();

import nodemailer from "nodemailer";
import {
  generateLeadsCsv, 
  getAllBookings,

  updateBookingStatus,
  findUserByEmail,
  findUserById,
  verifyPassword
} from "./server/db";

const JWT_SECRET = process.env.JWT_SECRET || "ta_tech_academy_jwt_secret_key_2026";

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
    const expectedSignature = crypto.createHmac('sha256', JWT_SECRET).update(data).digest('base64url');
    if (signature !== expectedSignature) return null;
    const payload: TokenPayload = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8'));
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

// Middleware xác thực và phân quyền truy cập
function requireAuth(allowedRoles?: string[]) {
  return (req: any, res: any, next: any) => {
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
  const PORT = Number(process.env.PORT || 3000);
  const host = process.env.HOST || "0.0.0.0";

  const academy = await academyStore();
  app.use(express.json({ limit: "2mb" }));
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
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, error: "Vui lòng nhập đầy đủ Email và Mật khẩu." });
      }

      const existing = await findUserByEmail(email);
      const user = existing && verifyPassword(password, existing.passwordHash) ? existing : academy.authenticate(email,password);
      if (!user) {
        return res.status(401).json({ success: false, error: "Email hoặc mật khẩu không chính xác." });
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

function notifyRegistrationEmail(lead: { name: string; phone: string; email?: string; grade?: string; desiredCourse: string; notes?: string; seat: string }) {
  const cleanPhone = lead.phone.replace(/[^0-9]/g, "");
  const details = [
    "Họ tên: " + lead.name,
    "Số điện thoại: " + lead.phone,
    "Email: " + (lead.email || "Chưa cung cấp"),
    "Khối lớp / Đối tượng: " + (lead.grade || "Mọi độ tuổi"),
    "Lớp hoặc nhu cầu: " + lead.desiredCourse,
    "Trạng thái chỗ: " + ({HELD:"Giữ chỗ", WAIT:"Danh sách chờ"}[lead.seat] ?? "Yêu cầu tư vấn"),
    "Kết quả Test đầu vào / Ghi chú: " + (lead.notes || "Không có"),
    "Chat Zalo ngay: https://zalo.me/" + cleanPhone,
  ].join("\n");
  void sendGmailNotification("[TA Tech Academy] Đăng ký mới - " + lead.name, details);
}

// Helper function to send instant Gmail notification to Teacher
async function sendGmailNotification(subject: string, textContent: string) {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const receiver = process.env.NOTIFICATION_RECEIVER_EMAIL || "cipcola2@gmail.com";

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
  app.post("/api/leads", async (req, res) => {
    try {
      const { name, phone, email, grade, desiredCourse, notes, source } = req.body;
      
      if (!name || !phone || !desiredCourse) {
        return res.status(400).json({ success: false, error: "Name, phone, and desired course are required." });
      }

      const {lead:newLead,created} = academy.register(req.body);
      if (!created) return res.json({success:true,lead:{id:newLead.id,seat:newLead.seat}});
      // Tự động gửi tin nhắn báo về điện thoại Thầy ngay lập tức qua Telegram Bot & Gmail
      sendTelegramBotNotification(newLead).catch(e => console.error("Notification trigger error:", e));

      notifyRegistrationEmail(newLead);

      res.status(201).json({
        success: true,
        message: "Registration received successfully! Our academic advisor will contact you within 15 minutes.",
        lead: { id: newLead.id, seat:newLead.seat },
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
  app.post("/api/bookings", (req,res) => {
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
    app.get('/sitemap.xml', (_req, res) => {
      res.type('application/xml').send(buildSitemap());
    });
    app.use(express.static(distPath));
    // Route có SEO riêng: chèn title/meta/JSON-LD và nội dung chữ vào HTML (đọc được khi chưa chạy JS).
    app.get('*', (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      const key = matchRoute(req.path);
      if (!key) return res.sendFile(indexPath);
      try {
        res.type('html').send(applyPageMeta(fs.readFileSync(indexPath, 'utf8'), getPageMeta(key)));
      } catch {
        res.sendFile(indexPath);
      }
    });
  }

  app.listen(PORT, host, () => {
    console.log(`TA TECH Academy Server running on http://${host}:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
