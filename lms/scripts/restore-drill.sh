#!/usr/bin/env bash
# Diễn tập khôi phục: nạp bản backup mới nhất vào một DB TẠM, đếm bảng/dòng rồi xoá DB tạm.
# Không đụng DB đang chạy. Làm mỗi quý để chắc chắn backup dùng được (SRS mục 9).
#   bash lms/scripts/restore-drill.sh            # dùng container compose "postgres"
#   PSQL_DIRECT=1 PGUSER=lms PGPASSWORD=... bash lms/scripts/restore-drill.sh   # Postgres cài trực tiếp
set -euo pipefail
DIR=${BACKUP_DIR:-/var/backups/ta-lms}
LATEST=$(ls -1t "$DIR"/lms-*.sql.gz 2>/dev/null | head -n1 || true)
[ -n "$LATEST" ] || { echo "Không có backup trong $DIR" >&2; exit 1; }
TMP="lms_restore_drill_$(date +%s)"
if [ "${PSQL_DIRECT:-}" = "1" ]; then
  PSQL=(psql -h "${PGHOST:-localhost}" -d postgres -v ON_ERROR_STOP=1 -q)
  DBPSQL=(psql -h "${PGHOST:-localhost}" -d "$TMP" -v ON_ERROR_STOP=1 -q)
else
  C=(docker compose -f "$(dirname "$0")/../docker/compose.yml" exec -T postgres)
  PSQL=("${C[@]}" psql -U lms -d postgres -v ON_ERROR_STOP=1 -q)
  DBPSQL=("${C[@]}" psql -U lms -d "$TMP" -v ON_ERROR_STOP=1 -q)
fi
cleanup() { "${PSQL[@]}" -c "DROP DATABASE IF EXISTS \"$TMP\"" >/dev/null 2>&1 || true; }
trap cleanup EXIT
echo "Backup: $LATEST ($(du -h "$LATEST" | cut -f1), $(date -r "$LATEST" '+%d/%m/%Y %H:%M'))"
"${PSQL[@]}" -c "CREATE DATABASE \"$TMP\""
gunzip -c "$LATEST" | "${DBPSQL[@]}" >/dev/null
TABLES=$("${DBPSQL[@]}" -At -c "SELECT count(*) FROM information_schema.tables WHERE table_schema='public'")
USERS=$("${DBPSQL[@]}" -At -c "SELECT count(*) FROM users")
SUBS=$("${DBPSQL[@]}" -At -c "SELECT count(*) FROM submissions")
GRADES=$("${DBPSQL[@]}" -At -c "SELECT count(*) FROM grades")
echo "Khôi phục OK: $TABLES bảng · $USERS người dùng · $SUBS bài nộp · $GRADES điểm"
[ "$TABLES" -ge 20 ] && [ "$USERS" -ge 1 ] || { echo "Dữ liệu khôi phục có vẻ thiếu" >&2; exit 1; }
echo "Đã dọn DB tạm. Ghi kết quả diễn tập vào sổ vận hành."
