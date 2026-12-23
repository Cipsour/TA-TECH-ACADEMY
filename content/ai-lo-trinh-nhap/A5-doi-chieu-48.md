# A5 · Đối chiếu 48 kịch bản "Học cùng AI" với repo (bản nháp, chờ duyệt)

Nguồn: `ba03b0f6-hoc-cung-ai.html` (bản duyệt nội dung 16/12/2026), coi là dữ liệu. Repo: 43 kịch bản `content/kich-ban/` (claude-zero L00–L20 = 21; nhatanh-newsletter so-01..09 = 9; nhatanh-bai-chu-de = 13) và 6 bài trong `src/data/aiGuides.ts`.
Lịch gốc: 24 tuần × 2 bài (T3 giới thiệu tình huống, T6 luyện kỹ năng). Mã nguồn: Z = Claude Zero (Zn ↔ Ln), B = Bản tin (Bn ↔ so-0n), H = hướng dẫn nhatanh.ai (H01–H14; repo chỉ có 13 bài chủ đề, chưa có bảng H↔tệp), E = nguồn ngoài.

## 1. Bảng 48 mục
Đối tượng: "6+" = từ lớp 6, "8+", "10+", SV = sinh viên. ★ = bài đọc thử đầy đủ trong HTML (01, 17, 33, 40).

| id | Tiêu đề | ĐT | Tuần | Nguồn |
|---|---|---|---|---|
| 01★ | Bí bài toán? Xin đúng một gợi ý | 8+ | 1 | Z03, E6 |
| 02 | Khi AI đồng ý với phép tính sai | 6+ | 1 | B03, E8 |
| 03 | Ảnh chụp bài tập lộ những gì? | 6+ | 2 | Z05, E5 |
| 04 | Biến "ôn giúp em" thành câu hỏi có ích | 6+ | 2 | Z06, E5 |
| 05 | Đọc tin nghỉ học trước khi chia sẻ | 6+ | 3 | E3 |
| 06 | Bốn dòng ghi chép → sơ đồ tư duy | 6+ | 3 | E1, E7 |
| 07 | Nhờ AI góp ý một câu, tự sửa cả đoạn | 6+ | 4 | H01, E6 |
| 08 | Đổi vai làm thầy cô của AI | 6+ | 4 | E2, E8 |
| 09 | Cuối tuần này em muốn tự làm được gì? | 6+ | 5 | Z00, E5 |
| 10 | Chấm lời giải thích của trợ lý ảo | 6+ | 5 | Z01, E9 |
| 11 | AI có thật sự nộp bài chưa? | 6+ | 6 | Z02, B01 |
| 12 | Chọn đúng thư mục cho bài nhóm | 6+ | 6 | Z04 |
| 13 | Nghe đúng giọng bạn, đã chắc là bạn? | 6+ | 7 | B04, E3 |
| 14 | Dịch hạn nộp bài, coi chừng chữ "by" | 8+ | 7 | B02 |
| 15 | Bộ thẻ ôn tập dùng lại mỗi tuần | 6+ | 8 | Z07, E7 |
| 16 | Ba lượt hỏi có đủ để ôn một bài? | 8+ | 8 | H13 |
| 17★ | 12 lượt mượn sách có phải 12 bạn đọc? | 8+ | 9 | Z08, H09 |
| 18 | Biểu đồ đẹp có làm em hiểu sai? | 8+ | 9 | B05 |
| 19 | Từ bảng khảo sát đến ba slide có bằng chứng | 8+ | 10 | H09 |
| 20 | Chia sẻ bài nhóm cho ai xem? | 6+ | 10 | Z09 |
| 21 | Giải thích tìm kiếm nhị phân trong 30 giây | 8+ | 11 | H03 |
| 22 | Sửa trò đố để học từ câu sai | 8+ | 11 | H14 |
| 23 | Ứng dụng chia nhóm cho 31 bạn | 10+ | 12 | H11 |
| 24 | Sổ mượn sách không cần tên thật | 10+ | 12 | B08 |
| 25 | Trợ lý nhớ nhầm em học lớp mấy | 8+ | 13 | Z10 |
| 26 | Đang làm dở, mở chat mới thế nào? | 10+ | 13 | Z11 |
| 27 | Rút ngắn yêu cầu mà không mất dữ kiện | 10+ | 14 | Z12 |
| 28 | Ba quy tắc cho buổi học cùng AI | 8+ | 14 | H06 |
| 29 | Có nên cài tiện ích chỉ để tạo thẻ từ? | 10+ | 15 | H04 |
| 30 | Cho AI xem lịch đến mức nào là đủ? | 10+ | 15 | B06 |
| 31 | Nối dữ liệu với trợ lý mà vẫn kiểm soát | SV | 16 | Z14 |
| 32 | Việc nào trong chuyến đi cần người duyệt? | 8+ | 16 | B01 |
| 33★ | So hai trợ lý mà không nhìn tên | 10+ | 17 | H02 |
| 34 | Mô hình nào hợp với việc đọc tài liệu? | SV | 17 | H08 |
| 35 | Bài nào cần công cụ mạnh hơn? | 10+ | 18 | Z13 |
| 36 | Một lần đúng có đủ để gọi là giỏi nhất? | 10+ | 18 | H07 |
| 37 | AI làm được việc dài đến đâu? | SV | 19 | H12, E9 |
| 38 | "Miễn phí cho tất cả" có đúng với lớp mình? | 10+ | 19 | B09, E3 |
| 39 | Biên tập bản tin AI cho lớp trong 10 phút | 10+ | 20 | Z15, E3 |
| 40★ | Ghi phần AI hỗ trợ trong báo cáo | SV | 20 | E4, E5 |
| 41 | Một nghề có biến mất khi AI làm được một việc? | 10+ | 21 | H05 |
| 42 | Từ tin tuyển dụng đến dự án nhỏ | 10+ | 21 | H10 |
| 43 | Đọc khảo sát doanh nghiệp không suy rộng | SV | 22 | B07 |
| 44 | Để AI phỏng vấn em trước khi làm trang CLB | 8+ | 22 | Z16 |
| 45 | Chia việc cho ba trợ lý mà kết quả khớp | SV | 23 | Z17 |
| 46 | Trước khi công khai trang, thử làm khách | 10+ | 23 | Z18 |
| 47 | Từ khảo sát đến báo cáo kiểm tra lại được | SV | 24 | Z19 |
| 48 | Khi nút bấm biến mất, còn biết cách học không? | 6+ | 24 | Z20 |

Ghi chú: bản chi tiết (mở bài, câu lệnh, phép thử, sản phẩm) chỉ nằm trong HTML mục 01/02 của từng bài; chỉ 4 bài ★ có bản nháp dài.

## 2. Đối chiếu với repo
Quy ước: **TRÙNG** = đã có nội dung tương đương; **BỔ SUNG** = có nền, cần bài kiểu "tình huống + kiểm tra"; **THIẾU** = chưa có gì.

**2a. Với 6 aiGuides** (tất cả 6 đều là bài kỹ năng chung, chưa gắn lớp/tuần):
- hoi-dung-cach ≈ 04, 07, 16 (BỔ SUNG: thêm phép thử "đóng chat, tự làm").
- kiem-chung-thong-tin ≈ 05, 13, 38, 39, 43 (TRÙNG ý; các bài còn lại là biến thể theo tình huống).
- hoc-bai-khong-chep ≈ 01, 08, 15, 48, 09 (TRÙNG khung "hiểu bài không chép").
- debug-code-voi-ai ≈ 33, 36, 23, 24 (BỔ SUNG: trường hợp biên, dãy toàn âm).
- bao-ve-thong-tin-ca-nhan ≈ 03, 12, 20, 29, 30, 46 (TRÙNG; 03 là mở bài tốt).
- lam-du-an-nho ≈ 22, 23, 44, 46, 47 (BỔ SUNG: phỏng vấn yêu cầu, thử làm khách).

**2b. Với 43 kịch bản** (kịch bản repo là bài dạy cho người lớn/người đi làm, 400–600 từ; mã Z/B/H ở trên là *nguồn gợi ý*, không phải bài trùng):
- Có nền nội dung (BỔ SUNG thành dạng bài tập): 01,03,04,09,10,11,12,15,17,25,26,27,29,30,31,35,39,44,45,46,47,48 (Z); 02,11,13,14,18,24,30,32,38,43 (B); 21,28,33,34,36,37,41,42 (H, đối chiếu gần đúng chủ đề).
- THIẾU hẳn (không có nguồn trong repo, chỉ E hoặc tự đặt): 05, 06, 07, 08, 16 (E hoặc H01/H13 chưa xác minh), 19, 22, 23, 40.
- TRÙNG hoàn toàn: **không có**; 48 bài là hình thức khác (tình huống nhỏ có phép thử), nên coi là lớp bài tập mới trên kho kịch bản.
- Nhóm Z/B/H chưa thể xác nhận ánh xạ H↔tệp: repo 13 bài chủ đề so với 14 mã H; cần bảng map chính thức (đề xuất giao A-khác).

## 3. Xung đột / cần quyết
1. **Độ dài**: HTML đặt 150–300 chữ/bài; 43 kịch bản repo 400–600 từ (L03 hiện 580). → Đề xuất: giữ hai lớp. Kịch bản repo = bài giảng; 48 bài = thẻ bài tập 150–300 chữ trên web. **Cần chốt**.
2. **Dưới 18 tuổi & Claude**: HTML nêu Claude yêu cầu từ 18 tuổi (link support.claude.com/en/articles/13117299). Nhưng 48 bài nhắm lớp 6+. → Chỉ dùng hội thoại mẫu/thầy thao tác cho <18, nêu rõ trong mỗi bài; không bảo HS tự đăng ký. Cần xác minh lại chính sách tại thời điểm xuất bản; aiGuides hiện chưa có cảnh báo này (kiểm tra).
3. **Chứng chỉ/đường dẫn chưa xác minh**: gắn bài 03,12,13 → "IC3 Spark, IC3 GS6", 17–19 → Excel/PowerPoint, 33/36 → Python, cuối trang gợi ý "MOS"; chưa kiểm tra khóa/cấp độ khớp danh mục TA và học phí thật. Đường dẫn `/kham-pha/hoc-cung-ai` là "dự kiến"; chưa kiểm tra router, và trang đã có mục "Trợ lý AI" riêng. → Không đưa tên chứng chỉ vào bài đến khi thầy xác nhận.
4. **Tuyên bố chưa có nguồn / cần xác minh**: "Claude yêu cầu đủ 18 tuổi"; ngày bản tin (17/10–13/12/2026) và nội dung tin trong B01–B09 (hạn mức, "phá được mã hoá", tính năng Plus); bài 38 "miễn phí cho tất cả" (cần ngày kiểm tra + điều kiện tại Việt Nam); nội dung Google NotebookLM (E7 – "kiểm tra lại tên tính năng khi xuất bản"); mục "14 hướng dẫn, 9 bản tin, 21 mục Zero" chưa đối chiếu với repo (repo: 13/9/21). Ví dụ số trong bài (12/18 lượt, 31 bạn, dãy −8,−3,−5) là do biên tập, tự kiểm được.
5. **Các link ngoài** (Edutopia, OpenAI study mode, Leon Furze, Mollick, Google, Claude Academy `ai-fluency-for-students`): chưa kiểm tra còn sống, chưa đọc nội dung; bản này chưa dùng WebFetch. Giữ ở dạng "nguồn gợi ý", không trích nguyên văn.
6. **Bài 40 và 38 ghi "bản nháp hoàn chỉnh"** nhưng lời khai sử dụng AI có ví dụ "em dùng [tên công cụ, ngày]" – giữ ngoặc vuông để HS tự điền, không đặt sẵn.
7. **Lịch 24 tuần** vs 12 tuần: nên chọn một (xem 4). Đối tượng lớp 6 chỉ có 20 bài; SV chỉ 7 bài (31,34,37,40,43,45,47).

## 4. Đề xuất gộp: lộ trình 12 tuần (2 bài/tuần = 24 bài)
Tiêu chí chọn: (a) có phép thử độc lập không cần tài khoản; (b) phủ đủ 5 trụ: hỏi để hiểu / kiểm chứng / quyền riêng tư / làm sản phẩm / trách nhiệm; (c) mỗi khối đối tượng ≥ 1 bài/tuần; (d) tránh bài phụ thuộc tên tính năng dễ lỗi thời (B05–B09, 29, 37).

| Tuần | T3 (giới thiệu) | T6 (luyện) | Chủ đề |
|---|---|---|---|
| 1 | 01 | 02 | Hỏi để tự hiểu, không tin vội |
| 2 | 03 | 04 | Dữ liệu cá nhân, câu hỏi có ích |
| 3 | 05 | 08 | Kiểm chứng, đổi vai dạy AI |
| 4 | 07 | 15 | Sửa bài, ôn tập |
| 5 | 11 | 13 | Quyền hành động, giả mạo |
| 6 | 17 | 18 | Dữ liệu, đơn vị, biểu đồ |
| 7 | 19 | 20 | Slide có bằng chứng, chia sẻ |
| 8 | 33 | 36 | So sánh, ca biên (Python) |
| 9 | 38 | 39 | Đọc tin AI, nguồn độc lập |
| 10 | 23 | 46 | Làm sản phẩm nhỏ, thử làm khách |
| 11 | 40 | 43 | Ghi nhận AI hỗ trợ, đọc khảo sát (SV) |
| 12 | 41 | 48 | Hướng nghiệp, học khi công cụ đổi |

Hoãn/giữ làm "bài mở rộng" (24 bài): 06, 09, 10, 12, 14, 16, 21, 22, 24–32, 34, 35, 37, 42, 44, 45, 47. Lý do: kỹ thuật nặng (25–32, 45), phụ thuộc công cụ hay đổi (29, 30, 37), hoặc gần trùng bài đã chọn.
Thứ tự ưu tiên viết trước: 4 bài ★ (đã có bản nháp) → 02, 03, 05, 08 → 11, 13, 18 → còn lại.

## 5. Việc tiếp theo cần quyết
- Chốt độ dài và lớp bài; chốt 12 hay 24 tuần.
- Thêm bảng map H01–H14 ↔ tệp repo và kiểm tra link ngoài.
- Gắn cảnh báo <18 tuổi vào aiGuides và mọi bài; bỏ tên chứng chỉ tới khi xác minh.
- Đối chiếu ngày/nội dung 9 bản tin với `nhatanh-newsletter/`.
