# Claude 2.0: checklist tính năng và cách dùng (có thể đã lỗi thời)

- **Nguồn:** https://nhatanh.ai/claude-2-0 (Nhật Anh AI)
- **Đối tượng:** THPT / Sinh viên
  - THCS: Claude có tab Chat và Code, tạo trang web hay tài liệu ngay trong khung chat, và chia việc cho nhiều phiên. Giao diện đổi nhanh, nên hãy hỏi Claude xem ứng dụng của bạn đang có gì. Đừng cài thứ gì khi chưa đọc kỹ.
- **Thời lượng:** 40 phút

## 1. Mục tiêu học
- Mô tả bố cục ứng dụng Claude (Chat, Code, Artifacts) và chọn đúng chỗ làm việc.
- Viết prompt yêu cầu Claude tự kiểm tra và đưa bằng chứng.
- Hiểu rủi ro khi chạy nhiều phiên và cài mod cộng đồng.

## 2. Dàn ý bài viết lại
1. **Hai tab: Chat và Code.** Theo bài, Cowork được gộp vào Chat từ 16/9/2026. Code làm việc trực tiếp với file trên máy. Ví dụ: tạo một thư mục riêng cho mỗi dự án.
2. **Artifacts.** File thật (tài liệu, slides, trang web), sửa được và chia sẻ bằng link. Ví dụ: đổi báo cáo tuần thành slides ngay trong cuộc trò chuyện.
3. **Nhiều phiên.** Tách việc lớn thành sub-session và đặt tên rõ, ví dụ "Kịch bản video 7".
4. **Tự kiểm tra và điều khiển từ xa.** Browser trong app bấm thử và chụp màn hình. /goal chạy đến khi đạt điều kiện, nhưng điều kiện phải kiểm tra được, ví dụ "200 dòng đúng định dạng, số dòng đã sửa được dán vào chat". Remote Control theo dõi phiên từ điện thoại.
5. **Mod.** Plugin đổi giao diện Claude Code, có thể do cộng đồng viết. Trước khi cài, nhờ Claude đọc mã nguồn và liệt kê rủi ro.

## 3. Tư duy phản biện
- **Tính năng này có giải quyết việc của mình không?** Chọn 2–3 thứ dùng hằng tuần, đừng bật hết.
- **Ai kiểm tra khi Claude chạy liên tục?** Bạn vẫn là người kiểm tra.
- **Tình huống AI báo sai (giả định):** Claude nói đã kiểm tra trên điện thoại nhưng chỉ mở khung máy tính. Cách phát hiện: yêu cầu chụp màn hình và liệt kê các bước đã làm.

## 4. Thực hành
Bài tập: nhờ Claude đọc mã nguồn của một mod (chỉ đọc, không cài) và tóm tắt rủi ro.

Prompt mẫu:
"Hãy đọc toàn bộ mã của mod tại [đường link]. Cho mình biết mod làm gì, có đọc file hay gửi dữ liệu ra ngoài không, và mình có nên cài không. Đừng cài hay chạy gì cho đến khi mình xác nhận."

Bước kiểm chứng: (1) xem mod có xin quyền đọc file, khóa API hay kết nối ra ngoài không; (2) tự đọc phần then chốt của mã; (3) chưa chắc thì đừng cài.

## 5. Checklist kiểm chứng AI
- [ ] App của mình có đúng tên tính năng và vị trí menu như bài không?
- [ ] Điều kiện /goal có kiểm tra được không?
- [ ] Mình đã yêu cầu bằng chứng như ảnh hoặc số dòng chưa?
- [ ] Mod cộng đồng đã được đọc mã nguồn chưa?

## 6. Ghi chú bản quyền
- Viết lại bằng lời riêng; không chép link mod, chỉ tham khảo.
- Lỗi thời: bài ghi kiểm tra cuối 10/11/2026. Trang claude.ai/design theo chính bài đóng 14/12/2026, nay đã qua. Projects, Remote Control, /goal và Mods còn beta; tên mục Settings cần đối chiếu.
- Cần kiểm chứng: 223 artifact, 45 triệu artifact, 3.500 lần dùng browser, ngưỡng 200.000 token.
