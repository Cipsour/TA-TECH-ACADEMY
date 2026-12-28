import { readFileSync } from 'node:fs';
import { Client } from 'ssh2';

// Thông tin đăng nhập lấy từ biến môi trường, KHÔNG ghi vào mã nguồn. Chỉ dùng SSH key, không dùng mật khẩu.
const host = process.env.VPS_HOST;
const username = process.env.VPS_USER;
const keyPath = process.env.VPS_SSH_KEY_PATH;
if (!host || !username || !keyPath) {
  console.error('Thiếu VPS_HOST, VPS_USER hoặc VPS_SSH_KEY_PATH.');
  process.exit(1);
}

const conn = new Client();

console.log('Connecting to VPS via SSH...');

conn.on('ready', () => {
  console.log('>>> SSH Connection Successful!');
  console.log('>>> Running deploy command on VPS...');
  
  const command = 'cd /var/www/tuananhtinhoc-academy && git pull origin main && ./deploy-server.sh';
  
  conn.exec(command, (err, stream) => {
    if (err) {
      console.error('Exec error:', err);
      conn.end();
      return;
    }
    stream.on('close', (code, signal) => {
      console.log('>>> Command completed with exit code:', code);
      conn.end();
    }).on('data', (data) => {
      process.stdout.write(data.toString());
    }).stderr.on('data', (data) => {
      process.stderr.write(data.toString());
    });
  });
}).on('error', (err) => {
  console.error('>>> SSH Connection Error:', err);
}).connect({
  host,
  port: 22,
  username,
  privateKey: readFileSync(keyPath),
  readyTimeout: 20000
});
