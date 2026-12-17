import { readFileSync } from 'node:fs';
import { Client } from 'ssh2';

// Thông tin kết nối VPS lấy từ biến môi trường, KHÔNG ghi trong mã nguồn.
//   VPS_HOST, VPS_USER            bắt buộc
//   VPS_SSH_KEY_PATH              khuyên dùng (đường dẫn private key)
//   VPS_PASSWORD                  chỉ dùng khi không có SSH key
//   VPS_PORT                      mặc định 22
//   VPS_APP_DIR                   mặc định /var/www/tuananhtinhoc-academy
const {
  VPS_HOST,
  VPS_USER,
  VPS_SSH_KEY_PATH,
  VPS_PASSWORD,
  VPS_PORT = '22',
  VPS_APP_DIR = '/var/www/tuananhtinhoc-academy',
} = process.env;

if (!VPS_HOST || !VPS_USER || (!VPS_SSH_KEY_PATH && !VPS_PASSWORD)) {
  console.error('Thiếu cấu hình: cần VPS_HOST, VPS_USER và VPS_SSH_KEY_PATH (hoặc VPS_PASSWORD).');
  process.exit(1);
}

const port = Number(VPS_PORT);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('VPS_PORT không hợp lệ.');
  process.exit(1);
}

// VPS_APP_DIR được ghép vào lệnh shell nên chỉ chấp nhận đường dẫn đơn giản.
if (!/^\/[\w./-]+$/.test(VPS_APP_DIR)) {
  console.error('VPS_APP_DIR không hợp lệ.');
  process.exit(1);
}

const auth = VPS_SSH_KEY_PATH
  ? { privateKey: readFileSync(VPS_SSH_KEY_PATH) }
  : { password: VPS_PASSWORD };

const conn = new Client();

console.log(`Connecting to VPS ${VPS_HOST} via SSH...`);

conn.on('ready', () => {
  console.log('>>> SSH Connection Successful!');
  console.log('>>> Running deploy command on VPS...');

  const command = `cd ${VPS_APP_DIR} && git pull origin main && ./deploy-server.sh`;

  conn.exec(command, (err, stream) => {
    if (err) {
      console.error('Exec error:', err);
      conn.end();
      return;
    }
    stream.on('close', (code) => {
      console.log('>>> Command completed with exit code:', code);
      conn.end();
      process.exitCode = code ?? 1;
    }).on('data', (data) => {
      process.stdout.write(data.toString());
    }).stderr.on('data', (data) => {
      process.stderr.write(data.toString());
    });
  });
}).on('error', (err) => {
  console.error('>>> SSH Connection Error:', err.message);
  process.exitCode = 1;
}).connect({
  host: VPS_HOST,
  port,
  username: VPS_USER,
  ...auth,
  readyTimeout: 20000,
});
