#!/usr/bin/env bash
# Kiểm tra VPS trước khi cài LMS (Q-11). Chạy: bash lms/scripts/check-vps.sh
set -u
ok() { printf '  [OK]  %s\n' "$1"; }
warn() { printf '  [!!]  %s\n' "$1"; }

echo "== Cấu hình VPS =="
cpus=$(nproc); mem_mb=$(free -m | awk '/Mem:/ {print $2}'); disk_gb=$(df -BG --output=avail / | tail -1 | tr -dc '0-9')
[ "$cpus" -ge 2 ] && ok "CPU: $cpus vCPU" || warn "CPU: $cpus vCPU (khuyến nghị ≥ 2)"
[ "$mem_mb" -ge 3500 ] && ok "RAM: ${mem_mb} MB" || warn "RAM: ${mem_mb} MB (khuyến nghị ≥ 4 GB)"
[ "$disk_gb" -ge 20 ] && ok "Ổ trống: ${disk_gb} GB" || warn "Ổ trống: ${disk_gb} GB (khuyến nghị ≥ 20 GB; bài nộp lưu R2)"
. /etc/os-release 2>/dev/null && ok "OS: ${PRETTY_NAME:-không rõ}"
command -v docker >/dev/null && ok "Docker: $(docker --version)" || warn "Chưa cài Docker"
docker compose version >/dev/null 2>&1 && ok "Docker Compose có sẵn" || warn "Chưa có docker compose plugin"
command -v nginx >/dev/null && ok "Nginx: $(nginx -v 2>&1)" || warn "Chưa cài Nginx"
command -v certbot >/dev/null && ok "Certbot có sẵn" || warn "Chưa cài certbot"
ss -ltn 2>/dev/null | grep -q ':4000 ' && warn "Cổng 4000 đang bị dùng" || ok "Cổng 4000 trống"
getent hosts lms.tuananhtinhoc.info.vn >/dev/null && ok "DNS lms.tuananhtinhoc.info.vn đã trỏ" || warn "Chưa có bản ghi DNS lms."
