#!/usr/bin/env bash
# Triển khai bản mới lên VPS: pull → build web → build API → migrate → restart → kiểm tra sức khoẻ → tự rollback nếu hỏng.
#   bash lms/scripts/deploy.sh              # bản mới nhất của nhánh hiện tại
#   bash lms/scripts/deploy.sh --first-run  # lần đầu (bỏ qua git pull)
set -euo pipefail
cd "$(dirname "$0")/.."
COMPOSE=(docker compose -f docker/compose.yml --env-file docker/.env)
WEBROOT=${LMS_WEBROOT:-/var/www/ta-lms/web}
DOMAIN=${LMS_DOMAIN:-lms.tuananhtinhoc.info.vn}
PREV=$(git rev-parse HEAD)

backup_db() { bash scripts/backup.sh || echo "Cảnh báo: backup trước deploy thất bại"; }
health() { for _ in $(seq 1 30); do curl -fsS http://127.0.0.1:4000/api/v1/health >/dev/null 2>&1 && return 0; sleep 2; done; return 1; }

if [ "${1:-}" != "--first-run" ]; then
  [ -z "$(git status --porcelain)" ] || { echo "Thư mục có thay đổi chưa commit, dừng."; exit 1; }
  git pull --ff-only
fi

echo "== Build web"
corepack enable
pnpm install --frozen-lockfile --filter @ta-lms/web...
pnpm --filter @ta-lms/web build
sudo rsync -a --delete apps/web/dist/ "$WEBROOT/"

echo "== Khởi động DB"
"${COMPOSE[@]}" up -d postgres redis
[ "${1:-}" = "--first-run" ] || backup_db

echo "== Build API + migrate"
"${COMPOSE[@]}" build api
"${COMPOSE[@]}" run --rm api npx prisma migrate deploy
"${COMPOSE[@]}" up -d api

echo "== Kiểm tra sức khoẻ"
if health; then
  echo "OK: API khoẻ, commit $(git rev-parse --short HEAD)"
  exit 0
fi

echo "LỖI: API không khoẻ. Đang quay về commit $PREV"
"${COMPOSE[@]}" logs --tail 40 api || true
if [ "${1:-}" != "--first-run" ]; then
  git checkout -q "$PREV"
  "${COMPOSE[@]}" build api && "${COMPOSE[@]}" up -d api
  echo "Đã quay về $PREV (thư mục repo đang ở trạng thái detached HEAD; chạy 'git checkout -' khi đã sửa lỗi)."
fi
exit 1
