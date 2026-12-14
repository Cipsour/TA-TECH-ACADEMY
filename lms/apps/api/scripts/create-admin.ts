/**
 * Tạo hoặc cập nhật tài khoản admin (thầy Tuấn Anh). Chạy trên VPS:
 *   pnpm --filter @ta-lms/api seed:admin --username tuananh --name "Thầy Tuấn Anh"
 * Mật khẩu nhập từ biến môi trường ADMIN_PASSWORD (không đưa vào lịch sử lệnh): >= 12 ký tự.
 */
import { parseArgs } from 'node:util';
import { createPrisma } from '../src/lib/prisma';
import { hashPassword } from '../src/lib/password';
import { loadEnv } from '../src/config/env';

const { values } = parseArgs({ args: process.argv.slice(2).filter((a) => a !== '--'), options: { username: { type: 'string' }, name: { type: 'string' }, email: { type: 'string' } } });
const username = values.username?.trim().toLowerCase();
const fullName = values.name?.trim();
const password = process.env.ADMIN_PASSWORD;

if (!username || !/^[a-z0-9._-]{3,40}$/.test(username) || !fullName) {
  console.error('Cần --username (a-z, 0-9, . _ -) và --name.');
  process.exit(1);
}
if (!password || password.length < 12) {
  console.error('Đặt ADMIN_PASSWORD (>= 12 ký tự) trước khi chạy.');
  process.exit(1);
}

const env = loadEnv();
const db = createPrisma(env.DATABASE_URL);
const passwordHash = await hashPassword(password);
const user = await db.user.upsert({
  where: { username },
  update: { passwordHash, roles: ['ADMIN'], status: 'ACTIVE', fullName, mustChangePassword: false },
  create: { username, email: values.email?.toLowerCase() ?? null, fullName, passwordHash, roles: ['ADMIN'], consentMethod: 'ADULT' }
});
await db.auditLog.create({ data: { actorId: null, action: 'user.admin_seed', entity: 'User', entityId: user.id } });
console.warn(`Đã tạo/cập nhật admin "${username}".`);
await db.$disconnect();
