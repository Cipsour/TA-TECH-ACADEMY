# Claude 2.0: checklist tính năng và cách dùng (có thể đã lỗi thời)

- **Nguồn:** https://nhatanh.ai/claude-2-0 (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên (bản chính)
  - THCS (bản đơn giản): Claude có tab Chat và Code, tạo trang web hay tài liệu ngay trong khung chat, và chia việc cho nhiều phiên. Giao diện đổi nhanh, nên hãy hỏi Claude xem ứng dụng của bạn đang có gì. Đừng cài thứ gì khi chưa đọc kỹ.
- **Thời lượng:** 40 phút

## 1. Mục tiêu học
- Mô tả bố cục ứng dụng Claude (Chat, Code, Artifacts) và chọn đúng chỗ để làm việc.
- Viết prompt yêu cầu Claude tự kiểm tra kết quả và đưa bằng chứng.
- Hiểu rủi ro khi chạy nhiều phiên, dùng /goal và cài mod cộng đồng.

## 2. Dàn ý bài viết lại
1. **Hai tab: Chat và Code.** Theo bài, Cowork đã gộp vào Chat từ 16/9/2026. Code là nơi Claude làm việc trực tiếp với file trên máy. Hãy chọn một thư mục riêng cho mỗi dự án.
2. **Artifacts.** Artifact là file thật (tài liệu, slides, trang web) sửa được và chia sẻ bằng link. Ví dụ: đổi báo cáo tuần thành slides trong cuộc trò chuyện. Theo bài, tác giả tạo 223 artifact trong 60 ngày (cần kiểm chứng).
3. **Nhiều phiên cùng lúc.** Sub-session tách việc lớn thành phiên riêng và có thể nhắn tin với nhau. Đặt tên rõ cho từng phiên, ví dụ "Kịch bản video 7". Bài cho rằng ngữ cảnh càng dài thì AI càng dễ sai (nhận định, cần kiểm chứng).
4. **Tự kiểm tra.** Claude có browser trong app để tự bấm thử và chụp màn hình. /goal làm đến khi đạt điều kiện bạn viết; điều kiện tốt phải kiểm tra được, ví dụ "200 dòng đúng định dạng, số dòng đã sửa được dán vào chat". Bộ chấm của /goal chỉ đọc hội thoại, nên phải yêu cầu bằng chứng.
5. **Điều khiển từ xa và cloud.** Remote Control cho phép theo dõi phiên từ điện thoại. Cloud session không đọc được file trên máy, nên tài liệu cần nằm trên GitHub.
6. **Mod.** Mod là plugin thay đổi giao diện Claude Code, có thể do cộng đồng viết. Trước khi cài, yêu cầu Claude đọc mã nguồn và liệt kê rủi ro.

## 3. Tư duy phản biện
- **Tính năng này có giải quyết việc của mình không?** Đừng bật hết; chọn 2–3 thứ dùng hằng tuần.
- **Ai kiểm tra kết quả khi Claude chạy liên tục?** Bạn vẫn là người kiểm tra. Chạy nhiều phiên làm usage hết nhanh hơn; /usage cho biết phiên nào tốn nhiều nhất.
- **Tình huống AI báo sai:** Claude nói "đã kiểm tra xong trên điện thoại" nhưng bạn thấy nó chỉ mở khung máy tính. Cách phát hiện: yêu cầu chụp màn hình cả hai khung và liệt kê các bước đã làm.

## 4. Thực hành
Bài tập: nhờ Claude đọc mã nguồn của một mod (chỉ đọc, không cài) và tóm tắt rủi ro.

Prompt mẫu:
"Hãy đọc toàn bộ mã của mod tại [đường link]. Cho mình biết mod làm gì, có đọc file hay gửi dữ liệu ra ngoài không, và mình có nên cài không. Đừng cài hay chạy gì cho đến khi mình xác nhận."

Bước kiểm chứng: (1) xem mod có xin quyền đọc file, khóa API hay kết nối ra ngoài không; (2) tự đọc phần then chốt của mã; (3) vẫn chưa chắc thì đừng cài.

## 5. Checklist kiểm chứng AI
- [ ] Bản app của mình có đúng tên tính năng và vị trí menu như bài không?
- [ ] Điều kiện /goal có kiểm tra được không?
- [ ] Mình đã yêu cầu bằng chứng như ảnh hoặc số dòng chưa?
- [ ] Mod cộng đồng đã được đọc mã nguồn chưa?

## 6. Ghi chú bản quyền
- Viết lại bằng lời riêng. Tên lệnh và tính năng là tên sản phẩm của Anthropic.
- Lỗi thời: bài ghi kiểm tra cuối 10/11/2026. Theo chính bài, trang claude.ai/design đóng 14/12/2026, tức đã qua so với hôm nay (16/12/2026). Projects, Remote Control, /goal và Mods được bài gọi là beta hoặc có thể đổi; tên mục Settings cần đối chiếu bản hiện tại.
- Cần kiểm chứng: 223 artifact, 45 triệu artifact, 3.500 lần dùng browser, ngưỡng 200.000 token.
