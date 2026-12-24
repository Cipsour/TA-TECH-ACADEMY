/**
 * Đặt lại mật khẩu admin khi không đăng nhập được (chạy trên VPS, trong thư mục dự án).
 *   pm2 stop tuananhtinhoc-academy
 *   npx tsx scripts/reset-admin-password.ts
 *   pm2 start tuananhtinhoc-academy
 * Dừng server trước vì hai tiến trình cùng ghi data/users.json có thể làm mất dữ liệu.
 */
import 'dotenv/config';
import { createUser, findUserByEmail, updatePassword } from '../server/db';
import { generateTemporaryPassword } from '../server/lms/password';

const email = process.argv[2] ?? 'admin@tuananhtinhoc.info.vn';
const user = await findUserByEmail(email);
let password: string;
if (!user) {
  ({ temporaryPassword: password } = await createUser({ name: 'Thầy Tuấn Anh', email, role: 'ADMIN' }));
  console.log('Chưa có tài khoản admin này, đã tạo mới.');
} else if (user.role !== 'ADMIN') {
  console.error(`${email} không phải tài khoản admin.`);
  process.exit(1);
} else {
  password = generateTemporaryPassword();
  await updatePassword(user.id, password);
}
console.log(`Email: ${email}\nMật khẩu tạm: ${password}\nĐăng nhập xong hãy đổi mật khẩu ngay.`);
process.exit(0);
