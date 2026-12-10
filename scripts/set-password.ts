/**
 * Đặt lại mật khẩu (hoặc tạo tài khoản) – chạy trên server, trong thư mục app:
 *   npm run set-password -- admin@domain.vn
 *   npm run set-password -- admin@domain.vn --create --role ADMIN --name "Thầy Tuấn Anh"
 *
 * Mật khẩu được nhập ẩn từ bàn phím (hoặc qua biến môi trường NEW_PASSWORD khi chạy tự động),
 * không truyền qua tham số để tránh lưu vào lịch sử shell.
 * Ghi vào PostgreSQL nếu có DATABASE_URL, ngược lại ghi data/users.json.
 */
import dotenv from 'dotenv';
import readline from 'readline';
import { Writable } from 'stream';

dotenv.config({ quiet: true });

const { findUserByEmail, updateUserPasswordHash, createUser } = await import('../server/db');
const { hashPassword, checkPasswordStrength } = await import('../server/password');

type Role = 'ADMIN' | 'TEACHER' | 'STUDENT';
const ROLES: readonly Role[] = ['ADMIN', 'TEACHER', 'STUDENT'];

function fail(message: string): never {
  console.error(`❌ ${message}`);
  process.exit(1);
}

function parseArgs(argv: string[]) {
  const email = argv.find((a) => !a.startsWith('--'))?.trim().toLowerCase();
  const flag = (name: string) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const roleRaw = (flag('--role') ?? 'ADMIN').toUpperCase();
  const role = ROLES.find((r) => r === roleRaw);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('Thiếu hoặc sai email. Ví dụ: npm run set-password -- admin@domain.vn');
  if (!role) fail(`--role phải là một trong: ${ROLES.join(', ')}`);
  return { email, role, create: argv.includes('--create'), name: flag('--name') ?? 'Quản trị viên' };
}

function promptHidden(question: string): Promise<string> {
  let muted = false;
  const output = new Writable({
    write(chunk, _enc, cb) {
      if (!muted) process.stdout.write(chunk);
      cb();
    },
  });
  const rl = readline.createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
    muted = true;
  });
}

const args = parseArgs(process.argv.slice(2));

let password = process.env.NEW_PASSWORD ?? '';
if (!password) {
  password = await promptHidden('Mật khẩu mới: ');
  const confirm = await promptHidden('Nhập lại mật khẩu: ');
  if (password !== confirm) fail('Hai lần nhập không khớp.');
}
const weak = checkPasswordStrength(password);
if (weak) fail(weak);

const passwordHash = hashPassword(password);
const existing = await findUserByEmail(args.email);

if (existing) {
  await updateUserPasswordHash(existing.id, passwordHash);
  console.log(`✅ Đã đặt lại mật khẩu cho ${existing.email} (${existing.role}).`);
} else if (args.create) {
  const user = await createUser({ email: args.email, name: args.name, role: args.role, passwordHash });
  console.log(`✅ Đã tạo tài khoản ${user.email} (${user.role}).`);
} else {
  fail(`Không tìm thấy ${args.email}. Thêm --create để tạo mới.`);
}
process.exit(0);
