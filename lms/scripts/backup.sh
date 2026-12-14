#!/usr/bin/env bash
# Backup PostgreSQL LMS hằng ngày, giữ 30 bản (SRS mục 9). Cron: 30 2 * * * /opt/ta-lms/lms/scripts/backup.sh
# Bản ngoài VPS: đặt BACKUP_REMOTE (ví dụ "r2:ta-lms-backup") nếu đã cấu hình rclone.
set -euo pipefail
DIR=${BACKUP_DIR:-/var/backups/ta-lms}
mkdir -p "$DIR"
FILE="$DIR/lms-$(date +%Y%m%d-%H%M%S).sql.gz"
docker compose -f "$(dirname "$0")/../docker/compose.yml" exec -T postgres pg_dump -U lms -d lms --no-owner | gzip -9 > "$FILE"
[ -s "$FILE" ] || { echo "Backup rỗng: $FILE" >&2; exit 1; }
ls -1t "$DIR"/lms-*.sql.gz | tail -n +31 | xargs -r rm -f
if [ -n "${BACKUP_REMOTE:-}" ]; then rclone copy "$FILE" "$BACKUP_REMOTE/"; fi
echo "Đã backup: $FILE ($(du -h "$FILE" | cut -f1))"
