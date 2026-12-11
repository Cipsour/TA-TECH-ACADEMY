/**
 * Deploy từ máy local lên VPS qua SSH KEY (không dùng mật khẩu, không lưu secret trong code).
 *
 * Chuẩn bị 1 lần:
 *   ssh-keygen -t ed25519 -f ~/.ssh/ta_vps        (Windows PowerShell: ssh-keygen -t ed25519 -f $HOME\.ssh\ta_vps)
 *   Thêm nội dung ~/.ssh/ta_vps.pub vào ~/.ssh/authorized_keys trên VPS.
 *
 * Chạy:  node deploy_vps.js
 * Biến môi trường (tuỳ chọn): VPS_HOST, VPS_PORT, VPS_USER, VPS_SSH_KEY, VPS_APP_DIR, DEPLOY_BRANCH
 *
 * Luồng trên VPS: lấy deploy-server.sh MỚI NHẤT từ origin rồi mới chạy (script tự sao lưu data/,
 * git pull, khôi phục data/, build, restart PM2, health check).
 */
import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';

const host = process.env.VPS_HOST || '14.225.46.204';
const port = process.env.VPS_PORT || '22';
const user = process.env.VPS_USER || 'root';
const keyPath = process.env.VPS_SSH_KEY || path.join(os.homedir(), '.ssh', 'ta_vps');
const appDir = process.env.VPS_APP_DIR || '/var/www/tuananhtinhoc-academy';
const branch = process.env.DEPLOY_BRANCH || 'main';

const SAFE = /^[A-Za-z0-9._\/-]+$/;
for (const [name, value] of Object.entries({ host, port, user, appDir, branch })) {
  if (!SAFE.test(value)) {
    console.error(`❌ Giá trị ${name} không hợp lệ: ${value}`);
    process.exit(1);
  }
}

const args = [
  '-p', port,
  '-o', 'BatchMode=yes',              // không bao giờ hỏi mật khẩu
  '-o', 'StrictHostKeyChecking=accept-new',
  '-o', 'ConnectTimeout=20',
];
if (fs.existsSync(keyPath)) {
  args.push('-i', keyPath);
} else {
  console.warn(`⚠️ Không thấy SSH key ${keyPath} – dùng key mặc định của ssh-agent/~/.ssh.`);
}

const remote = [
  'set -e',
  `cd ${appDir}`,
  `git fetch -q origin ${branch}`,
  'S=$(mktemp)',
  `git show origin/${branch}:deploy-server.sh > "$S"`,
  `APP_DIR=${appDir} DEPLOY_BRANCH=${branch} bash "$S" && code=0 || code=$?`,
  'rm -f "$S"',
  'exit $code',
].join('; ');

args.push(`${user}@${host}`, remote);

console.log(`>>> SSH ${user}@${host}:${port} → deploy nhánh ${branch} tại ${appDir}`);
const child = spawn('ssh', args, { stdio: 'inherit' });
child.on('error', (err) => {
  console.error('❌ Không chạy được lệnh ssh (Windows: cài "OpenSSH Client" trong Optional Features).', err.message);
  process.exit(1);
});
child.on('close', (code) => {
  console.log(code === 0 ? '>>> ✅ Deploy thành công' : `>>> ❌ Deploy lỗi (exit ${code})`);
  process.exit(code ?? 1);
});
