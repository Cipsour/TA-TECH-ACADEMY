#!/usr/bin/env bash
# Sinh lms/docker/.env với mật khẩu ngẫu nhiên (không in ra màn hình, quyền 600). Không ghi đè file đã có.
# Tuỳ chọn: S3_* và GOOGLE_* truyền qua biến môi trường khi chạy, ví dụ:
#   GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... bash lms/scripts/gen-env.sh
set -euo pipefail
OUT="$(dirname "$0")/../docker/.env"
[ -e "$OUT" ] && { echo "Đã có $OUT, không ghi đè. Xoá thủ công nếu muốn sinh lại." >&2; exit 1; }
umask 077
{
  echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)"
  echo "STORAGE_SIGNING_SECRET=$(openssl rand -base64 48 | tr -d '\n')"
  echo "STORAGE_DRIVER=${STORAGE_DRIVER:-local}"
  echo "S3_ENDPOINT=${S3_ENDPOINT:-}"
  echo "S3_BUCKET=${S3_BUCKET:-}"
  echo "S3_ACCESS_KEY_ID=${S3_ACCESS_KEY_ID:-}"
  echo "S3_SECRET_ACCESS_KEY=${S3_SECRET_ACCESS_KEY:-}"
  echo "GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID:-}"
  echo "GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET:-}"
} > "$OUT"
echo "Đã tạo $OUT (quyền 600). Chế độ file: ${STORAGE_DRIVER:-local}; Google: $([ -n "${GOOGLE_CLIENT_ID:-}" ] && echo bật || echo tắt)."
