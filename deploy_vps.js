import { spawnSync } from "node:child_process";

const target = process.env.ACADEMY_SSH_TARGET;
if (!target || !/^(?:[a-z0-9_][\w.-]*@)?[a-z0-9][a-z0-9.-]*$/i.test(target)) {
  console.error("Đặt ACADEMY_SSH_TARGET thành tên máy hoặc tài khoản SSH đã cấu hình khóa.");
  process.exit(1);
}

const result = spawnSync("ssh", [
  "-o", "BatchMode=yes",
  "-o", "StrictHostKeyChecking=yes",
  target,
  "cd /var/www/TA-TECH-ACADEMY && git pull --ff-only origin main && bash deploy-server.sh",
], { stdio: "inherit" });
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
