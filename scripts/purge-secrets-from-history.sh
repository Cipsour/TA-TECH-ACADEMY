#!/usr/bin/env bash
# Xoá secret khỏi TOÀN BỘ lịch sử git:
#   - data/users.json, data/leads.json (hash mật khẩu, dữ liệu khách)
#   - mật khẩu viết thẳng trong code (vd. password: '...' trong deploy_vps.js cũ)
#
# Cách dùng (trên máy có git + Python):
#   pip install git-filter-repo
#   bash scripts/purge-secrets-from-history.sh <repo-url>            # chỉ làm sạch & kiểm tra, KHÔNG push
#   bash scripts/purge-secrets-from-history.sh <repo-url> --push     # làm sạch rồi force-push mọi nhánh/tag
#
# CẢNH BÁO: --push ghi đè lịch sử trên GitHub. Mọi bản clone cũ (máy cá nhân, VPS) phải clone lại
# hoặc `git fetch && git reset --hard origin/main`. Xoá lịch sử KHÔNG thay thế việc đổi mật khẩu:
# repo từng public nên secret có thể đã bị sao chép.
set -Eeuo pipefail

REPO_URL="${1:?Thiếu repo URL, ví dụ: https://github.com/cipsour/ta-tech-academy.git}"
DO_PUSH="${2:-}"
command -v git-filter-repo >/dev/null || { echo "Cần cài: pip install git-filter-repo"; exit 1; }

WORK="$(mktemp -d)"
echo "==> Clone mirror vào $WORK/repo.git"
git clone --mirror "$REPO_URL" "$WORK/repo.git"
cd "$WORK/repo.git"

cat > "$WORK/replacements.txt" <<'EOF'
regex:(?i)(password|passwd|pwd)(\s*[:=]\s*)(['"`])[^'"`\s$<{]{6,}\3==>\1\2\3***REMOVED***\3
regex:("passwordHash"\s*:\s*")[^"]+(")==>\1***REMOVED***\2
EOF

echo "==> Xoá file dữ liệu khỏi lịch sử + thay chuỗi mật khẩu"
git filter-repo --force \
  --invert-paths --path data/users.json --path data/leads.json --path data/bookings.json \
  --replace-text "$WORK/replacements.txt"

echo "==> Kiểm tra lại"
if git log --all --format=%H -- data/users.json data/leads.json | grep -q .; then
  echo "❌ Vẫn còn data/*.json trong lịch sử"; exit 1
fi
if git grep -nIE "password:\s*'[^'*]{6,}'" $(git rev-list --all) -- '*.js' '*.ts' | grep -q .; then
  echo "❌ Vẫn còn mật khẩu dạng password: '...'"; exit 1
fi
echo "✅ Lịch sử đã sạch."

if [[ "$DO_PUSH" == "--push" ]]; then
  echo "==> Force-push mọi nhánh và tag lên $REPO_URL"
  git push --force --mirror "$REPO_URL"
  echo "✅ Đã push. Clone lại repo ở mọi máy."
else
  echo "Chưa push. Bản đã làm sạch ở: $WORK/repo.git"
  echo "Chạy lại với --push khi đã sẵn sàng ghi đè lịch sử trên GitHub."
fi
