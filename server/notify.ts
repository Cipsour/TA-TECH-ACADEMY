import nodemailer from "nodemailer";
import { z } from "zod";

/** Hồ sơ đã lưu vào CRM, chỉ gồm các trường cần cho email báo thầy. */
export interface RegistrationNotice {
  id: string;
  name: string;
  phone: string;
  email?: string;
  grade?: string;
  desiredCourse: string;
  notes?: string;
  seat: string;
}

export interface MailMessage {
  from: string;
  to: string[];
  subject: string;
  text: string;
}

export interface Mailer {
  sendMail(message: MailMessage): Promise<{ accepted?: unknown[] }>;
}

export type MailerFactory = (auth: { user: string; pass: string }) => Mailer;

export type EmailConfig =
  | { ok: true; user: string; pass: string; receivers: string[] }
  | { ok: false; problems: string[] };

/** "sent" nghĩa là máy chủ Gmail đã nhận thư, chưa khẳng định thư nằm trong hộp thư đến. */
export type EmailResult = "sent" | "skipped" | "failed";

const emailAddress = z.string().email();

/** Đọc cấu hình. Chỉ nêu TÊN biến có vấn đề, không bao giờ nêu giá trị. */
export function readEmailConfig(env: NodeJS.ProcessEnv): EmailConfig {
  const user = (env.GMAIL_USER ?? "").trim();
  const pass = (env.GMAIL_APP_PASSWORD ?? "").trim();
  const receivers = (env.NOTIFICATION_RECEIVER_EMAIL ?? "")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
  const problems: string[] = [];
  if (!user) problems.push("thiếu GMAIL_USER");
  if (!pass) problems.push("thiếu GMAIL_APP_PASSWORD");
  if (!receivers.length) problems.push("thiếu NOTIFICATION_RECEIVER_EMAIL");
  else if (receivers.some((address) => !emailAddress.safeParse(address).success))
    problems.push("NOTIFICATION_RECEIVER_EMAIL sai định dạng");
  return problems.length ? { ok: false, problems } : { ok: true, user, pass, receivers };
}

export function describeEmailConfig(env: NodeJS.ProcessEnv): string {
  const config = readEmailConfig(env);
  return config.ok === true
    ? "[EMAIL] Đã đủ cấu hình thông báo đăng ký (chưa kiểm tra đăng nhập Gmail)."
    : "[EMAIL] Thông báo đăng ký đang TẮT: " + config.problems.join(", ") + ".";
}

const seatLabels: Record<string, string> = { HELD: "Giữ chỗ", WAIT: "Danh sách chờ" };

export function buildRegistrationEmail(lead: RegistrationNotice): Pick<MailMessage, "subject" | "text"> {
  return {
    // Tên do người lạ nhập: gộp xuống dòng/ký tự điều khiển để không chèn được header.
    subject: "[TA Tech Academy] Đăng ký mới - " + lead.name.replace(/[\s\p{Cc}]+/gu, " ").trim(),
    text: [
      "Họ tên: " + lead.name,
      "Số điện thoại: " + lead.phone,
      "Email: " + (lead.email || "Chưa cung cấp"),
      "Khối lớp / Đối tượng: " + (lead.grade || "Chưa cung cấp"),
      "Lớp hoặc nhu cầu: " + lead.desiredCourse,
      "Trạng thái chỗ: " + (seatLabels[lead.seat] ?? "Yêu cầu tư vấn"),
      "Kết quả Test đầu vào / Ghi chú: " + (lead.notes || "Không có"),
      "Chat Zalo ngay: https://zalo.me/" + lead.phone.replace(/[^0-9]/g, ""),
    ].join("\n"),
  };
}

const gmailMailer: MailerFactory = (auth) =>
  nodemailer.createTransport({
    service: "gmail",
    auth,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });

function errorCode(error: unknown): string {
  const code = typeof error === "object" && error !== null ? (error as { code?: unknown }).code : undefined;
  return typeof code === "string" ? code : "UNKNOWN";
}

/**
 * Báo thầy có đăng ký mới. Không bao giờ ném lỗi: hồ sơ đã nằm trong CRM nên lỗi email
 * không được làm hỏng đăng ký của phụ huynh. Log chỉ có mã hồ sơ, không có dữ liệu cá nhân.
 */
export async function notifyRegistrationEmail(
  lead: RegistrationNotice,
  env: NodeJS.ProcessEnv = process.env,
  createMailer: MailerFactory = gmailMailer,
): Promise<EmailResult> {
  const config = readEmailConfig(env);
  if (config.ok === false) {
    console.warn(`[EMAIL] Bỏ qua hồ sơ ${lead.id}: ${config.problems.join(", ")}.`);
    return "skipped";
  }
  try {
    const info = await createMailer({ user: config.user, pass: config.pass }).sendMail({
      from: `"TA Tech Academy" <${config.user}>`,
      to: config.receivers,
      ...buildRegistrationEmail(lead),
    });
    if (!info.accepted?.length) {
      console.error(`[EMAIL] Hồ sơ ${lead.id}: máy chủ không chấp nhận người nhận nào.`);
      return "failed";
    }
    console.log(`[EMAIL] Hồ sơ ${lead.id}: Gmail đã nhận thư để chuyển.`);
    return "sent";
  } catch (error) {
    // Thông điệp gốc của SMTP có thể chứa địa chỉ email nên chỉ ghi mã lỗi (vd. EAUTH, ETIMEDOUT).
    console.error(`[EMAIL] Hồ sơ ${lead.id}: gửi thất bại (${errorCode(error)}).`);
    return "failed";
  }
}
