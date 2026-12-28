// Triển khai từ máy của thầy lên VPS qua lệnh `ssh` có sẵn trong Windows 10/11, macOS và Linux.
// Gửi deploy-server.sh của bản đang mở lên VPS rồi chạy, nên không phụ thuộc script cũ trên VPS.
// KHÔNG ghi mật khẩu vào mã nguồn. Có SSH key thì đặt VPS_SSH_KEY_PATH; không có thì ssh tự hỏi mật khẩu.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const env = process.env;
const config = {
  host: env.VPS_HOST ?? env.VPS_SSH_HOST ?? '',
  user: env.VPS_USER ?? env.VPS_SSH_USER ?? '',
  port: env.VPS_SSH_PORT ?? '22',
  dir: env.VPS_APP_DIR ?? '/var/www/TA-TECH-ACADEMY',
  branch: env.VPS_DEPLOY_BRANCH ?? 'main',
};
const keyPath = env.VPS_SSH_KEY_PATH;

// Các giá trị này được ghép vào lệnh chạy trên VPS nên chỉ nhận ký tự an toàn.
const rules = {
  host: ['VPS_HOST', /^[A-Za-z0-9][A-Za-z0-9.:-]*$/],
  user: ['VPS_USER', /^[a-z_][a-z0-9_-]*$/i],
  port: ['VPS_SSH_PORT', /^\d{1,5}$/],
  dir: ['VPS_APP_DIR', /^\/[A-Za-z0-9._/-]+$/],
  branch: ['VPS_DEPLOY_BRANCH', /^[A-Za-z0-9][A-Za-z0-9._/-]*$/],
};
const invalid = Object.entries(rules).filter(([key, [, pattern]]) => !pattern.test(config[key])).map(([, [name]]) => name);
if (invalid.length) {
  console.error(`Thiếu hoặc sai định dạng: ${invalid.join(', ')}.`);
  process.exit(1);
}
if (keyPath && !existsSync(keyPath)) {
  console.error('Không thấy file SSH key ở VPS_SSH_KEY_PATH.');
  process.exit(1);
}

// Git trên Windows có thể đổi xuống dòng thành CRLF, bash trên VPS không đọc được.
const script = readFileSync(new URL('./deploy-server.sh', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const remote = [
  `cd ${config.dir} || exit 1`,
  'f=$(mktemp) || exit 1',
  'cat > "$f"',
  `DEPLOY_BRANCH=${config.branch} bash "$f" < /dev/null`,
  'code=$?',
  'rm -f "$f"',
  'exit $code',
].join('; ');

const args = ['-p', config.port, ...(keyPath ? ['-i', keyPath] : []), `${config.user}@${config.host}`, remote];
console.log(`>>> Triển khai nhánh ${config.branch} vào ${config.dir}`);
const ssh = spawn('ssh', args, { stdio: ['pipe', 'inherit', 'inherit'] });
ssh.on('error', (err) => {
  console.error(err.code === 'ENOENT' ? 'Máy này chưa có lệnh ssh (OpenSSH Client).' : `Không chạy được ssh: ${err.message}`);
  process.exitCode = 1;
});
ssh.stdin.on('error', () => {}); // ssh thoát sớm: mã lỗi được báo ở sự kiện close
ssh.on('close', (code) => {
  console.log(code === 0 ? '>>> Triển khai thành công.' : `>>> Triển khai THẤT BẠI (mã ${code}). Xem thông báo phía trên.`);
  process.exitCode = code ?? 1;
});
ssh.stdin.end(script);
