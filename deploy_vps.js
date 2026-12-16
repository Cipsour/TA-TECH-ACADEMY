import { Client } from 'ssh2';

const conn = new Client();

console.log('Connecting to VPS 14.225.46.204 via SSH...');

conn.on('ready', () => {
  console.log('>>> SSH Connection Successful!');
  console.log('>>> Running deploy command on VPS...');
  
  const branch = process.env.VPS_DEPLOY_BRANCH || 'vps-live';
  const command = `cd /var/www/TA-TECH-ACADEMY && git fetch origin --tags && git checkout -B ${branch} origin/${branch} && ./deploy-server.sh`;
  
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
  host: process.env.VPS_SSH_HOST || '14.225.46.204',
  port: Number(process.env.VPS_SSH_PORT || 22),
  username: process.env.VPS_SSH_USER || 'ubuntu',
  password: process.env.VPS_SSH_PASSWORD,
  readyTimeout: 20000
});
