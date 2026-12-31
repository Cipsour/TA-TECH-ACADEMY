import crypto from 'crypto';
import path from 'path';
import { HttpError } from './lms/http';
import { createQueue, readRecords, writeRecords } from './lms/jsonFile';
import { generateTemporaryPassword, hashPassword, isLegacyHash, verifyAgainstDummy, verifyPassword } from './lms/password';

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
  /** Thầy đã khóa. Lưu ở account-locks.json, gắn vào khi đọc; không nằm trong users.json hay PostgreSQL. */
  lockedAt?: string;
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

/** 3 lead giả để thử CRM khi dev; production không bao giờ tạo. */
const demoLeads = (): Lead[] => [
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

/** Thư mục dữ liệu; đọc env mỗi lần gọi để test dùng thư mục tạm. */
export function dataDir(): string {
  return path.resolve(process.env.DATA_DIR || 'data');
}

const isProduction = () => process.env.NODE_ENV === 'production';

/* ------------------------------ Lưu file JSON ------------------------------ */

interface RecordFile<T> {
  read(): Promise<T[]>;
  mutate<R>(fn: (records: T[]) => R | Promise<R>): Promise<R>;
}

/** Bảng dữ liệu trong 1 file; mọi thao tác ghi (kể cả tạo dữ liệu mẫu) đi qua hàng đợi. */
function recordFile<T extends { id: string }>(name: string, seed: () => T[] | Promise<T[]>, seedWhenEmpty = false): RecordFile<T> {
  const enqueue = createQueue();
  const file = () => path.join(dataDir(), name);
  const existing = async () => {
    const records = await readRecords<T>(file());
    return records && seedWhenEmpty && records.length === 0 ? null : records;
  };
  const loadOrSeed = async () => {
    const records = await existing();
    if (records) return records;
    const seeds = await seed();
    if (seeds.length > 0) await writeRecords(file(), seeds);
    return seeds;
  };
  return {
    read: async () => (await existing()) ?? enqueue(loadOrSeed),
    mutate: (fn) =>
      enqueue(async () => {
        const records = await loadOrSeed();
        const before = JSON.stringify(records);
        const result = await fn(records);
        if (JSON.stringify(records) !== before) await writeRecords(file(), records);
        return result;
      }),
  };
}

/** Production: chỉ tạo admin khi có ADMIN_PASSWORD, không tạo học viên mẫu. */
async function seedUsers(): Promise<User[]> {
  const users: User[] = [];
  const createdAt = new Date().toISOString();
  const adminPassword = process.env.ADMIN_PASSWORD || (isProduction() ? '' : 'Admin@123456');
  if (adminPassword) {
    users.push({
      id: 'user-admin-01',
      email: 'admin@tuananhtinhoc.info.vn',
      name: 'Thầy Tuấn Anh (Admin)',
      role: 'ADMIN',
      passwordHash: await hashPassword(adminPassword),
      createdAt,
    });
  }
  if (!isProduction()) {
    users.push({
      id: 'user-student-01',
      email: 'hocvien@tuananhtinhoc.info.vn',
      name: 'Nguyễn Minh Quân (Học viên)',
      role: 'STUDENT',
      passwordHash: await hashPassword(process.env.STUDENT_SEED_PASSWORD || 'Hocvien@123456'),
      createdAt,
    });
  }
  return users;
}

const leadFile = recordFile<Lead>('leads.json', () => (isProduction() ? [] : demoLeads()));
const userFile = recordFile<User>('users.json', seedUsers, true);
/**
 * Tài khoản bị khóa. Tách file riêng để dùng chung cho cả users.json lẫn PostgreSQL mà không phải thêm cột:
 * thêm cột rồi quên "prisma db push" thì mọi truy vấn tài khoản đều lỗi, không ai đăng nhập được.
 */
interface AccountLock { id: string; lockedAt: string }
const lockFile = recordFile<AccountLock>('account-locks.json', () => []);

const bookingFile = recordFile<Booking>('bookings.json', () => []);

/* ----------------------------- Prisma (tùy chọn) ----------------------------- */

interface DbUser {
  id: string; email: string; name: string; role: UserRole; passwordHash: string;
  avatarUrl: string | null; phone: string | null; createdAt: Date;
}
interface DbLead {
  id: string; name: string; phone: string; email: string | null; grade: string | null; desiredCourse: string;
  notes: string | null; source: Lead['source']; status: Lead['status']; createdAt: Date; updatedAt: Date;
}
/** Phần Prisma Client thực sự dùng; khai báo tay để vẫn build được khi chưa chạy prisma generate. */
interface PrismaLike {
  $connect(): Promise<void>;
  user: {
    findUnique(args: { where: { id: string } | { email: string } }): Promise<DbUser | null>;
    findMany(): Promise<DbUser[]>;
    create(args: { data: Omit<DbUser, 'createdAt' | 'avatarUrl'> }): Promise<DbUser>;
    updateMany(args: { where: { id: string; passwordHash?: string }; data: { passwordHash?: string; name?: string; email?: string; phone?: string | null } }): Promise<{ count: number }>;
  };
  lead: {
    findMany(args: { orderBy: { createdAt: 'desc' } }): Promise<DbLead[]>;
    create(args: { data: Omit<DbLead, 'createdAt' | 'updatedAt'> }): Promise<DbLead>;
    update(args: { where: { id: string }; data: { status?: Lead['status']; notes?: string } }): Promise<DbLead>;
  };
}

const PRISMA_RETRY_MS = 10_000;
let prismaClient: Promise<PrismaLike | null> | null = null;
let prismaRetryAt = 0;

async function connectPrisma(): Promise<PrismaLike | null> {
  try {
    const mod = (await import('@prisma/client')) as unknown as { PrismaClient: new () => PrismaLike };
    const client = new mod.PrismaClient();
    await client.$connect();
    console.log('✅ [DB] Đã kết nối PostgreSQL qua Prisma.');
    return client;
  } catch (err) {
    console.warn('⚠️ [DB] Chưa kết nối được PostgreSQL, dùng file JSON trong data/. Chi tiết:', err instanceof Error ? err.message : err);
    // Không thử lại ở mọi request: mỗi lần kết nối hỏng có thể mất vài giây
    prismaRetryAt = Date.now() + PRISMA_RETRY_MS;
    prismaClient = null;
    return null;
  }
}

function databaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return !!url && !url.includes('MY_DATABASE_URL') && !url.includes('your_password');
}

/** Có cấu hình database nhưng chưa kết nối được: không được kết luận "không có tài khoản" hay tạo tài khoản trùng trong file. */
const databaseDown = () => new HttpError(503, 'Chưa kết nối được cơ sở dữ liệu. Thử lại sau ít phút.');

async function getPrismaClient(): Promise<PrismaLike | null> {
  if (!databaseConfigured()) return null;
  if (!prismaClient) {
    if (Date.now() < prismaRetryAt) return null;
    prismaClient = connectPrisma();
  }
  return prismaClient;
}

function prismaCode(err: unknown): string {
  const code = typeof err === 'object' && err !== null ? (err as { code?: unknown }).code : undefined;
  return typeof code === 'string' ? code : '';
}
const DUPLICATE = 'P2002';
/** Đã có DATABASE_URL nhưng chưa chạy prisma db push. */
const TABLE_MISSING = 'P2021';

/* ----------------------------------- Lead ----------------------------------- */

const toLead = (l: DbLead): Lead => ({
  id: l.id,
  name: l.name,
  phone: l.phone,
  email: l.email || undefined,
  grade: l.grade || undefined,
  desiredCourse: l.desiredCourse,
  notes: l.notes || undefined,
  source: l.source,
  status: l.status,
  createdAt: l.createdAt.toISOString(),
  updatedAt: l.updatedAt.toISOString(),
});

export async function getAllLeads(): Promise<Lead[]> {
  const prisma = await getPrismaClient();
  if (!prisma) return leadFile.read();
  let dbLeads: Lead[] = [];
  try {
    dbLeads = (await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } })).map(toLead);
  } catch (err) {
    console.warn('[DB] Lỗi đọc lead từ Prisma, dùng file:', err);
  }
  // Gộp cả lead từng ghi tạm vào file lúc database lỗi, để không bị sót khách
  const known = new Set(dbLeads.map((l) => l.id));
  const fileLeads = (await leadFile.read()).filter((l) => !known.has(l.id));
  return [...dbLeads, ...fileLeads].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createLead(input: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Promise<Lead> {
  const lead = {
    id: `lead-${crypto.randomUUID()}`,
    name: input.name,
    phone: input.phone,
    email: input.email || '',
    grade: input.grade || '',
    desiredCourse: input.desiredCourse,
    notes: input.notes || '',
    source: input.source,
    status: 'NEW' as const,
  };
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      return toLead(await prisma.lead.create({ data: lead }));
    } catch (err) {
      console.warn('[DB] Lỗi tạo lead trong Prisma, ghi vào file:', err);
    }
  }
  const saved: Lead = { ...lead, createdAt: new Date().toISOString() };
  await leadFile.mutate((leads) => void leads.unshift(saved));
  return saved;
}

export async function updateLead(id: string, updates: { status?: Lead['status']; notes?: string }): Promise<Lead | null> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      return toLead(await prisma.lead.update({ where: { id }, data: updates }));
    } catch (err) {
      // P2025: không có trong database, có thể nằm trong file
      if (prismaCode(err) !== 'P2025') console.warn('[DB] Lỗi cập nhật lead trong Prisma, thử file:', err);
    }
  }
  return leadFile.mutate((leads) => {
    const lead = leads.find((l) => l.id === id);
    if (!lead) return null;
    if (updates.status) lead.status = updates.status;
    if (updates.notes !== undefined) lead.notes = updates.notes;
    lead.updatedAt = new Date().toISOString();
    return lead;
  });
}

/** Ô bắt đầu bằng = + - @ bị Excel hiểu là công thức: thêm dấu nháy đơn để thành chữ. */
function csvCell(value = ''): string {
  const safe = /^\s*[=+\-@]|^[\t\r\n]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** CSV UTF-8 có BOM để Excel hiện đúng tiếng Việt. */
export async function generateLeadsCsv(): Promise<string> {
  const headers = ['Mã Lead', 'Họ và Tên', 'Số Điện Thoại', 'Email', 'Khối Lớp / Đối Tượng', 'Khóa Học Đăng Ký', 'Nguồn', 'Trạng Thái', 'Ghi Chú', 'Thời Gian Tạo'];
  const rows = (await getAllLeads()).map((l) =>
    [l.id, l.name, l.phone, l.email, l.grade, l.desiredCourse, l.source, l.status, l.notes,
      new Date(l.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })].map(csvCell).join(','),
  );
  return '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
}

/* -------------------------------- Người dùng -------------------------------- */

/*
 * Khi có Prisma: tài khoản mới nằm trong PostgreSQL; tài khoản cũ trong users.json vẫn dùng được.
 * Mọi hàm bên dưới tìm theo cùng thứ tự: Prisma trước, file sau.
 */

const toUser = (u: DbUser): User => ({
  id: u.id,
  email: u.email,
  name: u.name,
  role: u.role,
  passwordHash: u.passwordHash,
  avatarUrl: u.avatarUrl || undefined,
  phone: u.phone || undefined,
  createdAt: u.createdAt.toISOString(),
});

async function findUser(where: { id: string } | { email: string }): Promise<User | null> {
  const user = await findStoredUser(where);
  if (!user) return null;
  const lock = (await lockFile.read()).find((l) => l.id === user.id);
  return lock ? { ...user, lockedAt: lock.lockedAt } : user;
}

async function findStoredUser(where: { id: string } | { email: string }): Promise<User | null> {
  const prisma = await getPrismaClient();
  let dbError: unknown = !prisma && databaseConfigured() ? databaseDown() : null;
  if (prisma) {
    try {
      const row = await prisma.user.findUnique({ where });
      if (row) return toUser(row);
    } catch (err) {
      if (prismaCode(err) !== TABLE_MISSING) dbError = err;
    }
  }
  const users = await userFile.read();
  const user = users.find((u) => ('id' in where ? u.id === where.id : u.email.toLowerCase() === where.email));
  // Database đang lỗi thì báo lỗi, không kết luận sai là "không có tài khoản"
  if (!user && dbError) throw dbError;
  return user ?? null;
}

export function findUserByEmail(email: string): Promise<User | null> {
  return findUser({ email: email.trim().toLowerCase() });
}

export function findUserById(id: string): Promise<User | null> {
  return findUser({ id });
}

export async function getAllUsers(): Promise<Omit<User, 'passwordHash'>[]> {
  const prisma = await getPrismaClient();
  if (!prisma && databaseConfigured()) throw databaseDown();
  let dbUsers: User[] = [];
  if (prisma) {
    try {
      dbUsers = (await prisma.user.findMany()).map(toUser);
    } catch (err) {
      if (prismaCode(err) !== TABLE_MISSING) throw err;
    }
  }
  const emails = new Set(dbUsers.map((u) => u.email.toLowerCase()));
  const fileUsers = (await userFile.read()).filter((u) => !emails.has(u.email.toLowerCase()));
  const locks = new Map((await lockFile.read()).map((l) => [l.id, l.lockedAt]));
  return [...dbUsers, ...fileUsers].map(({ passwordHash: _hash, ...safe }) => {
    const lockedAt = locks.get(safe.id);
    return lockedAt ? { ...safe, lockedAt } : safe;
  });
}

const emailTaken = () => new HttpError(409, 'Email này đã có tài khoản.');

/** Tạo tài khoản với mật khẩu tạm. Mật khẩu chỉ trả ra ở đây, không lưu và không ghi log. */
export async function createUser(input: { name: string; email: string; phone?: string; role: UserRole }): Promise<{ user: User; temporaryPassword: string }> {
  const email = input.email.trim().toLowerCase();
  if (await findUserByEmail(email)) throw emailTaken();
  const temporaryPassword = generateTemporaryPassword();
  const base = { id: `user-${crypto.randomUUID()}`, email, name: input.name, role: input.role, passwordHash: await hashPassword(temporaryPassword) };

  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      return { user: toUser(await prisma.user.create({ data: { ...base, phone: input.phone || null } })), temporaryPassword };
    } catch (err) {
      if (prismaCode(err) === DUPLICATE) throw emailTaken();
      if (prismaCode(err) !== TABLE_MISSING) throw err;
    }
  }
  const user: User = { ...base, ...(input.phone ? { phone: input.phone } : {}), createdAt: new Date().toISOString() };
  await userFile.mutate((users) => {
    // Kiểm tra lại trong hàng đợi: 2 request cùng email có thể cùng qua bước trên
    if (users.some((u) => u.email.toLowerCase() === email)) throw emailTaken();
    users.push(user);
  });
  return { user, temporaryPassword };
}

/** Sửa tên, email, SĐT. phone rỗng = xóa số. */
export async function updateUser(id: string, patch: { name?: string; email?: string; phone?: string }): Promise<User> {
  const email = patch.email?.trim().toLowerCase();
  if (email) {
    const owner = await findUserByEmail(email);
    if (owner && owner.id !== id) throw emailTaken();
  }
  const fields = { ...(patch.name ? { name: patch.name } : {}), ...(email ? { email } : {}) };
  let inDatabase = false;
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      const { count } = await prisma.user.updateMany({ where: { id }, data: { ...fields, ...(patch.phone === undefined ? {} : { phone: patch.phone || null }) } });
      inDatabase = count > 0;
    } catch (err) {
      if (prismaCode(err) === DUPLICATE) throw emailTaken();
      if (prismaCode(err) !== TABLE_MISSING) throw err;
    }
  }
  if (!inDatabase) {
    await userFile.mutate((users) => {
      const user = users.find((u) => u.id === id);
      if (!user) return;
      // Kiểm tra lại trong hàng đợi, như khi tạo tài khoản
      if (email && users.some((u) => u.id !== id && u.email.toLowerCase() === email)) throw emailTaken();
      Object.assign(user, fields, { updatedAt: new Date().toISOString() });
      if (patch.phone) user.phone = patch.phone;
      else if (patch.phone === '') delete user.phone;
    });
  }
  const user = await findUserById(id);
  if (!user) throw new HttpError(404, 'Không tìm thấy tài khoản.');
  return user;
}

/** Khóa có hiệu lực ngay với cả phiên đang mở, vì requireAuth đọc lại tài khoản ở mỗi request. */
export async function setUserLocked(id: string, locked: boolean): Promise<void> {
  await lockFile.mutate((locks) => {
    const index = locks.findIndex((l) => l.id === id);
    if (locked && index < 0) locks.push({ id, lockedAt: new Date().toISOString() });
    if (!locked && index >= 0) locks.splice(index, 1);
  });
}

/** Ghi hash mới. expectedHash: chỉ ghi khi hash hiện tại chưa bị ai đổi. */
async function setPasswordHash(id: string, passwordHash: string, expectedHash?: string): Promise<void> {
  const prisma = await getPrismaClient();
  if (prisma) {
    try {
      if (await prisma.user.findUnique({ where: { id } })) {
        await prisma.user.updateMany({ where: { id, ...(expectedHash ? { passwordHash: expectedHash } : {}) }, data: { passwordHash } });
        return;
      }
    } catch (err) {
      if (prismaCode(err) !== TABLE_MISSING) throw err;
    }
  }
  await userFile.mutate((users) => {
    const user = users.find((u) => u.id === id);
    if (!user || (expectedHash && user.passwordHash !== expectedHash)) return;
    user.passwordHash = passwordHash;
    user.updatedAt = new Date().toISOString();
  });
}

/** Đổi mật khẩu; mọi token cũ mất hiệu lực vì token gắn với hash mật khẩu. */
export async function updatePassword(id: string, newPassword: string): Promise<User> {
  await setPasswordHash(id, await hashPassword(newPassword));
  const user = await findUserById(id);
  if (!user) throw new HttpError(404, 'Không tìm thấy tài khoản.');
  return user;
}

/** Kiểm tra đăng nhập; hash kiểu cũ được nâng cấp ngay khi mật khẩu đúng. */
export async function authenticate(email: string, password: string): Promise<User | null> {
  const user = await findUserByEmail(email);
  if (!user) {
    await verifyAgainstDummy(password);
    return null;
  }
  if (!(await verifyPassword(password, user.passwordHash))) return null;
  if (!isLegacyHash(user.passwordHash)) return user;
  await setPasswordHash(user.id, await hashPassword(password), user.passwordHash);
  return findUserById(user.id);
}

/* ---------------------------------- Lịch hẹn ---------------------------------- */

export function getAllBookings(): Promise<Booking[]> {
  return bookingFile.read();
}

export async function createBooking(input: Omit<Booking, 'id' | 'createdAt' | 'updatedAt' | 'status'>): Promise<Booking> {
  const booking: Booking = { ...input, id: `book-${crypto.randomUUID()}`, status: 'PENDING', createdAt: new Date().toISOString() };
  await bookingFile.mutate((bookings) => void bookings.unshift(booking));
  return booking;
}

export function updateBooking(id: string, updates: { status?: Booking['status']; notes?: string }): Promise<Booking | null> {
  return bookingFile.mutate((bookings) => {
    const booking = bookings.find((b) => b.id === id);
    if (!booking) return null;
    if (updates.status) booking.status = updates.status;
    if (updates.notes !== undefined) booking.notes = updates.notes;
    booking.updatedAt = new Date().toISOString();
    return booking;
  });
}
