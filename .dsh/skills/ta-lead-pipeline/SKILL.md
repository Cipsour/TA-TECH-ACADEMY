---
name: ta-lead-pipeline
description: Dùng khi sửa luồng đăng ký tư vấn/lead, thêm khoá học hoặc chương trình, đụng schema Prisma, hoặc chuẩn bị phát hành TA Tech Academy lên VPS.
---

# Luồng lead & nội dung tuyển sinh (TA Tech Academy)

## 1. Bản đồ luồng lead (đụng ở đâu là phải kiểm cả chuỗi)
```
Form trên trang (Admissions / RegistrationModal / PlacementTest)
  → POST /api/leads            (server.ts, validate input, công khai)
  → bảng leads                 (Prisma, status NEW/CONTACTED/CONVERTED)
  → GET /api/leads             (ADMIN, danh sách)
  → PATCH /api/leads/:id       (ADMIN, đổi status/notes)
  → GET /api/leads/export/csv  (ADMIN, token qua query)
```
Đổi một mắt xích ⇒ kiểm tra toàn bộ 6 mắt xích, kể cả nhãn trạng thái hiển thị trên UI.

## 2. Thêm / sửa khoá học
1. Sửa dữ liệu hiển thị ở `src/data/coursesData.ts` (hoặc `programs.ts`).
2. Nếu là khoá thật trong DB: thêm qua `courses` (id uuid, `slug` unique, `category`, `targetAge`, `duration`, `price`).
3. Kiểm tra 3 chỗ: trang chủ (CourseCatalog), trang tuyển sinh (Admissions), form đăng ký (dropdown `desiredCourse` khớp tên khoá).
4. Giá hiển thị và giá trong DB phải khớp — sai lệch này là lỗi hay gặp nhất.

## 3. Đụng schema Prisma
- Provider là **PostgreSQL** (`DATABASE_URL`), repo **không có** `prisma/migrations` → mọi thay đổi đi qua `npm run prisma:push`.
- Trước khi push: sao lưu DB; sau khi push: `npm run prisma:generate` + chạy lại server.
- `@@map` dùng tên bảng số nhiều (`users`, `courses`, `leads`…) — giữ nguyên, đừng đổi tên bảng khi chưa có kế hoạch migrate dữ liệu.
- Cập nhật `ARCHITECTURE.md` cùng lúc với schema.

## 4. Kiểm thử tối thiểu (không có test tự động cho các luồng này)
- [ ] `npm run lint` pass · `npm run build` pass.
- [ ] Gửi form thiếu SĐT / SĐT sai / email sai → lỗi tiếng Việt, không tạo lead rác.
- [ ] `POST /api/leads` rồi `GET /api/leads` (token ADMIN) thấy bản ghi mới.
- [ ] `PATCH` đổi NEW → CONTACTED → CONVERTED; xuất CSV mở được bằng Excel, đúng dấu tiếng Việt (UTF-8 BOM).
- [ ] Route ADMIN gọi không token → 401; token STUDENT → 403.

## 5. Phát hành
```powershell
npm run lint && npm run build
# VPS:
git pull --ff-only; npx prisma generate; npm run build; pm2 reload ecosystem.config.cjs
curl -fsS http://127.0.0.1:3000/api/health
```
- Không sửa `nginx.conf.example`, `ecosystem.config.cjs`, `deploy-server.sh` nếu không được yêu cầu.
- `JWT_SECRET` phải là 64 ký tự hex, thiếu là server không khởi động — đây là lỗi deploy phổ biến.

## 6. Cạm bẫy đã biết
- `data/*.json` (leads, bookings, users) là dữ liệu chạy thật, **đã bị gitignore** — không commit, không xoá trên môi trường thật.
- Token truyền qua `?token=` cho link CSV sẽ lọt vào access log Nginx; cân nhắc khi thêm route tải tệp mới.
- Thiếu rate limit cho `/api/leads` và `/api/auth/login` — nếu bổ sung, đặt trước router để không bị bypass.
