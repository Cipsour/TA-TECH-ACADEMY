# Nhật ký bàn giao TA Tech Academy

Đọc mục mới nhất trước khi làm việc. Đối chiếu với [AGENTS.md](AGENTS.md), yêu cầu mới nhất của người dùng và kết quả các lệnh sau.

```powershell
git status -sb
git branch -vv
git log -4 --oneline --decorate
```

## 17/12/2026 — Gộp nhánh Codex với `main`, gỡ mật khẩu VPS bị lộ

- **Yêu cầu được duyệt.** Lấy `codex/ai-careers-article` làm nền, chuyển sang các phần riêng còn giá trị của `main`, gộp vào `main` qua pull request. Gỡ mật khẩu VPS đang lộ.
- **Tiến độ Học cùng AI.** Đủ 48/48 bài trong `src/data/aiLessons.ts` (khóa 1–48), không còn bài thiếu. Chưa phát hành trên VPS.
- **Bảo mật.** Repo đang public. `deploy_vps.js` trên `main` cũ (từ `aff7144`) ghi thẳng host, user và mật khẩu SSH. Bản gộp dùng `deploy_vps.js` của Codex: SSH bằng khóa qua biến `ACADEMY_SSH_TARGET`, không còn mật khẩu. Mật khẩu cũ **vẫn còn trong lịch sử Git**, nên chủ dự án phải đổi mật khẩu VPS và tắt đăng nhập SSH bằng mật khẩu. Chưa xác minh đã đổi. Không viết lại lịch sử `main`. Commit `01c2a04` là bản sửa tạm trước khi gộp, đã được thay bằng bản của Codex.
- **Cách gộp** trên nhánh `claude/keen-sagan-8yqthf`, merge commit từ `origin/codex/ai-careers-article`:
  - 26 file xung đột và `deploy_vps.js`: lấy bản Codex.
  - Giữ từ `main`: 43 kịch bản trong `content/kich-ban/` (21 Claude Zero, 13 bài chủ đề, 9 bản tin), `docs/design/UI-SPEC-v2.md` và số buổi mới trong `src/data/roadmapData.ts` (HP1–HP6 mỗi học phần 10 buổi, HP7 12 buổi). **Cần chủ dự án xác nhận số buổi.**
  - Bỏ 50 file giao diện v2 và bộ test Vitest chỉ có ở `main` (`src/components/home|layout|ui|dialogs`, `src/lib`, `vitest.config.ts`, `tsconfig.strict.json`, `scripts/check-content.ts`…). Các file này vẫn còn trong lịch sử Git nếu cần lấy lại ý tưởng.
  - Bảo mật của `main` đã có sẵn trong Codex: JWT_SECRET bắt buộc, rate limit, PM2 một instance, `data/*.json` bị bỏ qua, chặn tài khoản mẫu. Bổ sung thêm: `AUTH_SALT` bắt buộc tối thiểu 16 ký tự khi production, kiểm tra lúc khởi động trong `server.ts` và trong `hashPassword` ở `server/db.ts`. Đã thêm test vào `tests/school-flow.test.mjs` và ghi chú vào `.env.example` và `DEPLOYMENT_GUIDE.md`.
- **Lưu ý khi triển khai.** Nếu VPS đang chạy mà chưa đặt `AUTH_SALT`, các mật khẩu hiện có được băm bằng giá trị dự phòng cũ. Đặt `AUTH_SALT` mới sẽ làm các mật khẩu đó không còn khớp, nên cần tạo lại tài khoản bằng `--create-admin` hoặc đặt lại mật khẩu.
- **Đã thử và bỏ.** Bật `strict: true` trong `tsconfig.json` sinh ra 3.193 lỗi TS (nhiều nhất ở `School.tsx`, `Admissions.tsx`, `InteractiveLessonPlayer.tsx`). Giữ cấu hình của Codex, để bật strict thành một việc riêng.
- **Kiểm tra trên container Linux (pnpm).** `lint` đạt sau `prisma generate`, `build` thành công với 2.119 mô-đun, `test` đạt 30/30, `git diff --check` sạch.
- **Việc tiếp theo.** Chủ dự án duyệt pull request vào `main`. Đổi mật khẩu VPS, đặt `AUTH_SALT` và `ACADEMY_SSH_TARGET`. Đường dẫn deploy trong `deploy_vps.js` của Codex là `/var/www/TA-TECH-ACADEMY`, còn bản cũ là `/var/www/tuananhtinhoc-academy`: kiểm tra đúng thư mục trên VPS trước khi deploy. Nhánh `vps-live` vẫn tách riêng, chưa gộp.

## 16/12/2026 — Đưa bản cập nhật lên Git và duy trì nhật ký

- Người dùng đã duyệt đẩy nhánh `codex/ai-careers-article` lên [Cipsour/TA-TECH-ACADEMY](https://github.com/Cipsour/TA-TECH-ACADEMY). Giữ nguyên `main`. Chưa triển khai VPS.
- Bản trên máy và `origin/main` có hai hướng phát triển khác nhau. Tại lần đối chiếu đầu tiên, hai bên có 16 và 14 commit riêng. Nhánh mới gom bản website đã kiểm thử vào `25d51f9`, sau đó thêm bài hướng nghiệp ở `7bb16e7`. Nhánh `main` cục bộ ban đầu vẫn ở `080f150`.
- **Đã xác minh trên GitHub.** Cả hai commit website đã lên nhánh mới, đầu nhánh lúc kiểm tra là `7bb16e7`. Nhánh `main` từ xa vẫn ở `6d89363`. Nhật ký này được bổ sung trong commit tài liệu tiếp theo. Kiểm tra trạng thái mới nhất bằng `git rev-parse HEAD` và `git ls-remote origin refs/heads/codex/ai-careers-article refs/heads/main`.
- **Kiểm tra lại khi bàn giao.** `npm run lint` đạt, `npm run build` thành công với 2.119 mô-đun, `npm run test` đạt 30/30. Chưa hợp nhất vào `main` và chưa phát hành trên website công khai.
- Đã liên kết nhật ký này từ `README.md` và đặt quy tắc cập nhật trong `AGENTS.md`. Tệp `.gitignore`, `CLAUDE.md` và `Ban-duyet-noi-dung-TA-Studio.docx` có thay đổi riêng từ trước. Giữ nguyên chúng khi làm việc với bài viết.
- **Lưu ý bảo mật.** Bản cũ của `deploy_vps.js` trên `origin/main` có thông tin xác thực ghi trực tiếp trong mã. Đã báo chủ dự án. Chưa xác minh việc đổi thông tin xác thực. Không sao chép giá trị vào nhật ký hay đưa lại bản cũ vào mã.
- **Khi được yêu cầu hợp nhất**, lấy trạng thái Git mới nhất và so sánh `git diff --stat origin/main HEAD`. Rà riêng giao diện, định tuyến, máy chủ, kiểm thử và nội dung trong `content/` trên GitHub. Hai phiên bản có kiến trúc khác nhau nên cần kiểm tra kỹ phần giữ lại trước khi hợp nhất. Không ghi đè lịch sử nhánh chính.

## 16/12/2026 — Bài hướng nghiệp và bản tin mỗi sáng

- **Đã làm.** Bài miễn phí “Nghề nào khó bị AI thay thế?” ở `/kham-pha/nghe-nao-kho-bi-ai-thay-the` có 10 hướng phát triển, 12 vai trò AI và bài tập cho THCS, THPT, sinh viên. Đã thêm liên kết từ trang chủ, Góc khám phá và Hướng nghiệp. Không khẳng định nghề nào an toàn tuyệt đối hay hứa tăng năng suất 5–10 lần.
- **Nội dung và giao diện.** [Thông tin bài](src/data/articles.ts), [nội dung và nguồn](src/data/aiCareers.ts), [trang đọc](src/components/AiCareersArticle.tsx) và [giao diện](src/components/ai-careers.css). Định tuyến tại [App.tsx](src/App.tsx) và [routes.ts](src/routes.ts). Lối vào nằm trong [Admissions.tsx](src/components/Admissions.tsx) và [Discovery.tsx](src/components/Discovery.tsx).
- **Đã kiểm tra.** Lint và build đạt, 30/30 kiểm thử đạt. Đã mở từ cả ba lối vào và kiểm tra mục lục, bài tập, giao diện sáng/tối ở các chiều rộng 320, 390, 768 và 1366 px. [Kiểm thử SEO](tests/platform-hardening.test.mjs) kiểm tra tiêu đề, URL chuẩn và sitemap.
- **Bản tin.** Đã tạo lịch “Gợi ý bài viết miễn phí cho TA Tech Academy” lúc 07:00 giờ Việt Nam trong cuộc trò chuyện Codex. Mỗi ngày gửi ba đề tài có nguồn để chủ dự án chọn. Lịch nằm ngoài Git. Kiểm tra lịch sẵn có trước khi thay đổi để tránh tạo trùng. Không tự đăng đề tài chưa được chọn.
- **Khi có đề tài mới.** Xác nhận đề tài người dùng đã chọn, kiểm tra nguồn và ngày công bố. Thêm dữ liệu bài mới vào `src/data/`, đăng ký đường dẫn ở `src/routes.ts`, gắn trang đọc trong `src/App.tsx` và thêm liên kết phù hợp trong Góc khám phá. Giữ hoạt động các URL cũ. Kiểm tra trên điện thoại, thử mở URL trực tiếp, kiểm tra tiêu đề và sitemap.

## Kiểm tra trước khi bàn giao

Chạy từ thư mục gốc dự án. Các bài kiểm thử tích hợp dùng `dist/server.cjs`, vì vậy hãy build trước khi chạy test.

```powershell
npm run lint
npm run build
npm run test
git diff --check
git status -sb
```

Nếu kiểm thử báo `EACCES 127.0.0.1`, kiểm tra quyền kết nối máy chủ cục bộ của môi trường. Chạy lại khi có quyền và ghi đúng kết quả. Không dùng lỗi kết nối để kết luận chức năng đã đạt hay bị hỏng.

## Mẫu ghi cho mỗi yêu cầu

Thêm mục mới ngay trước mục gần nhất. Dùng ngày giờ Việt Nam. Cập nhật mục đang làm khi có kết quả mới. Không chép nguyên cuộc trò chuyện hoặc đầu ra chứa dữ liệu riêng tư.

```markdown
## DD/MM/YYYY — Tên công việc
- Yêu cầu và phạm vi được duyệt.
- Trạng thái hiện tại, việc đã làm, quyết định chính và tệp liên quan.
- Kiểm tra đã chạy, kết quả và phần chưa xác minh.
- Nhánh, commit đã biết, tình trạng GitHub và triển khai nếu có.
- Việc tiếp theo, cách thực hiện, vướng mắc hoặc quyết định cần người dùng.
```
