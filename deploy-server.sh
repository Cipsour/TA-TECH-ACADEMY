#!/bin/bash
# Triển khai TA TECH Academy trên VPS. Chạy trong thư mục dự án (xem DEPLOYMENT_GUIDE.md).
#   ./deploy-server.sh                          # nhánh main
#   DEPLOY_BRANCH=vps-live ./deploy-server.sh   # quay lại bản cũ
# Thứ tự: kiểm tra trước → sao lưu → chuyển nhánh, giữ nguyên data/ → cài, build → khởi động lại → kiểm tra sống.
# Các bước kiểm tra trước không đổi gì trên máy. Bọc trong main() để bash đọc hết file trước khi git thay chính file này.
set -euo pipefail

APP_NAME="tuananhtinhoc-academy"
BRANCH="${DEPLOY_BRANCH:-main}"
STAMP="$(date +%Y%m%d-%H%M%S)-$$"
BACKUP_DIR="${BACKUP_DIR:-$HOME/ta-academy-backups}/$STAMP"
# chmod +x trên VPS không được tính là "sửa file"
GIT=(git -c core.fileMode=false)
DATA_FILES=()
SWITCHING=0
BUILDING=0
STOPPED=0

die() { echo "LỖI: $*" >&2; exit 1; }

app_running() { command -v pm2 >/dev/null && [ -n "$(pm2 pid "$APP_NAME" 2>/dev/null | grep -E '^[1-9][0-9]*$' || true)" ]; }

# Trả các file dữ liệu mà git có thể đã xóa hoặc ghi đè. Không đụng tới file khác (vd. academy.sqlite).
restore_data() {
  local f
  for f in ${DATA_FILES[@]+"${DATA_FILES[@]}"}; do
    if [ -e "$BACKUP_DIR/$f" ]; then
      mkdir -p "$(dirname "$f")"
      cp -a "$BACKUP_DIR/$f" "$f"
    else
      rm -f "$f"
    fi
  done
}

on_exit() {
  local code=$?
  [ "$code" -eq 0 ] && return
  set +e
  if [ "$SWITCHING" = 1 ]; then restore_data; fi
  if [ "$BUILDING" = 1 ] && [ -d "$BACKUP_DIR/dist" ]; then
    rm -rf dist && cp -a "$BACKUP_DIR/dist" dist
  fi
  if [ "$STOPPED" = 1 ]; then pm2 start "$APP_NAME" >/dev/null 2>&1; fi
  echo "DỪNG GIỮA CHỪNG (mã $code). Dữ liệu trong data/ được giữ nguyên." >&2
  if [ -d "$BACKUP_DIR" ]; then echo "Bản sao lưu: $BACKUP_DIR" >&2; fi
}

# In thư mục DATA_DIR; thoát khác 0 nếu .env thiếu biến bắt buộc của v2. Chỉ in TÊN biến, không in giá trị.
read_env() {
  node -e '
    const fs = require("fs"), path = require("path");
    if (fs.existsSync(".env")) process.loadEnvFile(".env");
    const need = process.argv[1] === "v2" ? { JWT_SECRET: 32, AUTH_SALT: 16 } : {};
    const bad = Object.entries(need).filter(([k, n]) => (process.env[k] ?? "").length < n);
    if (bad.length) {
      console.error(".env thiếu hoặc quá ngắn: " + bad.map(([k, n]) => `${k} (từ ${n} ký tự)`).join(", "));
      process.exit(1);
    }
    console.log(path.resolve(process.env.DATA_DIR || "data"));
  ' "$1"
}

main() {
  echo "=== Triển khai TA TECH Academy, nhánh: $BRANCH ==="

  echo "[1/6] Kiểm tra trước (chưa đổi gì)..."
  [[ "$BRANCH" =~ ^[A-Za-z0-9][A-Za-z0-9._/-]*$ ]] || die "Tên nhánh không hợp lệ."
  [ -d .git ] && [ -f ecosystem.config.cjs ] || die "Hãy chạy trong thư mục gốc của dự án (đang ở $PWD)."
  command -v node >/dev/null && command -v npm >/dev/null || die "Không thấy node hoặc npm trong PATH."
  node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 5) ? 0 : 1)' \
    || die "Cần Node.js 22.5 trở lên (đang là $(node -v))."
  "${GIT[@]}" fetch origin "+refs/heads/$BRANCH:refs/remotes/origin/$BRANCH"

  # package-lock.json bị npm install tự sửa nên bỏ qua; data/ được xử lý riêng bên dưới.
  local dirty
  dirty="$("${GIT[@]}" status --porcelain --untracked-files=no -- . ':(exclude)data' ':(exclude)package-lock.json')"
  [ -z "$dirty" ] || die "Có file mã nguồn bị sửa tay trên VPS, hãy lưu lại hoặc bỏ thay đổi trước:
$dirty"

  local kind=old data_dir
  if "${GIT[@]}" cat-file -e "origin/$BRANCH:server/lms/auth.ts" 2>/dev/null; then kind=v2; fi
  data_dir="$(read_env "$kind")" || die "Chưa đủ cấu hình .env, xem .env.example."

  local old_commit
  old_commit="$(git rev-parse HEAD)"
  # Danh sách file data/ mà nhánh đang chạy hoặc nhánh sắp chạy có lưu trong git
  mapfile -t DATA_FILES < <({ git ls-files data; git ls-tree -r --name-only "origin/$BRANCH" -- data; } | sort -u)

  echo "[2/6] Tạm dừng web vài giây để sao lưu vào $BACKUP_DIR ..."
  mkdir -p "$(dirname "$BACKUP_DIR")"
  # Không dùng -p: thư mục đã có thì dừng, tránh trộn hai bản sao lưu
  mkdir -m 700 "$BACKUP_DIR"
  if app_running; then STOPPED=1; pm2 stop "$APP_NAME" >/dev/null; fi
  if [ -d data ]; then cp -a data "$BACKUP_DIR/data"; fi
  if [ -d "$data_dir" ] && [ "$data_dir" != "$PWD/data" ]; then cp -a "$data_dir" "$BACKUP_DIR/data-dir-ngoai"; fi
  if [ -f .env ]; then cp -a .env "$BACKUP_DIR/.env"; fi
  if [ -d dist ]; then cp -a dist "$BACKUP_DIR/dist"; fi
  echo "$old_commit" > "$BACKUP_DIR/commit-truoc.txt"
  # Commit chỉ có trên VPS: giữ lại bằng một nhánh sao lưu
  if [ -z "$(git branch -r --contains HEAD)" ]; then git branch "sao-luu-$STAMP"; fi

  echo "[3/6] Chuyển sang origin/$BRANCH, giữ nguyên data/ ..."
  SWITCHING=1
  "${GIT[@]}" checkout -q -f -B "$BRANCH" "origin/$BRANCH"
  restore_data
  SWITCHING=0
  if [ "$STOPPED" = 1 ]; then pm2 start "$APP_NAME" >/dev/null; STOPPED=0; fi

  echo "[4/6] Cài thư viện và build..."
  BUILDING=1
  npm install --production=false
  npx prisma generate 2>/dev/null || true
  if [ -n "${DATABASE_URL:-}" ] && [ "$DATABASE_URL" != "MY_DATABASE_URL" ]; then
    echo "Phát hiện DATABASE_URL, đồng bộ bảng (prisma db push)..."
    npx prisma db push --skip-generate 2>/dev/null || true
  fi
  npm run build
  BUILDING=0

  echo "[5/6] Khởi động lại bằng PM2..."
  command -v pm2 >/dev/null || sudo -n npm install -g pm2
  pm2 restart "$APP_NAME" 2>/dev/null || pm2 start ecosystem.config.cjs
  pm2 save

  echo "[6/6] Kiểm tra máy chủ..."
  local i ok=0
  for i in $(seq 1 "${HEALTH_TRIES:-20}"); do
    if curl -fsS -m 3 "http://127.0.0.1:${HEALTH_PORT:-3000}/api/health" >/dev/null 2>&1; then ok=1; break; fi
    sleep 1
  done
  [ "$ok" = 1 ] || die "Web không trả lời ở /api/health. Xem: pm2 logs $APP_NAME --lines 50"

  echo "=== XONG: nhánh $BRANCH, commit $(git rev-parse --short HEAD) (trước đó: ${old_commit:0:7}) ==="
  echo "Bản sao lưu: $BACKUP_DIR"
}

trap on_exit EXIT
main "$@"
exit 0
