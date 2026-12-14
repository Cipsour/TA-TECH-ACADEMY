#!/usr/bin/env bash
# Kiểm tra nhanh sau khi triển khai (chạy từ bất kỳ máy nào): bash lms/scripts/verify-deploy.sh [domain]
set -u
D=${1:-lms.tuananhtinhoc.info.vn}
fail=0
check() { if eval "$2" >/dev/null 2>&1; then printf '  [OK]  %s\n' "$1"; else printf '  [LỖI] %s\n' "$1"; fail=1; fi; }
check "HTTPS trả 200"                  "curl -fsS -o /dev/null https://$D/"
check "HTTP chuyển sang HTTPS"         "curl -sI http://$D/ | grep -qi '^location: https://'"
check "API health"                     "curl -fsS https://$D/api/v1/health | grep -q '\"ok\"'"
check "/auth/me trả user:null khi chưa đăng nhập" "curl -fsS https://$D/api/v1/auth/me | grep -q '\"user\":null'"
check "Header HSTS"                    "curl -sI https://$D/ | grep -qi '^strict-transport-security'"
check "Header CSP"                     "curl -sI https://$D/ | grep -qi '^content-security-policy'"
check "POST không Origin bị chặn (CSRF)" "[ \"\$(curl -s -o /dev/null -w '%{http_code}' -X POST https://$D/api/v1/auth/logout)\" = 403 ]"
check "Cổng Postgres không mở ra ngoài" "! timeout 3 bash -c '</dev/tcp/$D/5432'"
check "Chứng chỉ còn hạn > 14 ngày"   "echo | openssl s_client -connect $D:443 -servername $D 2>/dev/null | openssl x509 -noout -checkend 1209600"
exit $fail
