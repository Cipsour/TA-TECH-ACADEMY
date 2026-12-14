# LMS TA Tech Academy

Nơi học sinh nhận bài, học, nộp bài, xem điểm. Đặc tả: SRS (bản Word), quyết định: `../docs/lms/01-quyet-dinh.md`, tiến độ: `../docs/lms/02-tien-do-va-ke-hoach.md`.

```
lms/
  apps/api/         Express 5 + Prisma (PostgreSQL 16) – REST /api/v1
  apps/web/         React 19 + Vite + Tailwind 4 – SPA lms.tuananhtinhoc.info.vn
  packages/shared/  Zod schema + logic nghiệp vụ thuần (hạn nộp, điểm, mã…) dùng chung FE/BE
  docker/           compose (postgres, api), Dockerfile, nginx vhost
  scripts/          check-vps.sh, backup.sh
```

## Chạy trên máy (Windows PowerShell 5.1, pnpm)

Cần: Node 22, pnpm 10, PostgreSQL 16 (cài bản Windows hoặc chạy Docker Desktop).

1. Tạo DB (psql):

```bash
psql -U postgres -c "CREATE USER lms WITH PASSWORD 'lms_dev' CREATEDB;" -c "CREATE DATABASE lms_dev OWNER lms;" -c "CREATE DATABASE lms_test OWNER lms;"
```

2. Cài và tạo bảng:

```bash
cd lms; pnpm install; Copy-Item apps/api/.env.example apps/api/.env; pnpm --filter @ta-lms/api db:deploy
```

3. Tạo tài khoản admin (mật khẩu ≥ 12 ký tự, đặt qua biến môi trường để không lưu vào lịch sử lệnh):

```bash
$env:ADMIN_PASSWORD = Read-Host "Mật khẩu admin"; pnpm --filter @ta-lms/api seed:admin --username tuananh --name "Thầy Tuấn Anh"
```

4. Chạy (2 cửa sổ):

```bash
pnpm dev:api
```

```bash
pnpm dev:web
```

Mở http://localhost:5173 → đăng nhập bằng `tuananh`.

## Kiểm tra trước khi commit

```bash
pnpm check
```

Gồm: `tsc --noEmit` cả 3 package, ESLint, test (shared: unit + coverage ≥ 80 %; api: tích hợp trên `lms_test`, DB bị xoá sạch mỗi lần chạy; web: component).

## Triển khai lên VPS (lần đầu)

1. `bash lms/scripts/check-vps.sh` – kiểm tra CPU/RAM/Docker/Nginx/DNS.
2. DNS: bản ghi A `lms` → IP VPS.
3. `cp lms/docker/.env.example lms/docker/.env` rồi điền `POSTGRES_PASSWORD` (`openssl rand -base64 32`) và `STORAGE_SIGNING_SECRET` (`openssl rand -base64 48`).
4. Khởi động DB + tạo bảng + chạy API:

```bash
cd lms && docker compose -f docker/compose.yml --env-file docker/.env up -d postgres
```

```bash
docker compose -f docker/compose.yml --env-file docker/.env run --rm api npx prisma migrate deploy
```

```bash
docker compose -f docker/compose.yml --env-file docker/.env up -d --build api
```

5. Tạo admin (nhập mật khẩu khi được hỏi, không lưu vào lịch sử lệnh):

```bash
read -rs ADMIN_PASSWORD && export ADMIN_PASSWORD && docker compose -f docker/compose.yml --env-file docker/.env run --rm -e ADMIN_PASSWORD api node dist/create-admin.js --username tuananh --name "Thầy Tuấn Anh"
```

6. Web: `pnpm --filter @ta-lms/web build` → copy `apps/web/dist/*` vào `/var/www/ta-lms/web`.
7. Nginx: copy `docker/nginx-lms.conf` vào `sites-available`, bật site, `sudo certbot --nginx -d lms.tuananhtinhoc.info.vn`.
8. Backup: `crontab -e` → `30 2 * * * /opt/ta-lms/lms/scripts/backup.sh`.

## Lưu file bài nộp

- Mặc định `STORAGE_DRIVER=local`: file nằm trong volume Docker `storagedata` của VPS, trình duyệt tải lên qua `/api/v1/storage/` bằng URL ký (hết hạn 10 phút). **`backup.sh` chỉ sao lưu DB**; với driver local cần sao lưu thêm volume này (ví dụ `docker run --rm -v ta-lms_storagedata:/d -v /var/backups/ta-lms:/b alpine tar czf /b/storage-$(date +%F).tgz -C /d .`).
- Khuyến nghị khi có nhiều lớp: Cloudflare R2. Tạo bucket riêng tư, tạo API token (Object Read & Write), điền `STORAGE_DRIVER=s3`, `S3_ENDPOINT=https://<account>.r2.cloudflarestorage.com`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`. Cấu hình CORS của bucket:

```json
[{"AllowedOrigins":["https://lms.tuananhtinhoc.info.vn"],"AllowedMethods":["PUT","GET"],"AllowedHeaders":["*"],"MaxAgeSeconds":3600}]
```

## Đăng nhập Google (tuỳ chọn)

Google Cloud Console → APIs & Services → Credentials → OAuth client (Web). Authorized redirect URI: `https://lms.tuananhtinhoc.info.vn/api/v1/auth/google/callback`. Điền `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` vào `docker/.env`; nút Google trên trang đăng nhập tự hiện khi có đủ cả hai. Tài khoản Google mới chỉ được tạo khi học sinh tick đồng ý chính sách quyền riêng tư.

## Kiểm thử tải và khôi phục

```bash
# 40 HS nộp file 10 MB đồng thời vào server đang chạy (cần DB dev có dữ liệu mẫu do chính script tạo)
pnpm --filter @ta-lms/api loadtest
```

```bash
# Diễn tập khôi phục: nạp bản backup mới nhất vào DB tạm rồi đếm bảng. Làm mỗi quý.
bash scripts/restore-drill.sh
```

## Quy ước

- Kiểm tra quyền **ở server** cho mọi API; HS gọi tài nguyên không phải của mình → 404 (không lộ tồn tại).
- Mọi body/query validate bằng schema trong `packages/shared`; lỗi trả `{ code, message, fields? }` tiếng Việt.
- Thời gian lưu UTC, so hạn và hiển thị theo giờ Việt Nam (`packages/shared/src/domain/time.ts`).
- Thao tác nhạy cảm (đặt lại mật khẩu, khoá tài khoản, sửa điểm…) ghi `audit_logs`.
- Không commit `.env`; secret chỉ nằm trên VPS.
