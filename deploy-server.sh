#!/bin/bash
# Script tự động triển khai TA TECH Academy lên VPS (tuananhtinhoc.info.vn)
# Tên miền: tuananhtinhoc.info.vn

echo "=========================================="
echo "  Bắt đầu triển khai TA TECH Academy"
echo "  Tên miền: tuananhtinhoc.info.vn"
echo "=========================================="

# 0. Sao lưu dữ liệu ra ngoài repo rồi mới kéo mã nguồn
set -euo pipefail
BACKUP_DIR="${BACKUP_DIR:-$HOME/ta-academy-backups}/$(date +%Y%m%d-%H%M%S)"
if [ -d data ]; then
  echo "[0/5] Sao lưu data/ vào $BACKUP_DIR ..."
  mkdir -p "$BACKUP_DIR"
  chmod 700 "$BACKUP_DIR"
  cp -a data "$BACKUP_DIR/"
  # Bản cũ từng đưa data/*.json vào git: trả về bản trong git để git pull không bị chặn, dữ liệu thật khôi phục ngay bên dưới.
  if [ -n "$(git ls-files data)" ]; then
    git checkout -- data
  fi
fi
restore_data() {
  if [ -d "$BACKUP_DIR/data" ]; then
    mkdir -p data
    cp -a "$BACKUP_DIR/data/." data/
  fi
}
trap restore_data EXIT

echo "[0/5] Kéo mã nguồn mới nhất từ GitHub (git pull)..."
git pull --ff-only origin main
restore_data
trap - EXIT

# 1. Cài đặt các gói phụ thuộc
echo "[1/5] Cài đặt dependencies (npm install)..."
npm install --production=false

# 2. Sinh Prisma Client & Cập nhật Schema Database (nếu có cấu hình PostgreSQL)
echo "[2/5] Tạo Prisma ORM Client & Đồng bộ Database..."
npx prisma generate 2>/dev/null || true
if [ -n "${DATABASE_URL:-}" ] && [ "$DATABASE_URL" != "MY_DATABASE_URL" ]; then
  echo "Phát hiện DATABASE_URL, tiến hành đồng bộ bảng (prisma db push)..."
  npx prisma db push --skip-generate 2>/dev/null || true
fi

# 3. Build ứng dụng cho môi trường Production
echo "[3/5] Đang biên dịch ứng dụng Frontend & Backend (npm run build)..."
npm run build

# 4. Cài đặt & Khởi chạy PM2 quản lý tiến trình backend
echo "[4/5] Cài đặt PM2 và khởi tạo server..."
sudo npm install -g pm2 2>/dev/null || true
pm2 restart tuananhtinhoc-academy 2>/dev/null || pm2 start ecosystem.config.cjs
pm2 save

echo "=========================================="
echo "  [5/5] Triển khai thành công ứng dụng trên Port 3000!"
echo "  Vui lòng kiểm tra Nginx và SSL Certbot theo hướng dẫn trong file DEPLOYMENT_GUIDE.md."
echo "=========================================="
