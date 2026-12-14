#!/usr/bin/env bash
# Cài LMS lần đầu trên VPS Ubuntu (idempotent: chạy lại an toàn). Chạy bằng user có sudo, từ thư mục gốc repo:
#   bash lms/scripts/setup-vps.sh
# Việc script KHÔNG tự làm: DNS (bản ghi A lms → IP VPS), mật khẩu admin (hỏi khi chạy).
set -euo pipefail
cd "$(dirname "$0")/.."
DOMAIN=${LMS_DOMAIN:-lms.tuananhtinhoc.info.vn}
WEBROOT=/var/www/ta-lms/web

say() { printf '\n== %s\n' "$1"; }

say "1/7 Kiểm tra VPS"
bash scripts/check-vps.sh || true

say "2/7 Gói hệ thống (Docker, Nginx, Certbot, Node 22 + pnpm để build web)"
if ! command -v docker >/dev/null; then curl -fsSL https://get.docker.com | sudo sh; fi
sudo apt-get update -qq
sudo apt-get install -y -qq nginx certbot python3-certbot-nginx rsync >/dev/null
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y -qq nodejs >/dev/null
fi
sudo corepack enable

say "3/7 Cấu hình docker/.env"
if [ ! -f docker/.env ]; then
  umask 077
  printf 'POSTGRES_PASSWORD=%s\n' "$(openssl rand -base64 32 | tr -d '/+=\n')" > docker/.env
  echo "Đã sinh docker/.env với mật khẩu Postgres ngẫu nhiên (không commit)."
fi

say "4/7 Nginx vhost"
sudo mkdir -p "$WEBROOT"
sudo cp docker/nginx-lms.conf "/etc/nginx/sites-available/$DOMAIN"
sudo ln -sf "/etc/nginx/sites-available/$DOMAIN" "/etc/nginx/sites-enabled/$DOMAIN"
sudo nginx -t && sudo systemctl reload nginx

say "5/7 Triển khai lần đầu"
bash scripts/deploy.sh --first-run

say "6/7 SSL (Let's Encrypt)"
if getent hosts "$DOMAIN" >/dev/null; then
  sudo certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --register-unsafely-without-email --redirect || \
    echo "Certbot lỗi: kiểm tra DNS đã trỏ đúng IP VPS chưa, rồi chạy lại script."
else
  echo "DNS $DOMAIN chưa trỏ về VPS → bỏ qua SSL. Thêm bản ghi A rồi chạy lại script này."
fi

say "7/7 Backup hằng ngày (02:30) + tạo admin"
CRON="30 2 * * * $(pwd)/scripts/backup.sh >> /var/log/ta-lms-backup.log 2>&1"
( sudo crontab -l 2>/dev/null | grep -vF "scripts/backup.sh"; echo "$CRON" ) | sudo crontab -
if [ -t 0 ]; then
  read -rp "Tên đăng nhập admin [tuananh]: " U; U=${U:-tuananh}
  read -rp "Họ tên hiển thị [Thầy Tuấn Anh]: " N; N=${N:-Thầy Tuấn Anh}
  read -rsp "Mật khẩu admin (>= 12 ký tự): " ADMIN_PASSWORD; echo
  export ADMIN_PASSWORD
  docker compose -f docker/compose.yml --env-file docker/.env run --rm -e ADMIN_PASSWORD api node dist/create-admin.js --username "$U" --name "$N"
fi
echo; echo "Xong. Mở https://$DOMAIN"
