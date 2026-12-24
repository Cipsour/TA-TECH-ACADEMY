# Kế hoạch tổng hợp: Lộ trình + bài tập học AI (bản chờ duyệt)

Nguồn: A1 (nguồn tham khảo), A2 (lộ trình), A3 (30 bài tập), A4 (fact-check), A5 (đối chiếu 48 kịch bản), A6 (thiết kế web). Tất cả là bản nháp, chưa lên web.

## Đã có
- Web: 6 hướng dẫn "Học cùng AI" (đã vào `main`, chưa deploy).
- Nháp: lộ trình 3 cấp (THCS 7, THPT 8, SV 8 bài), 30 bài tập (15 dòng đánh dấu 🔍 bắt lỗi AI), 32 nguồn, thiết kế web.

## Việc làm sau khi duyệt (giai đoạn C)
1. Sửa kịch bản theo A4 (10 mục sửa gấp, mâu thuẫn SUPABASE_SECRET_KEY: chương 6 đúng, chương 9 cần sửa).
2. Kiểm chứng lại dữ kiện thật trong A3 và nguồn A1 bằng trang gốc.
3. Viết `src/data/ai/*` (type strict, validateCatalog) + `src/lib/aiProgress.ts` (localStorage) + test.
4. Giao diện: tab 3 cấp, tiến độ, bài tập tự chấm theo rubric, khối nguồn tham khảo; hash `#hoc-cung-ai/<cấp>/<id>`.
5. Viết thêm 8 bài còn thiếu (T1, T6, P5, P7, S1–S4); tái dùng 6 aiGuides.
6. Test, build, chụp ảnh mobile/desktop, commit nhánh, gộp main khi anh duyệt.

## Cần anh quyết
1. Độ dài bài: giữ hai lớp (tóm tắt 150–300 chữ trên web, bản đầy đủ 400–600 từ).
2. Độ tuổi: nhiều công cụ AI yêu cầu từ 13 hoặc 18 tuổi; THCS dùng thế nào (có phụ huynh/giáo viên cùng thao tác?).
3. Lọc "Tất cả": giữ hay bỏ. Ngưỡng đạt mặc định: 60%? Có làm huy hiệu hoàn thành không?
4. Giấy phép: khóa AI Fluency của Anthropic là CC BY-NC-SA (phi thương mại): chỉ dẫn link, không chép.
5. Lộ trình 12 tuần (24 bài) hay đủ 48 bài như bản anh tải lên?
6. Thiếu kênh YouTube/cá nhân tiếng Việt uy tín: anh có kênh nào muốn đưa vào không?

## Hạn chế cần biết
- 32 nguồn A1 chỉ thấy URL trong kết quả tìm kiếm, chưa mở toàn văn.
- A4 kiểm 73 mệnh đề: 41 đúng, 2 sai, 9 lỗi thời, 21 không xác minh được; chỉ ~1/3 "đúng" dựa trang chính thức.
- Số dòng agent tự báo lệch số dòng thật ở vài file (A1 95 vs 66; A2 125 vs 95); nội dung chưa được tôi đọc hết.
