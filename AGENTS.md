# Project — TA Tech Academy (tuananhtinhoc.info.vn)

## Bàn giao giữa các phiên làm việc
- Trước mỗi yêu cầu, đọc [AI_HANDOFF.md](AI_HANDOFF.md) và [docs/BACKLOG.md](docs/BACKLOG.md), kiểm tra nhánh, trạng thái Git và các PR đang mở. Ưu tiên yêu cầu mới nhất của người dùng và trạng thái thực tế nếu nhật ký đã cũ.
- **Kiến trúc nền duy nhất là v2** (giao diện `src/components/home|layout|learn|lms|ai`, Vitest). Người dùng chốt ngày 24/12/2026. Kiến trúc Codex cũ (`School.tsx`, `Admissions.tsx`, `Discovery.tsx`, `server/academy.ts`) chỉ còn trong lịch sử Git; không dựng lại, chỉ chuyển từng tính năng sang v2.
- Trước khi chuyển nội dung giữa các nhánh, xem có phiên khác đang làm cùng việc không (PR đang mở, commit mới trên nhánh khác), để không chuyển hai chiều.
- Với mỗi việc được giao, ghi tiến độ vào `AI_HANDOFF.md` (mục mới ở trên cùng), kể cả khi chỉ kiểm tra hoặc bị chặn. Ghi việc đã làm, tệp, quyết định, kết quả kiểm tra, việc còn lại; phân biệt thay đổi trên máy, commit, push, triển khai. Không ghi bí mật hay nội dung `.env`.
- Nhật ký cũ (đến 24/12/2026) ở [docs/AI_HANDOFF_ARCHIVE.md](docs/AI_HANDOFF_ARCHIVE.md), chỉ mở khi cần tra cứu.
- Khi đưa thay đổi lên Git, đưa cả ghi chú bàn giao vào cùng đợt.

## Mục tiêu & người dùng
- Website tuyển sinh, tài liệu miễn phí, lộ trình học, Học cùng AI (48 bài) và LMS giao/nộp/chấm bài cho trung tâm Tin học của thầy Tuấn Anh.
- Người dùng: phụ huynh và học sinh lớp 3–12 (mobile), sinh viên/người đi làm, thầy (quản trị).
- Deploy: Ubuntu VPS, Nginx → PM2 → `dist/server.cjs` (127.0.0.1:3000). Xem `DEPLOYMENT_GUIDE.md`. VPS chạy chung LMS trường học (`lms-tuananhtinhoc`, port 3005): API mới của website phải thêm vào `deploy/nginx/ta-academy-api.conf`.

## Cấu trúc chính
- `src/App.tsx`, `src/lib/router.ts`: định tuyến phía client (`/`, `/lo-trinh`, `/tai-lieu`, `/hoc-online`, `/hoc-cung-ai`, `/phu-huynh`, `/hoc-vien`, `/quan-tri`).
- `src/components/home` trang chủ; `layout` khung trang; `learn` lộ trình và tài liệu; `lms` LMS học viên/thầy; `ai` Học cùng AI; `placement` bài test; `ui` thành phần dùng chung.
- Nội dung: `src/content/copy.ts`, `src/content/learn/**`, `src/content/ai/**`, `src/data/**`; tài liệu markdown ở `content/tai-lieu/`. Kịch bản video ở `content/kich-ban/`.
- Logic thuần ở `src/lib/**` (có test ở `src/lib/__tests__`).
- Server: `server.ts` (API công khai, tĩnh, SEO), `server/app.ts`, `server/lms/**` (LMS, auth), `server/db.ts`, `server/seo.ts`. Dữ liệu lưu file JSON trong `DATA_DIR` (mặc định `./data`); Prisma/PostgreSQL chỉ dùng cho lead nếu có `DATABASE_URL`.

## Lệnh chuẩn
```bash
pnpm exec prisma generate   # chạy một lần sau khi cài (pnpm chặn postinstall)
pnpm run lint               # tsc --noEmit
pnpm run lint:strict        # tsc strict
pnpm run test               # vitest run
pnpm run check-content      # kiểm tra nội dung
pnpm run build              # vite build + esbuild server
```

## Quy tắc riêng
- Trước khi báo hoàn thành: `lint`, `lint:strict`, `test`, `build` phải pass; báo kèm output ngắn. Thay đổi giao diện thì xem thử trên mobile và desktop.
- Không sửa `nginx.conf.example`, `ecosystem.config.cjs`, `deploy-server.sh`, `deploy_vps.js` nếu không được yêu cầu trực tiếp.
- Không đọc/in giá trị `.env`; chỉ đọc `.env.example`. Secret không bao giờ vào `src/` hay commit.
- API mới: validate input, trả JSON lỗi có `error`, route quản trị phải kiểm tra quyền.
- Nội dung marketing và bài học nằm trong `src/content`, `src/data` hoặc `content/`, không viết text dài trong component.
