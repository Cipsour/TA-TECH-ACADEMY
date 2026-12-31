#!/bin/bash
# Sao lưu hằng ngày dữ liệu website và LMS trường học trên VPS. Không dừng web.
# Cài cron và cách khôi phục: DEPLOYMENT_GUIDE.md, mục "Sao lưu hằng ngày".
#   APP_DIR, LMS_DB, BACKUP_ROOT, KEEP (số bản giữ lại), MIN_FREE_MB: đổi bằng biến môi trường.
# LMS_DB="" thì bỏ qua LMS. Không sao lưu .env: hãy tự cất một bản ở nơi an toàn.
set -euo pipefail
umask 077

APP_DIR="${APP_DIR:-/var/www/TA-TECH-ACADEMY}"
LMS_DB="${LMS_DB-/home/ubuntu/lms-tuananhtinhoc/lms.db}"
BACKUP_ROOT="${BACKUP_ROOT:-$HOME/ta-daily-backups}"
KEEP="${KEEP:-14}"
MIN_FREE_MB="${MIN_FREE_MB:-1024}"
NAME="ta-$(date +%Y%m%d-%H%M%S)"
WORK=""

die() { echo "[SAO LƯU] LỖI: $*" >&2; exit 1; }
cleanup() { if [ -n "$WORK" ]; then rm -rf "$WORK"; fi; }
trap cleanup EXIT

# Chụp SQLite an toàn khi ứng dụng đang ghi (cp thường có thể ra file hỏng), rồi kiểm tra lại bản chụp.
snapshot_db() {
  NODE_NO_WARNINGS=1 node -e '
    const { DatabaseSync } = require("node:sqlite");
    const [src, dest] = process.argv.slice(1);
    const db = new DatabaseSync(src, { readOnly: true });
    db.exec("PRAGMA busy_timeout = 10000");
    db.prepare("VACUUM INTO ?").run(dest);
    db.close();
    const copy = new DatabaseSync(dest, { readOnly: true });
    const result = Object.values(copy.prepare("PRAGMA integrity_check").get())[0];
    copy.close();
    if (result !== "ok") throw new Error("integrity_check: " + result);
  ' "$1" "$2"
}

[[ "$KEEP" =~ ^[1-9][0-9]*$ ]] || die "KEEP phải là số nguyên từ 1."
[[ "$MIN_FREE_MB" =~ ^[0-9]+$ ]] || die "MIN_FREE_MB phải là số."
command -v node >/dev/null || die "Không thấy node trong PATH (cron có PATH riêng, xem DEPLOYMENT_GUIDE.md)."
cd "$APP_DIR" || die "Không vào được $APP_DIR."
DATA="$(node -e '
  if (require("fs").existsSync(".env")) process.loadEnvFile(".env");
  console.log(require("path").resolve(process.env.DATA_DIR || "data"));
')"
[ -d "$DATA" ] || die "Không thấy thư mục dữ liệu $DATA."
if [ -n "$LMS_DB" ] && [ ! -f "$LMS_DB" ]; then die "Không thấy $LMS_DB. Đặt LMS_DB đúng đường dẫn, hoặc LMS_DB= để bỏ qua LMS."; fi

mkdir -p "$BACKUP_ROOT"
exec 9>"$BACKUP_ROOT/.lock"
flock -n 9 || die "Một lần sao lưu khác đang chạy."

# Cần chỗ cho bản tạm và file nén, cộng phần chừa lại cho web
need_mb=$(( $(du -sm "$DATA" | cut -f1) * 2 + MIN_FREE_MB ))
if [ -n "$LMS_DB" ]; then need_mb=$(( need_mb + $(du -m "$LMS_DB" | cut -f1) * 2 )); fi
free_mb="$(df -Pm "$BACKUP_ROOT" | awk 'NR==2 {print $4}')"
[ "$free_mb" -ge "$need_mb" ] || die "Đĩa còn ${free_mb} MB, cần ${need_mb} MB. Dọn bớt rồi chạy lại; các bản cũ vẫn giữ nguyên."

WORK="$(mktemp -d "$BACKUP_ROOT/.tam-XXXXXX")"
mkdir "$WORK/$NAME"
cp -a "$DATA" "$WORK/$NAME/data"
while IFS= read -r -d '' db; do
  rel="${db#"$DATA"/}"
  rm -f "$WORK/$NAME/data/$rel" "$WORK/$NAME/data/$rel-wal" "$WORK/$NAME/data/$rel-shm"
  snapshot_db "$db" "$WORK/$NAME/data/$rel" || die "Không chụp được $db."
done < <(find "$DATA" -type f -name '*.sqlite' -print0)
if [ -n "$LMS_DB" ]; then snapshot_db "$LMS_DB" "$WORK/$NAME/lms.db" || die "Không chụp được $LMS_DB."; fi

tar -czf "$WORK/$NAME.tar.gz" -C "$WORK" "$NAME"
tar -tzf "$WORK/$NAME.tar.gz" >/dev/null
mv "$WORK/$NAME.tar.gz" "$BACKUP_ROOT/$NAME.tar.gz"

# Chỉ dọn bản cũ sau khi bản mới đã xong; chỉ đụng file do script này tạo
find "$BACKUP_ROOT" -maxdepth 1 -type f -name 'ta-????????-??????.tar.gz' | sort -r | tail -n "+$((KEEP + 1))" | xargs -r -d '\n' rm -f

echo "[SAO LƯU] Xong: $BACKUP_ROOT/$NAME.tar.gz ($(du -h "$BACKUP_ROOT/$NAME.tar.gz" | cut -f1))"
