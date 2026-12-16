# Project — TA Tech Academy (Nexus IT & AI Academy)

## Bàn giao giữa các phiên làm việc
- Trước mỗi yêu cầu, đọc [AI_HANDOFF.md](AI_HANDOFF.md) và kiểm tra nhánh, trạng thái Git cùng các thay đổi có sẵn. Ưu tiên yêu cầu mới nhất của người dùng và trạng thái thực tế nếu nhật ký đã cũ.
- Với mỗi việc được giao, ghi tiến độ vào `AI_HANDOFF.md`, kể cả khi chỉ kiểm tra, đang làm dở hoặc bị chặn. Cập nhật khi có thay đổi quan trọng và trước khi kết thúc phiên. Giữ các mục cũ theo thứ tự mới nhất ở trên.
- Ghi rõ việc đã làm, tệp liên quan, quyết định, kết quả kiểm tra, việc còn lại và cách để AI sau tiếp tục. Phân biệt thay đổi trên máy, commit, push và triển khai. Không ghi bí mật, dữ liệu cá nhân hay nội dung `.env`.
- Khi được yêu cầu đưa thay đổi lên Git, đưa cả ghi chú bàn giao liên quan vào cùng đợt cập nhật.

## Mục tiêu & người dùng
- Website tuyển sinh + cổng học tập cho trung tâm Tin học & AI: giới thiệu khoá, lộ trình, đội ngũ, dự án học sinh, đăng ký tư vấn, bài kiểm tra xếp lớp, đăng nhập học viên.
- Người dùng chính: phụ huynh & học sinh cấp 2–3 (mobile), giáo viên/Admin xem lead.
- Domain/Deploy: `https://tuananhtinhoc.info.vn` — Ubuntu VPS, Nginx → PM2 (`tuananhtinhoc-academy`) → `dist/server.cjs` tại `127.0.0.1:3000`.

## Tech stack thật của repo
- Frontend: React 19 + TypeScript + Vite 6 + Tailwind CSS 4 (`@tailwindcss/vite`), `lucide-react`, `motion`.
- Backend: Express 4 (`server.ts`), Prisma 6 + **PostgreSQL** (`DATABASE_URL`), `nodemailer`, `@google/genai`.
- Dev chạy `tsx server.ts` (Vite middleware); production build: `vite build` + esbuild bundle `server.ts` → `dist/server.cjs`.

## Cấu trúc chính
- `src/App.tsx`, `src/main.tsx` — shell & routing phía client; `src/index.css` — Tailwind + theme.
- `src/components/` — các section (School, Admissions, Discovery, CourseCatalog, PlacementTest, LoginModal, RegistrationModal, RoadmapTimeline, StudentProjects, WorkflowSection, FaqSection, AboutUs, ZaloQrCode) + CSS riêng từng khối.
- `src/data/` — nội dung tĩnh (courses, programs, projects, roadmap). `src/context/AuthContext.tsx` — phiên đăng nhập.
- `server.ts` — toàn bộ API + serve tĩnh; `prisma/schema.prisma` — schema DB.
- `docs kiến trúc`: `ARCHITECTURE.md`; hướng dẫn deploy: `DEPLOYMENT_GUIDE.md`.

## Lệnh chuẩn
```powershell
npm run dev            # tsx server.ts (dev, có Vite middleware)
npm run lint           # tsc --noEmit  ← bắt buộc pass
npm run test           # node --import tsx --test "tests/*.test.mjs"  ← bắt buộc pass
npm run build          # vite build + esbuild server bundle
npm run prisma:generate
npm run prisma:push    # đẩy schema lên Postgres
npm start              # chạy bản build
```

## Quy tắc riêng của dự án
- Trước khi báo hoàn thành: `npm run lint` **và** `npm run test` **và** `npm run build` phải pass; báo kèm output ngắn.
- Không sửa `nginx.conf.example`, `ecosystem.config.cjs`, `deploy-server.sh`, `deploy_vps.js` nếu không được yêu cầu trực tiếp.
- Không đọc/in giá trị `.env`; chỉ đọc `.env.example`. Secret không bao giờ vào `src/` hay commit.
- API mới phải: validate input, trả JSON lỗi có `error`, route quản trị đặt sau `requireAuth([...])`.
- Nội dung marketing nằm trong `src/data/*.ts` — sửa ở đó, không hardcode text dài trong component.
- Schema DB đổi thì cập nhật `ARCHITECTURE.md` cùng lúc.
