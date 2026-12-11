import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import crypto from 'crypto';
import { hashPassword, checkPasswordStrength } from './password';

export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  passwordHash: string;
  avatarUrl?: string;
  phone?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email?: string;
  grade?: string;
  desiredCourse: string;
  notes?: string;
  source: 'FORM' | 'ZALO' | 'LANDING';
  status: 'NEW' | 'CONTACTED' | 'CONVERTED';
  createdAt: string;
  updatedAt?: string;
}

export interface Booking {
  id: string;
  name: string;
  phone: string;
  email?: string;
  grade?: string;
  desiredCourse: string;
  bookingDate: string; // YYYY-MM-DD
  timeSlot: string;    // e.g. "09:00 - 10:30"
  format: 'ONLINE' | 'OFFLINE';
  notes?: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  updatedAt?: string;
}

const INITIAL_SEEDS: Lead[] = [
  {
    id: "lead-101",
    name: "Nguyen Van An",
    phone: "0912345678",
    email: "an.nguyen@gmail.com",
    grade: "Grade 7 (Secondary)",
    desiredCourse: "Middle School Programming Roadmap (Python & Scratch)",
    notes: "Phụ huynh tìm lớp cuối tuần cho con định hướng lập trình & robotics.",
    source: "FORM",
    status: "NEW",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: "lead-102",
    name: "Tran Thi Mai",
    phone: "0987654321",
    email: "mai.tran@office.com",
    grade: "Working Professional",
    desiredCourse: "Applied AI & Prompt Engineering for Productivity",
    notes: "Muốn học gói đào tạo AI ứng dụng cho khối văn phòng buổi tối.",
    source: "ZALO",
    status: "CONTACTED",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: "lead-103",
    name: "Le Hoang Nam",
    phone: "0901122334",
    email: "nam.le@student.edu.vn",
    grade: "University Senior",
    desiredCourse: "MOS Certification (Word, Excel, PowerPoint)",
    notes: "Cần chứng chỉ tin học quốc tế chuẩn bị nộp hồ sơ tốt nghiệp.",
    source: "FORM",
    status: "CONVERTED",
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];

// Đường dẫn file lưu trữ cục bộ đảm bảo an toàn dữ liệu
const DATA_DIR = path.join(process.cwd(), 'data');
const LEADS_FILE = path.join(DATA_DIR, 'leads.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

/**
 * Khoá ghi theo file trong 1 process: các thao tác đọc → sửa → ghi cùng file chạy tuần tự,
 * tránh 2 request đồng thời ghi đè mất dữ liệu của nhau.
 * Lưu ý: chỉ an toàn khi chạy 1 process (PM2 instances = 1) ở chế độ File Storage.
 */
const fileLocks = new Map<string, Promise<unknown>>();
function withFileLock<T>(file: string, task: () => Promise<T>): Promise<T> {
  const previous = fileLocks.get(file) ?? Promise.resolve();
  const run = previous.catch(() => undefined).then(task);
  fileLocks.set(file, run.catch(() => undefined));
  return run;
}

/** Ghi atomic: ghi file tạm rồi rename (không bao giờ để lại file JSON ghi dở). */
async function writeJsonAtomic(file: string, data: unknown, mode = 0o644): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${file}.tmp.${crypto.randomUUID()}`;
  await fs.writeFile(tempFile, JSON.stringify(data, null, 2), { encoding: 'utf-8', mode });
  await fs.rename(tempFile, file);
}

/**
 * Tài khoản khởi tạo: KHÔNG hardcode mật khẩu. Chỉ tạo admin khi có ADMIN_EMAIL + ADMIN_PASSWORD trong .env.
 */
function buildSeedUsersFromEnv(): User[] {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn("⚠️ [AUTH] Chưa có tài khoản nào. Đặt ADMIN_EMAIL + ADMIN_PASSWORD trong .env hoặc chạy `npm run set-password -- <email> --create`.");
    return [];
  }
  const weak = checkPasswordStrength(password);
  if (weak) {
    console.error(`❌ [AUTH] ADMIN_PASSWORD không đạt yêu cầu: ${weak} Bỏ qua tạo admin.`);
    return [];
  }
  return [{
    id: `user-admin-${crypto.randomUUID()}`,
    email,
    name: process.env.ADMIN_NAME?.trim() || "Quản trị viên",
    role: "ADMIN",
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString()
  }];
}

// Khởi tạo Prisma Client an toàn (nếu đã cài đặt và có DATABASE_URL)
let prismaInstance: any = null;

async function getPrismaClient() {
  if (prismaInstance !== null) return prismaInstance;

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || databaseUrl.trim() === '' || databaseUrl.includes('MY_DATABASE_URL')) {
    return null;
  }

  try {
    // Dynamic import to prevent crash if @prisma/client is not yet generated
    const { PrismaClient } = await import('@prisma/client');
    prismaInstance = new PrismaClient();
    // Test connection
    await prismaInstance.$connect();
    console.log("✅ [DB] Đã kết nối thành công tới PostgreSQL Database qua Prisma!");
    return prismaInstance;
  } catch (error) {
    console.warn("⚠️ [DB] Chưa thể kết nối PostgreSQL. Tự động chuyển sang chế độ File Storage bền vững (data/leads.json). Chi tiết:", (error as Error).message);
    prismaInstance = null;
    return null;
  }
}

/**
 * Đảm bảo thư mục data và file leads.json luôn tồn tại và có dữ liệu khởi tạo
 */
async function ensureFileStorage(): Promise<Lead[]> {
  try {
    if (!fsSync.existsSync(DATA_DIR)) {
      await fs.mkdir(DATA_DIR, { recursive: true });
    }

    if (!fsSync.existsSync(LEADS_FILE)) {
      await fs.writeFile(LEADS_FILE, JSON.stringify(INITIAL_SEEDS, null, 2), 'utf-8');
      return INITIAL_SEEDS;
    }

    const content = await fs.readFile(LEADS_FILE, 'utf-8');
    if (!content.trim()) {
      await fs.writeFile(LEADS_FILE, JSON.stringify(INITIAL_SEEDS, null, 2), 'utf-8');
      return INITIAL_SEEDS;
    }

    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : INITIAL_SEEDS;
  } catch (err) {
    console.error("Lỗi khi đọc file leads.json, dùng dữ liệu khởi tạo:", err);
    return INITIAL_SEEDS;
  }
}

/**
 * Ghi danh sách Leads vào file an toàn (Atomic Write)
 */
async function saveLeadsToFile(leads: Lead[]): Promise<void> {
  await writeJsonAtomic(LEADS_FILE, leads);
}

/**
 * Lấy toàn bộ danh sách Lead
 */
export async function getAllLeads(): Promise<Lead[]> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const dbLeads = await prisma.lead.findMany({
        orderBy: { createdAt: 'desc' }
      });
      return dbLeads.map((l: any) => ({
        id: l.id,
        name: l.name,
        phone: l.phone,
        email: l.email || undefined,
        grade: l.grade || undefined,
        desiredCourse: l.desiredCourse,
        notes: l.notes || undefined,
        source: l.source as any,
        status: l.status as any,
        createdAt: l.createdAt instanceof Date ? l.createdAt.toISOString() : l.createdAt,
        updatedAt: l.updatedAt instanceof Date ? l.updatedAt.toISOString() : l.updatedAt
      }));
    } catch (err) {
      console.warn("Lỗi truy vấn Prisma, fallback về file:", err);
    }
  }

  // Fallback sang File Storage
  return await ensureFileStorage();
}

/**
 * Tạo Lead mới và lưu trữ bền vững vĩnh viễn
 */
export async function createLead(leadData: Omit<Lead, 'id' | 'createdAt' | 'status'>): Promise<Lead> {
  const newLead: Lead = {
    id: `lead-${crypto.randomUUID()}`,
    name: leadData.name,
    phone: leadData.phone,
    email: leadData.email || '',
    grade: leadData.grade || 'General',
    desiredCourse: leadData.desiredCourse,
    notes: leadData.notes || '',
    source: leadData.source || 'FORM',
    status: 'NEW',
    createdAt: new Date().toISOString()
  };

  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const created = await prisma.lead.create({
        data: {
          id: newLead.id,
          name: newLead.name,
          phone: newLead.phone,
          email: newLead.email,
          grade: newLead.grade,
          desiredCourse: newLead.desiredCourse,
          notes: newLead.notes,
          source: newLead.source,
          status: newLead.status
        }
      });
      return {
        ...newLead,
        id: created.id,
        createdAt: created.createdAt instanceof Date ? created.createdAt.toISOString() : newLead.createdAt
      };
    } catch (err) {
      console.warn("Lỗi tạo lead trong Prisma, fallback về ghi file:", err);
    }
  }

  // Ghi vào file storage bền vững
  return withFileLock(LEADS_FILE, async () => {
    const currentLeads = await ensureFileStorage();
    currentLeads.unshift(newLead);
    await saveLeadsToFile(currentLeads);
    return newLead;
  });
}

/**
 * Cập nhật trạng thái và ghi chú của Lead
 */
export async function updateLead(id: string, updates: { status?: Lead['status']; notes?: string }): Promise<Lead | null> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const updated = await prisma.lead.update({
        where: { id },
        data: {
          ...(updates.status ? { status: updates.status } : {}),
          ...(updates.notes !== undefined ? { notes: updates.notes } : {})
        }
      });
      return {
        id: updated.id,
        name: updated.name,
        phone: updated.phone,
        email: updated.email || undefined,
        grade: updated.grade || undefined,
        desiredCourse: updated.desiredCourse,
        notes: updated.notes || undefined,
        source: updated.source as any,
        status: updated.status as any,
        createdAt: updated.createdAt instanceof Date ? updated.createdAt.toISOString() : updated.createdAt,
        updatedAt: updated.updatedAt instanceof Date ? updated.updatedAt.toISOString() : undefined
      };
    } catch (err) {
      console.warn("Lỗi update Prisma, fallback về file:", err);
    }
  }

  return withFileLock(LEADS_FILE, async () => {
    const currentLeads = await ensureFileStorage();
    const leadIndex = currentLeads.findIndex(l => l.id === id);
    if (leadIndex === -1) return null;

    if (updates.status) currentLeads[leadIndex].status = updates.status;
    if (updates.notes !== undefined) currentLeads[leadIndex].notes = updates.notes;
    currentLeads[leadIndex].updatedAt = new Date().toISOString();

    await saveLeadsToFile(currentLeads);
    return currentLeads[leadIndex];
  });
}

/**
 * Xuất dữ liệu Leads dạng CSV chuẩn UTF-8 (có BOM hiển thị tiếng Việt chuẩn trong Excel)
 */
export async function generateLeadsCsv(): Promise<string> {
  const leads = await getAllLeads();
  
  const headers = ["Mã Lead", "Họ và Tên", "Số Điện Thoại", "Email", "Khối Lớp / Đối Tượng", "Khóa Học Đăng Ký", "Nguồn", "Trạng Thái", "Ghi Chú", "Thời Gian Tạo"];
  
  // Chống CSV/Formula injection: ô bắt đầu bằng = + - @ (hoặc tab/CR) bị Excel coi là công thức
  // → thêm dấu ' phía trước để Excel hiển thị như văn bản.
  const escapeCsv = (str?: string) => {
    if (!str) return '""';
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const rows = leads.map(l => [
    escapeCsv(l.id),
    escapeCsv(l.name),
    escapeCsv(l.phone),
    escapeCsv(l.email),
    escapeCsv(l.grade),
    escapeCsv(l.desiredCourse),
    escapeCsv(l.source),
    escapeCsv(l.status),
    escapeCsv(l.notes),
    escapeCsv(new Date(l.createdAt).toLocaleString('vi-VN'))
  ].join(','));

  // \uFEFF là Byte Order Mark (BOM) để Microsoft Excel nhận diện mã hóa UTF-8 tiếng Việt
  return '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
}

async function saveUsersToFile(users: User[]): Promise<void> {
  await writeJsonAtomic(USERS_FILE, users, 0o600);
}

/**
 * Đọc users.json. Nếu chưa có (hoặc rỗng) → tạo admin từ .env (nếu được cấu hình).
 * Lỗi đọc/parse → trả về [] (fail closed: không ai đăng nhập được, thay vì dùng tài khoản mặc định).
 */
async function ensureUsersStorage(): Promise<User[]> {
  try {
    let parsed: unknown = [];
    if (fsSync.existsSync(USERS_FILE)) {
      const content = await fs.readFile(USERS_FILE, 'utf-8');
      parsed = content.trim() ? JSON.parse(content) : [];
    }
    if (!Array.isArray(parsed)) {
      console.error("❌ [AUTH] users.json không phải mảng JSON – từ chối mọi đăng nhập từ file.");
      return [];
    }
    if (parsed.length === 0) {
      const seeds = buildSeedUsersFromEnv();
      if (seeds.length > 0) await saveUsersToFile(seeds);
      return seeds;
    }
    return parsed as User[];
  } catch (err) {
    console.error("❌ [AUTH] Lỗi đọc users.json – từ chối mọi đăng nhập từ file:", err);
    return [];
  }
}

function mapDbUser(dbUser: any): User {
  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role as UserRole,
    passwordHash: dbUser.passwordHash,
    avatarUrl: dbUser.avatarUrl || undefined,
    phone: dbUser.phone || undefined,
    createdAt: dbUser.createdAt instanceof Date ? dbUser.createdAt.toISOString() : dbUser.createdAt
  };
}

/**
 * Khi PostgreSQL đang hoạt động, bảng users là nguồn duy nhất.
 * Chỉ dùng users.json nếu: không có DB, hoặc bảng users trong DB còn trống (chưa migrate tài khoản).
 * Lỗi truy vấn DB → ném lỗi (500), không âm thầm chuyển sang file.
 */
async function findUser(where: { email: string } | { id: string }): Promise<User | null> {
  const prisma = await getPrismaClient();
  if (prisma) {
    const dbUser = await prisma.user.findUnique({ where });
    if (dbUser) return mapDbUser(dbUser);
    const dbUserCount: number = await prisma.user.count();
    if (dbUserCount > 0) return null;
  }

  const users = await ensureUsersStorage();
  if ('email' in where) return users.find(u => u.email.toLowerCase() === where.email) || null;
  return users.find(u => u.id === where.id) || null;
}

/**
 * Tìm kiếm người dùng bằng email (cho luồng đăng nhập)
 */
export async function findUserByEmail(email: string): Promise<User | null> {
  if (typeof email !== 'string') return null;
  return findUser({ email: email.trim().toLowerCase() });
}

/**
 * Tìm kiếm người dùng bằng ID
 */
export async function findUserById(id: string): Promise<User | null> {
  if (typeof id !== 'string') return null;
  return findUser({ id });
}

/**
 * Cập nhật hash mật khẩu (dùng khi nâng cấp hash cũ hoặc đặt lại mật khẩu).
 * Trả về true nếu tìm thấy user để cập nhật.
 */
export async function updateUserPasswordHash(id: string, passwordHash: string): Promise<boolean> {
  const prisma = await getPrismaClient();
  if (prisma) {
    const existing = await prisma.user.findUnique({ where: { id } });
    if (existing) {
      await prisma.user.update({ where: { id }, data: { passwordHash } });
      return true;
    }
  }

  return withFileLock(USERS_FILE, async () => {
    const users = await ensureUsersStorage();
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return false;
    users[idx] = { ...users[idx], passwordHash, updatedAt: new Date().toISOString() };
    await saveUsersToFile(users);
    return true;
  });
}

/**
 * Tạo tài khoản mới (dùng cho script set-password). Ghi vào DB nếu có, ngược lại ghi users.json.
 */
export async function createUser(data: { email: string; name: string; role: UserRole; passwordHash: string }): Promise<User> {
  const email = data.email.trim().toLowerCase();
  const prisma = await getPrismaClient();
  if (prisma) {
    const dbUser = await prisma.user.create({ data: { ...data, email } });
    return mapDbUser(dbUser);
  }

  return withFileLock(USERS_FILE, async () => {
    const users = await ensureUsersStorage();
    if (users.some(u => u.email.toLowerCase() === email)) {
      throw new Error(`Email ${email} đã tồn tại.`);
    }
    const user: User = { id: `user-${crypto.randomUUID()}`, ...data, email, createdAt: new Date().toISOString() };
    await saveUsersToFile([...users, user]);
    return user;
  });
}

/**
 * Lấy danh sách toàn bộ người dùng
 */
export async function getAllUsers(): Promise<Omit<User, 'passwordHash'>[]> {
  const users = await ensureUsersStorage();
  return users.map(({ passwordHash, ...safeUser }) => safeUser);
}

/**
 * Đảm bảo file bookings.json luôn tồn tại
 */
async function ensureBookingsStorage(): Promise<Booking[]> {
  try {
    if (!fsSync.existsSync(DATA_DIR)) {
      await fs.mkdir(DATA_DIR, { recursive: true });
    }

    if (!fsSync.existsSync(BOOKINGS_FILE)) {
      await fs.writeFile(BOOKINGS_FILE, JSON.stringify([], null, 2), 'utf-8');
      return [];
    }

    const content = await fs.readFile(BOOKINGS_FILE, 'utf-8');
    if (!content.trim()) return [];
    return JSON.parse(content);
  } catch (err) {
    console.error("Lỗi khi đọc file bookings.json:", err);
    return [];
  }
}

/**
 * Ghi danh sách Bookings vào file an toàn
 */
async function saveBookingsToFile(bookings: Booking[]): Promise<void> {
  await writeJsonAtomic(BOOKINGS_FILE, bookings);
}

/**
 * Lấy toàn bộ danh sách Lịch hẹn Đánh giá Năng lực
 */
export async function getAllBookings(): Promise<Booking[]> {
  return await ensureBookingsStorage();
}

/**
 * Tạo lịch hẹn đánh giá năng lực mới
 */
export async function createBooking(data: Omit<Booking, 'id' | 'createdAt' | 'status'>): Promise<Booking> {
  const newBooking: Booking = {
    id: `book-${crypto.randomUUID()}`,
    name: data.name,
    phone: data.phone,
    email: data.email || '',
    grade: data.grade || 'General',
    desiredCourse: data.desiredCourse,
    bookingDate: data.bookingDate,
    timeSlot: data.timeSlot,
    format: data.format || 'ONLINE',
    notes: data.notes || '',
    status: 'PENDING',
    createdAt: new Date().toISOString()
  };

  return withFileLock(BOOKINGS_FILE, async () => {
    const currentBookings = await ensureBookingsStorage();
    currentBookings.unshift(newBooking);
    await saveBookingsToFile(currentBookings);
    return newBooking;
  });
}

/**
 * Cập nhật trạng thái Lịch hẹn
 */
export async function updateBookingStatus(id: string, status: Booking['status'] | undefined, notes?: string): Promise<Booking | null> {
  return withFileLock(BOOKINGS_FILE, async () => {
    const currentBookings = await ensureBookingsStorage();
    const index = currentBookings.findIndex(b => b.id === id);
    if (index === -1) return null;

    if (status) currentBookings[index].status = status;
    if (notes !== undefined) currentBookings[index].notes = notes;
    currentBookings[index].updatedAt = new Date().toISOString();

    await saveBookingsToFile(currentBookings);
    return currentBookings[index];
  });
}
