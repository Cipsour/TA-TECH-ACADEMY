# Nhật ký bàn giao TA Tech Academy

Đọc mục mới nhất trước khi làm việc. Đối chiếu với [AGENTS.md](AGENTS.md), yêu cầu mới nhất của người dùng và kết quả các lệnh sau.

```powershell
git status -sb
git branch -vv
git log -4 --oneline --decorate
```

## 27/12/2026 20:58 VN — Học cùng AI 05–10

- Tiếp đợt resetsAt=1798396790, còn 71%. Đã xác nhận 90fddbc trên origin. Chuyển 05–10 từ so hai cách sang đổi ngày chuyển tin, xếp chu trình nước, ghép lời kể, kéo cạnh hình, chia 15 phút và thử máy đoán theo màu nền. Tổng 16 mô hình riêng, 32 bài so hai cách.
- AiLab.tsx, AiExperiments.tsx, ai-learning.css, aiTrials.ts, ai-trials.test.mjs. Lint và build đạt, 33/33 test đạt khi tắt Gemini riêng tiến trình thử như ghi chú trước. Chrome 01, 05–10 đạt ở 360 px theme-dark giảm chuyển động và 1280 px sáng, dùng bàn phím, không tràn ngang. Đã sửa URL thử bài 10 và chạy lại. Chưa thử điện thoại thật.
- Mốc tiếp theo 11–14, thử thao tác nộp giả lập, quyền đọc, xác minh tin thoại và lịch hạn nộp. Chưa rà bù nguồn, chưa deploy. Đối chiếu SHA sau push trên codex/ai-careers-article.

## 27/12/2026 20:50 VN — Học cùng AI 01–48

- resetsAt=1798396790, mở lúc 20:39 ở 100%, còn 81% lúc kiểm tra. Đã chạy thử đủ 48 bài. Rà 7 mô hình 01/15/17/18/23/30/48, thêm bánh phân số 02, chọn dữ kiện 03, ghép yêu cầu 04 và 38 tình huống so hai cách. Bài 08/19/37/43/47 có thêm lưới đếm.
- Tệp src/components/AiLab.tsx, AiReader.tsx, ai-learning.css, src/data/aiTrials.ts và tests/ai-trials.test.mjs. Giữ bài, sản phẩm và lời giải trong aiLessons.ts, câu biên tập trong aiCases.ts.
- Lint và build đạt. Test 33/33 khi tắt GEMINI_API_KEY riêng tiến trình thử. Với môi trường mặc định, tests/local-advisor.test.mjs:29 nhận 3 thay vì 2 lần gọi. Không sửa cấu hình. Chrome cục bộ không đăng nhập, bàn phím 360 px (ưu tiên tối, giảm chuyển động) và 1280 px (sáng), 01–48 thay đổi kết quả, không tràn ngang khối thực hành. Đếm lại lưới sau khi thêm. Chưa kiểm trên điện thoại thật hoặc xác nhận màu tối thủ công.
- Chuẩn bị commit riêng trên codex/ai-careers-article. Kiểm tra SHA từ xa trước khi tiếp tục. Không triển khai. Lượt sau rà trực quan màu tối từ 01, nâng các lựa chọn chữ thành thao tác trực tiếp từ 05, rồi mới rà bù nguồn.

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
