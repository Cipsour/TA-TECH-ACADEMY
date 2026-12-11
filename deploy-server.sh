#!/usr/bin/env bash
# Script tự động triển khai TA TECH Academy lên VPS (tuananhtinhoc.info.vn)
# Chạy trong thư mục app trên VPS:  ./deploy-server.sh
# An toàn khi chạy lại nhiều lần (idempotent).
set -Eeuo pipefail

APP_NAME="tuananhtinhoc-academy"
APP_DIR="${APP_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)}"
BRANCH="${DEPLOY_BRANCH:-main}"
BACKUP_ROOT="${BACKUP_ROOT:-$HOME/backup-data}"
KEEP_BACKUPS="${KEEP_BACKUPS:-30}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3000/api/health}"

cd "$APP_DIR"
trap 'echo "❌ Lỗi ở dòng $LINENO. Dữ liệu đã sao lưu tại: ${BACKUP_DIR:-chưa sao lưu}"' ERR

step() { echo; echo "==> $*"; }

echo "=========================================="
echo "  Triển khai TA TECH Academy ($BRANCH)"
echo "=========================================="

# 1. Sao lưu dữ liệu runtime TRƯỚC khi git pull (data/*.json đã bị gỡ khỏi git)
step "[1/7] Sao lưu data/*.json"
BACKUP_DIR="$BACKUP_ROOT/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_ROOT"
shopt -s nullglob
DATA_FILES=(data/*.json)
for f in "${DATA_FILES[@]}"; do
  [[ "$f" == *.example.json ]] && continue
  cp -a "$f" "$BACKUP_DIR/"
done
shopt -u nullglob
echo "Đã sao lưu vào $BACKUP_DIR"
# Giữ lại $KEEP_BACKUPS bản mới nhất
ls -1dt "$BACKUP_ROOT"/*/ 2>/dev/null | tail -n +"$((KEEP_BACKUPS + 1))" | xargs -r rm -rf

# 2. Kéo mã nguồn. Bỏ thay đổi cục bộ ở file dữ liệu từng được track (đã sao lưu ở bước 1)
#    để git pull không bị chặn, sau đó khôi phục lại.
step "[2/7] git pull origin $BRANCH"
for f in data/users.json data/leads.json; do
  if git ls-files --error-unmatch "$f" >/dev/null 2>&1; then
    git checkout -- "$f" 2>/dev/null || true
  fi
done
git pull --ff-only origin "$BRANCH"

# Khôi phục file dữ liệu bị git xoá khi pull (không ghi đè file đang có)
for f in "$BACKUP_DIR"/*.json; do
  [[ -e "$f" ]] || continue
  name="$(basename "$f")"
  if [[ ! -e "data/$name" ]]; then
    cp -a "$f" "data/$name"
    echo "Khôi phục data/$name từ bản sao lưu"
  elif ! cmp -s "$f" "data/$name"; then
    # File còn nhưng khác bản sao lưu (git checkout đã đưa về bản cũ trong git) → dùng bản sao lưu
    cp -a "$f" "data/$name"
    echo "Khôi phục data/$name (bản mới nhất trước khi pull)"
  fi
done
[[ -f data/users.json ]] && chmod 600 data/users.json

# 3. Kiểm tra .env và tự sinh JWT_SECRET nếu thiếu
step "[3/7] Kiểm tra .env"
if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "⚠️  Chưa có .env → đã tạo từ .env.example. Hãy điền GEMINI_API_KEY, TELEGRAM_*, GMAIL_*..."
fi
chmod 600 .env
current_secret="$(grep -E '^JWT_SECRET=' .env | tail -1 | cut -d= -f2- | tr -d '"' || true)"
if [[ ${#current_secret} -lt 32 ]]; then
  new_secret="$(openssl rand -hex 32)"
  sed -i '/^JWT_SECRET=/d' .env
  echo "JWT_SECRET=\"$new_secret\"" >> .env
  echo "Đã sinh JWT_SECRET mới (mọi phiên đăng nhập cũ sẽ phải đăng nhập lại)."
fi
# Chỉ đọc các biến cần cho script (không source cả .env để tránh lỗi với ký tự đặc biệt)
env_get() { grep -E "^$1=" .env | tail -1 | cut -d= -f2- | sed -E 's/^"(.*)"$/\1/; s/^'"'"'(.*)'"'"'$/\1/' || true; }
DATABASE_URL="${DATABASE_URL:-$(env_get DATABASE_URL)}"
PM2_INSTANCES="${PM2_INSTANCES:-$(env_get PM2_INSTANCES)}"
export PM2_INSTANCES

# 4. Cài dependencies + Prisma
step "[4/7] npm ci + Prisma"
npm ci --include=dev
npx prisma generate >/dev/null 2>&1 || echo "(bỏ qua prisma generate)"
if [[ -n "${DATABASE_URL:-}" && "$DATABASE_URL" != *your_password* && "$DATABASE_URL" != "MY_DATABASE_URL" ]]; then
  echo "Phát hiện DATABASE_URL → prisma db push"
  npx prisma db push --skip-generate
fi

# 5. Build
step "[5/7] npm run build"
npm run build

# 6. Khởi động lại PM2 (xoá app cũ nếu đổi chế độ cluster ↔ fork)
step "[6/7] PM2"
command -v pm2 >/dev/null || sudo npm install -g pm2
desired_instances="${PM2_INSTANCES:-1}"
current_mode="$(pm2 jlist 2>/dev/null | node -e '
  let s = ""; process.stdin.on("data", d => s += d).on("end", () => {
    try { const a = JSON.parse(s).find(p => p.name === process.argv[1]);
          console.log(a ? a.pm2_env.exec_mode : "none"); } catch { console.log("none"); }
  });' "$APP_NAME")"
desired_mode="fork_mode"; [[ "$desired_instances" -gt 1 ]] && desired_mode="cluster_mode"
if [[ "$current_mode" != "none" && "$current_mode" != "$desired_mode" ]]; then
  echo "Đổi chế độ PM2 $current_mode → $desired_mode"
  pm2 delete "$APP_NAME"
fi
pm2 startOrReload ecosystem.config.cjs --update-env
pm2 save

# 7. Health check + cảnh báo bảo mật
step "[7/7] Kiểm tra sau triển khai"
ok=0
for _ in $(seq 1 20); do
  if curl -fsS "$HEALTH_URL" >/dev/null 2>&1; then ok=1; break; fi
  sleep 1
done
if [[ $ok -ne 1 ]]; then
  echo "❌ Server không phản hồi $HEALTH_URL. Xem log: pm2 logs $APP_NAME --lines 50"
  exit 1
fi
echo "✅ Server đang chạy ($HEALTH_URL)"

# Cảnh báo nếu còn tài khoản dùng mật khẩu mặc định đã lộ (hash kiểu cũ)
if [[ -f data/users.json ]]; then
  node -e '
    const c = require("crypto"), fs = require("fs");
    const salt = process.env.AUTH_SALT || "ta_tech_academy_auth_salt_2026";
    const leaked = ["Admin@123456", "Hocvien@123456"].map(p => c.createHmac("sha256", salt).update(p).digest("hex"));
    const bad = JSON.parse(fs.readFileSync("data/users.json", "utf8")).filter(u => leaked.includes(u.passwordHash));
    if (bad.length) {
      console.log("⚠️  Các tài khoản sau đang dùng mật khẩu mặc định đã lộ (đã bị chặn đăng nhập):");
      bad.forEach(u => console.log("    - " + u.email + "  →  npm run set-password -- " + u.email));
    }' || true
fi

echo "=========================================="
echo "  Triển khai xong. Sao lưu dữ liệu: $BACKUP_DIR"
echo "=========================================="
