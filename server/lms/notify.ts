import nodemailer from 'nodemailer';
import type { Booking, Lead } from '../db';

export interface SubmissionNotice {
  studentName: string;
  className: string;
  assignmentTitle: string;
  attempt: number;
  isLate: boolean;
}

export function escapeHtml(value: string): string {
  const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return value.replace(/[&<>"']/g, (c) => map[c] ?? c);
}

/** parse_mode "Markdown" (bản cũ) của Telegram chỉ có 4 ký tự đặc biệt. */
export function escapeTelegram(value: string): string {
  return value.replace(/[_*`[]/g, '\\$&');
}

const vnTime = () => new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
const configured = (value: string | undefined) => (value && !value.startsWith('your_') ? value : '');

async function sendTelegram(text: string): Promise<void> {
  const token = configured(process.env.TELEGRAM_BOT_TOKEN);
  const chatId = configured(process.env.TELEGRAM_CHAT_ID);
  if (!token || !chatId) return;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Telegram trả về HTTP ${res.status}`);
}

async function sendGmail(subject: string, html: string): Promise<void> {
  const user = configured(process.env.GMAIL_USER);
  const pass = configured(process.env.GMAIL_APP_PASSWORD);
  if (!user || !pass) return;
  await nodemailer.createTransport({ service: 'gmail', auth: { user, pass } }).sendMail({
    from: `"TA TECH ACADEMY" <${user}>`,
    to: process.env.NOTIFICATION_RECEIVER_EMAIL || user,
    subject: subject.replace(/\s+/g, ' '),
    html,
  });
}

interface Message {
  icon: string;
  title: string;
  subject: string;
  rows: [label: string, value: string][];
  phone?: string;
}

/** Gửi nền: không chặn response, lỗi chỉ ghi log. */
function send({ icon, title, subject, rows, phone }: Message): void {
  const all: [string, string][] = [...rows, ['⏱ Thời gian', vnTime()]];
  const zalo = phone ? `https://zalo.me/${phone.replace(/\D/g, '')}` : '';
  const text = [
    `${icon} *${title}*`,
    '',
    ...all.map(([label, value]) => `*${label}:* ${escapeTelegram(value)}`),
    ...(zalo ? ['', `👉 *Nhắn Zalo:* ${zalo}`] : []),
  ].join('\n');
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #0f172a; color: #ffffff; border-radius: 12px;">
      <h2 style="color: #38bdf8;">${icon} ${title}</h2>
      <hr style="border-color: #334155;" />
      ${all.map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>`).join('\n')}
      ${zalo ? `<a href="${zalo}" style="background-color: #0284c7; color: white; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">👉 Nhắn Zalo</a>` : ''}
    </div>`;
  const log = (channel: string) => (err: unknown) => console.error(`[THÔNG BÁO] ${channel}:`, err instanceof Error ? err.message : err);
  sendTelegram(text).catch(log('Telegram'));
  sendGmail(`${icon} [TA TECH ACADEMY] ${subject}`, html).catch(log('Gmail'));
}

export function notifyLead(lead: Lead): void {
  send({
    icon: '🔔',
    title: 'THÔNG BÁO HỌC VIÊN ĐĂNG KÝ MỚI',
    subject: `Đăng ký mới từ ${lead.name} (${lead.phone})`,
    phone: lead.phone,
    rows: [
      ['👤 Họ tên', lead.name],
      ['📞 SĐT', lead.phone],
      ['📧 Email', lead.email || 'Chưa cung cấp'],
      ['🏫 Khối lớp', lead.grade || 'Chưa cung cấp'],
      ['📚 Khóa học', lead.desiredCourse],
      ['📝 Ghi chú', lead.notes || 'Không có'],
    ],
  });
}

export function notifyBooking(b: Booking): void {
  send({
    icon: '📅',
    title: 'LỊCH HẸN ĐÁNH GIÁ NĂNG LỰC 1-1 MỚI',
    subject: `Lịch hẹn từ ${b.name} (${b.bookingDate} ${b.timeSlot})`,
    phone: b.phone,
    rows: [
      ['👤 Phụ huynh/Học viên', b.name],
      ['📞 SĐT', b.phone],
      ['📧 Email', b.email || 'Chưa cung cấp'],
      ['🏫 Khối lớp', b.grade || 'Chưa cung cấp'],
      ['📚 Khóa học quan tâm', b.desiredCourse],
      ['🗓 Ngày hẹn', b.bookingDate],
      ['⏰ Khung giờ', b.timeSlot],
      ['📍 Hình thức', b.format === 'ONLINE' ? 'Online qua Google Meet' : 'Trực tiếp'],
      ['📝 Ghi chú', b.notes || 'Không có'],
    ],
  });
}

export function notifySubmission(s: SubmissionNotice): void {
  send({
    icon: '📥',
    title: 'HỌC VIÊN NỘP BÀI',
    subject: `${s.studentName} nộp bài: ${s.assignmentTitle}`,
    rows: [
      ['👤 Học viên', s.studentName],
      ['🏫 Lớp', s.className],
      ['📚 Bài tập', s.assignmentTitle],
      ['🔁 Lần nộp', `${s.attempt}${s.isLate ? ' (nộp trễ)' : ''}`],
    ],
  });
}
