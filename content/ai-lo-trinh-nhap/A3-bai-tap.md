# A3 – Ngân hàng bài tập thực hành dùng AI (30 bài)

Giọng văn và định dạng theo `src/data/aiGuides.ts`: [ngoặc vuông] là chỗ cần thay; prompt dùng được với ChatGPT, Gemini, Claude.
Ký hiệu 🔍 = bài **bắt lỗi AI** (đề đưa sẵn câu trả lời AI cố ý sai; đáp án lỗi ghi rõ). Có 13/30 bài loại này (T02, T03, T05, T08, P02, P03, P05, P08, S02, S03, S05, S07, S08).
Rubric chung 4 mức: **4** làm đúng và tự kiểm chứng được; **3** đúng nhưng chưa nêu cách kiểm; **2** đúng một phần; **1** tin AI không kiểm.
Lưu ý cho thầy cô: các tên người, văn bản, DOI trong bài bắt lỗi là **hư cấu do biên soạn**, học sinh phải tự tra để thấy "không tồn tại".

---
# CẤP THCS (T01–T10)

## T01 – Hỏi AI cho rõ bối cảnh
- **Cấp/Thời lượng:** THCS · 10 phút · **Kỹ năng:** prompt
- **Đề bài:** Lớp 7A (40 em) sắp thi cuối kỳ Tin học, còn 2 tuần, mỗi ngày học được 30 phút. Hỏi AI "ôn Tin học thế nào" bằng 2 cách: câu mơ hồ và câu theo mẫu 4 phần (bạn là ai, cần gì, giới hạn, dạng kết quả). So sánh 2 kết quả.
- **Prompt mẫu:** `Mình là học sinh lớp 7, thi cuối kỳ Tin học sau 14 ngày, mỗi ngày học 30 phút. Lập bảng kế hoạch 14 ngày, mỗi ngày 1 việc cụ thể, tối đa 2 dòng/ngày. Cuối cùng nói chỗ nào bạn không chắc.`
- **Kiểm chứng:** Đếm đủ 14 ngày; tổng mỗi ngày không vượt 30 phút; nội dung có nằm trong sách giáo khoa lớp 7 không.
- **Tiêu chí:** 4 = prompt đủ 4 phần + kiểm đủ 3 điểm trên; 3 = đủ 4 phần, kiểm 1–2 điểm; 2 = prompt thiếu giới hạn; 1 = dùng nguyên câu mơ hồ.
- **Lỗi AI hay gặp:** Lập kế hoạch 7 hoặc 10 ngày thay vì 14; nhét chủ đề chưa học.
- **Nâng cao:** Thêm ràng buộc "thứ Bảy nghỉ", yêu cầu AI xuất bảng để dán vào Excel.

## T02 🔍 – Phép tính phần trăm của lớp
- **Cấp/Thời lượng:** THCS · 12 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** Lớp 7A có 40 học sinh, khảo sát: 35% thích Scratch, 45% thích Python, còn lại thích Canva. AI trả lời: "Có 12 em thích Scratch, 18 em thích Python, 8 em thích Canva". Phát hiện chỗ sai.
- **Prompt mẫu:** `Lớp có 40 học sinh, 35% thích Scratch, 45% thích Python, còn lại thích Canva. Tính số học sinh từng nhóm, ghi rõ phép tính từng bước.`
- **Kiểm chứng:** Tự tính lại bằng máy tính; cộng 3 nhóm phải đủ 40.
- **Đáp án lỗi:** 35% × 40 = **14** (AI ghi 12); 45% × 40 = 18 (đúng); Canva 20% × 40 = **8** (đúng). Tổng AI đưa 12+18+8 = 38 ≠ 40 → lộ sai.
- **Rubric:** 4 = chỉ ra 12→14 và dùng tổng 40 để phát hiện; 3 = sửa đúng nhưng không nêu cách phát hiện; 2 = nghi ngờ nhưng không tìm ra; 1 = tin AI.
- **Lỗi AI hay gặp:** Tính nhẩm sai khi không bắt "ghi từng bước"; không tự kiểm tổng.
- **Nâng cao:** Cho 41 học sinh, tỉ lệ lẻ; xem AI làm tròn thế nào.

## T03 🔍 – Vòng lặp "in 1 đến 10"
- **Cấp/Thời lượng:** THCS · 15 phút · **Kỹ năng:** debug code
- **Đề bài:** Em nhờ AI "in các số từ 1 đến 10". AI đưa: `for i in range(1, 10): print(i)` và nói "chạy sẽ in 1 đến 10". Chạy thử và sửa.
- **Prompt mẫu:** `Viết Python in các số từ 1 đến 10, giải thích vì sao dùng range như vậy, và cho biết số cuối cùng in ra là số nào.`
- **Kiểm chứng:** Chạy trên máy/Trinket/Colab, đếm số dòng in ra.
- **Đáp án lỗi:** `range(1, 10)` chỉ in 1–9; đúng là `range(1, 11)`. Cận trên của range không được lấy.
- **Rubric:** 4 = chạy thử, sửa đúng, giải thích "cận trên không lấy"; 3 = sửa đúng, giải thích mơ hồ; 2 = đoán sửa không chạy lại; 1 = tin AI.
- **Lỗi AI hay gặp:** Lỗi lệch 1 (off-by-one) ở range, chỉ số mảng.
- **Nâng cao:** In 10 số chẵn đầu tiên; yêu cầu AI tạo 3 test rồi tự chạy.

## T04 – Che thông tin cá nhân trước khi hỏi AI
- **Cấp/Thời lượng:** THCS · 10 phút · **Kỹ năng:** an toàn dữ liệu
- **Đề bài:** Em muốn AI viết thiệp cảm ơn cô chủ nhiệm. Bản nháp em định dán: "Em Nguyễn Văn An, lớp 8B, trường THCS [tên thật], SĐT 09xx xxx xxx, nhà ở số 12 đường [tên thật]". Viết lại bản an toàn và đánh dấu thông tin cần bỏ.
- **Prompt mẫu:** `Viết thiệp cảm ơn cô chủ nhiệm cho một học sinh lớp 8, giọng chân thành, 4 câu. Dùng [TÊN] làm chỗ trống, tôi sẽ tự điền.`
- **Kiểm chứng:** Soát bản dán: còn họ tên đầy đủ, SĐT, địa chỉ, tên trường không? Điền thông tin thật sau khi nhận kết quả, ngoài AI.
- **Tiêu chí:** 4 = bỏ cả 4 loại (tên, SĐT, địa chỉ, trường) + điền sau; 3 = bỏ 3 loại; 2 = bỏ SĐT; 1 = dán nguyên.
- **Lỗi hay gặp:** Quên rằng tên trường + lớp + tên đã đủ để xác định một người.
- **Nâng cao:** Lập danh sách "5 thứ không bao giờ gõ vào AI" cho cả lớp.

## T05 🔍 – Trích dẫn "nghiên cứu" không có thật
- **Cấp/Thời lượng:** THCS · 15 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** AI viết: "Theo nghiên cứu năm 2021 của PGS. Lê Quang Minh (ĐH Sư phạm Kỹ thuật Hà Thành), 87% học sinh THCS học Tin tốt hơn khi dùng AI mỗi ngày". Kiểm tra và kết luận có dùng được trong bài thuyết trình không.
- **Prompt mẫu:** `Với câu trên, cho mình tên bài báo, tạp chí, link. Nếu bạn không chắc nghiên cứu này có thật không thì nói thẳng.`
- **Kiểm chứng:** Tìm tên tác giả, trường, tạp chí trên Google Scholar/trang trường; mở link nếu có; xem con số 87% xuất hiện ở đâu.
- **Đáp án lỗi:** Người, trường, nghiên cứu đều **hư cấu**; con số 87% không có nguồn. Không tìm thấy = không dùng.
- **Rubric:** 4 = tra ≥2 nguồn, kết luận bỏ trích dẫn; 3 = tra 1 nguồn; 2 = chỉ nghi ngờ; 1 = đưa vào bài.
- **Lỗi AI hay gặp:** Bịa tên tác giả, tạp chí, link nghe rất hợp lý.
- **Nâng cao:** Viết lại câu thành phiên bản trung thực: "Chưa tìm thấy số liệu đáng tin về…".

## T06 – Dùng AI làm dàn ý, tự viết bài
- **Cấp/Thời lượng:** THCS · 15 phút · **Kỹ năng:** liêm chính học thuật
- **Đề bài:** Cô giao viết 150 từ "Lợi ích và rủi ro của AI với học sinh". Em dùng AI chỉ để lập dàn ý 3 ý, sau đó tự viết. Nộp kèm dòng ghi chú cách dùng AI.
- **Prompt mẫu:** `Gợi ý dàn ý 3 ý cho đoạn văn 150 từ về lợi ích và rủi ro của AI với học sinh. Chỉ đưa dàn ý, không viết thành đoạn văn.`
- **Kiểm chứng:** Bài nộp không còn câu nào chép nguyên của AI; có ghi chú "Em dùng AI để lập dàn ý ngày…".
- **Tiêu chí:** 4 = tự viết + ghi chú rõ; 3 = tự viết, quên ghi chú; 2 = sửa nhẹ câu của AI; 1 = chép nguyên.
- **Lỗi hay gặp:** Nhờ "viết luôn cho nhanh", nộp không ghi chú.
- **Nâng cao:** Viết "quy ước dùng AI của lớp" 5 dòng.

## T07 – Nhờ AI giải thích thông báo lỗi
- **Cấp/Thời lượng:** THCS · 12 phút · **Kỹ năng:** debug code
- **Đề bài:** Code `ten = input("Tên: ")` rồi `print("Xin chào " + 5)` báo `TypeError: can only concatenate str (not "int") to str`. Dán lỗi cho AI, hiểu nguyên nhân, tự sửa trước khi xem đáp án.
- **Prompt mẫu:** `Mình học lớp 8, code Python này báo lỗi [dán lỗi]. Giải thích bằng lời dễ hiểu lỗi nghĩa là gì, chỉ dòng sai, KHÔNG sửa hộ; gợi ý để mình tự sửa.`
- **Kiểm chứng:** Chạy lại bản tự sửa (`str(5)` hoặc `"Xin chào " + ten`); đọc dòng báo lỗi xem còn không.
- **Tiêu chí:** 4 = tự sửa, giải thích được str + int; 3 = sửa đúng nhờ gợi ý; 2 = chép code AI; 1 = không chạy lại.
- **Lỗi hay gặp:** AI sửa luôn cả đoạn khác không liên quan.
- **Nâng cao:** Cố ý tạo 3 lỗi khác (NameError, SyntaxError, IndentationError) và đoán trước thông báo.

## T08 🔍 – Mốc lịch sử công nghệ
- **Cấp/Thời lượng:** THCS · 12 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** AI nói: "Python do Guido van Rossum tạo ra và phát hành lần đầu năm 1985; Scratch do MIT ra mắt năm 2007". Tra và sửa.
- **Prompt mẫu:** `Cho mình mốc năm quan trọng của Python và Scratch, kèm link nguồn chính thức.`
- **Kiểm chứng:** Trang python.org (phần About/History) và scratch.mit.edu/about; đối chiếu ít nhất 2 nguồn.
- **Đáp án lỗi:** Python phát hành lần đầu **1991** (không phải 1985). Scratch 2007 là đúng. Nhắc: bài trộn câu đúng và sai để tập kiểm từng ý.
- **Rubric:** 4 = sửa đúng + nêu nguồn; 3 = sửa đúng, không nguồn; 2 = nghi cả hai; 1 = không phát hiện.
- **Lỗi AI hay gặp:** Nhầm năm bắt đầu phát triển với năm phát hành.
- **Nâng cao:** Lập dòng thời gian 5 mốc, mỗi mốc có nguồn.

## T09 – Tạo bộ 5 câu trắc nghiệm ôn tập
- **Cấp/Thời lượng:** THCS · 20 phút · **Kỹ năng:** dự án
- **Đề bài:** Nhờ AI tạo 5 câu trắc nghiệm về "mạng máy tính" cho lớp 8, mỗi câu 4 đáp án. Kiểm từng câu: đáp án đúng có duy nhất một không, có đúng theo sách giáo khoa không. Chọn 3 câu tốt nhất, sửa 2 câu còn lại.
- **Prompt mẫu:** `Tạo 5 câu trắc nghiệm về [mạng máy tính] cho học sinh lớp 8, 4 đáp án A–D, ghi đáp án đúng ở cuối và giải thích 1 dòng mỗi câu.`
- **Kiểm chứng:** Đối chiếu sách giáo khoa; hỏi bạn làm thử xem có câu nào hai đáp án đều đúng.
- **Tiêu chí:** 4 = kiểm đủ 5 câu, sửa ≥1 lỗi; 3 = kiểm đủ, không lỗi nào; 2 = kiểm 2–3 câu; 1 = dùng nguyên.
- **Lỗi hay gặp:** Hai đáp án cùng đúng; đáp án đúng lộ vì dài nhất.
- **Nâng cao:** Chuyển bộ câu thành Google Forms có chấm điểm tự động.

## T10 – Hỏi hai AI, so sánh câu trả lời
- **Cấp/Thời lượng:** THCS · 15 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** Hỏi hai AI khác nhau: "RAM và ổ cứng khác nhau thế nào?". Lập bảng 3 cột: ý giống, ý khác, ý chưa chắc. Ý khác nhau thì tra sách để phân xử.
- **Prompt mẫu:** `Giải thích khác nhau giữa RAM và ổ cứng cho học sinh lớp 6, dùng ví dụ bàn học và tủ sách, tối đa 6 dòng.`
- **Kiểm chứng:** Sách giáo khoa hoặc trang của hãng sản xuất; hai AI giống nhau chưa chắc đúng.
- **Tiêu chí:** 4 = bảng đủ 3 cột + phân xử có nguồn; 3 = bảng đủ, không nguồn; 2 = chỉ liệt kê; 1 = chọn câu dài hơn.
- **Lỗi hay gặp:** Ví dụ tủ sách bị dùng ngược (RAM = nơi lưu lâu dài).
- **Nâng cao:** Thêm AI thứ 3 và tìm ý cả 3 đều sai.

---
# CẤP THPT (P01–P10)

## P01 – Prompt có vai trò, ràng buộc, định dạng
- **Cấp/Thời lượng:** THPT · 12 phút · **Kỹ năng:** prompt
- **Đề bài:** Lớp 12 còn 100 ngày thi tốt nghiệp THPT, mỗi ngày học được 3 giờ cho 4 môn (Toán, Văn, Anh, Tin). Viết prompt để AI lập kế hoạch tuần, rồi cải tiến prompt 2 lần.
- **Prompt mẫu:** `Đóng vai gia sư. Mình lớp 12, thi sau 100 ngày, 3 giờ/ngày, yếu Toán, khá Anh. Lập kế hoạch tuần dạng bảng (thứ × buổi), tổng 21 giờ/tuần, ưu tiên Toán 35%. Ghi giả định bạn đã đặt ra.`
- **Kiểm chứng:** Cộng giờ từng cột/hàng; kiểm tỉ lệ Toán; kiểm giả định có hợp lý.
- **Tiêu chí:** 4 = 2 lần cải tiến có thay đổi rõ + kiểm tổng giờ; 3 = cải tiến 1 lần; 2 = viết lại không rõ khác gì; 1 = dùng lần đầu.
- **Lỗi AI hay gặp:** Tổng giờ lệch (ví dụ 18 hoặc 24 giờ/tuần); bỏ môn.
- **Nâng cao:** Dùng cùng prompt trên 2 AI, chấm theo tiêu chí tự đặt.

## P02 🔍 – Lãi suất tiết kiệm
- **Cấp/Thời lượng:** THPT · 12 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** Gửi 50 triệu đồng, lãi suất 6%/năm, lãi đơn, kỳ hạn 18 tháng. AI nói: "Tiền lãi là 5,4 triệu đồng, tổng nhận 55,4 triệu". Kiểm tra.
- **Prompt mẫu:** `Gửi 50 triệu, lãi đơn 6%/năm, 18 tháng. Tính tiền lãi và tổng nhận, ghi công thức và đổi tháng ra năm.`
- **Kiểm chứng:** Công thức lãi = gốc × lãi suất × số năm; thử lại bằng Excel `=50*0.06*18/12`.
- **Đáp án lỗi:** 18 tháng = 1,5 năm → lãi **4,5 triệu**, tổng **54,5 triệu** (AI dùng 1,8 năm → 5,4 triệu).
- **Rubric:** 4 = sửa đúng + kiểm bằng Excel; 3 = sửa đúng; 2 = nhận ra sai không sửa; 1 = tin AI.
- **Lỗi AI hay gặp:** Nhầm đơn vị tháng/năm; lẫn lãi đơn với lãi kép.
- **Nâng cao:** So với lãi kép tháng; AI có tính đúng 2 trường hợp không.

## P03 🔍 – Tìm số lớn nhất trong danh sách
- **Cấp/Thời lượng:** THPT · 15 phút · **Kỹ năng:** debug code
- **Đề bài:** Nhiệt độ buổi sáng 5 ngày ở Sa Pa: [-2, -5, -1, -3, -4]. AI viết: `m = 0` rồi `for t in ds: if t > m: m = t`, kết luận "nhiệt độ cao nhất là 0". Tìm lỗi, sửa.
- **Prompt mẫu:** `Viết hàm Python tìm giá trị lớn nhất của danh sách số (có thể toàn số âm), kèm 3 test, kể cả danh sách rỗng.`
- **Kiểm chứng:** Chạy với danh sách toàn âm; so với `max(ds)`.
- **Đáp án lỗi:** Khởi tạo `m = 0` sai với dữ liệu toàn âm; đúng là `m = ds[0]` (hoặc `float('-inf')`). Kết quả đúng: **-1**.
- **Rubric:** 4 = sửa + thêm test số âm + xử lý rỗng; 3 = sửa đúng; 2 = dùng `max()` không hiểu lỗi; 1 = tin kết quả 0.
- **Lỗi AI hay gặp:** Giả định dữ liệu luôn dương; không xử lý rỗng.
- **Nâng cao:** Tìm cả giá trị nhỏ nhất và vị trí xuất hiện.

## P04 – Làm sạch bảng điểm trước khi gửi AI
- **Cấp/Thời lượng:** THPT · 15 phút · **Kỹ năng:** an toàn dữ liệu
- **Đề bài:** File Excel lớp 11A1 (42 em) có cột: họ tên, ngày sinh, số CCCD, SĐT phụ huynh, điểm 6 môn. Muốn nhờ AI phân tích điểm. Lập quy trình ẩn danh hóa trước khi gửi.
- **Prompt mẫu:** `Tôi có bảng điểm đã thay họ tên bằng mã HS01–HS42, bỏ ngày sinh, CCCD, SĐT. Gợi ý 3 cách phân tích: phân bố điểm, môn yếu nhất, tương quan Toán–Tin.`
- **Kiểm chứng:** Mở file đã làm sạch, lọc mọi cột; tìm kiếm họ tên, 9–12 chữ số liên tiếp; bảng mã gốc lưu ở máy, không gửi.
- **Tiêu chí:** 4 = bỏ đủ 4 cột + mã hóa + kiểm lại; 3 = bỏ đủ nhưng không kiểm; 2 = chỉ đổi tên; 1 = gửi nguyên file.
- **Lỗi hay gặp:** Quên cột "ghi chú" có tên, hoặc để lại ngày sinh + lớp.
- **Nâng cao:** Giải thích vì sao ngày sinh + lớp vẫn xác định được một người.

## P05 🔍 – Văn bản pháp luật không tồn tại
- **Cấp/Thời lượng:** THPT · 15 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** AI viết: "Theo Nghị định 999/2025/NĐ-CP, học sinh THPT bắt buộc ghi rõ mọi nội dung do AI tạo trong bài thi". Kiểm tra.
- **Prompt mẫu:** `Cho tên đầy đủ, ngày ban hành, cơ quan ban hành và link văn bản này. Nếu không chắc nó tồn tại thì nói rõ.`
- **Kiểm chứng:** Tra trên Cơ sở dữ liệu quốc gia về văn bản pháp luật (vbpl.vn), thuvienphapluat.vn, trang Bộ GD&ĐT; tra theo số hiệu và theo nội dung.
- **Đáp án lỗi:** Văn bản này **hư cấu** (số hiệu và nội dung do biên soạn), không tra ra. Hỏi thêm AI thường bịa tiếp ngày ban hành.
- **Rubric:** 4 = tra 2 nguồn chính thức + kết luận; 3 = tra 1 nguồn; 2 = chỉ nghi; 1 = trích dẫn lại.
- **Lỗi AI hay gặp:** Bịa số hiệu văn bản nghe thật; nói đúng cơ quan nhưng sai nội dung.
- **Nâng cao:** Tìm văn bản **thật** về dữ liệu cá nhân (Nghị định 13/2023/NĐ-CP) và tóm tắt 3 dòng.

## P06 – Ba mức dùng AI trong bài thuyết trình
- **Cấp/Thời lượng:** THPT · 15 phút · **Kỹ năng:** liêm chính học thuật
- **Đề bài:** Nhóm 4 bạn làm thuyết trình "Chuyển đổi số ở địa phương". Phân loại 6 việc vào 3 nhóm: được dùng tự do / dùng và ghi rõ / không được dùng: (1) sửa lỗi chính tả, (2) tìm ý, (3) viết nguyên đoạn nội dung, (4) tạo ảnh minh họa, (5) bịa số liệu khảo sát, (6) tóm tắt tài liệu thầy cho.
- **Prompt mẫu:** `Liệt kê rủi ro khi dùng AI viết nguyên đoạn bài nộp cho trường, theo góc nhìn học sinh lớp 11. Không khuyên cách che giấu.`
- **Kiểm chứng:** Đối chiếu quy định của trường/thầy cô; mọi số liệu trong bài phải truy được nguồn thật.
- **Tiêu chí:** 4 = phân loại hợp lý + giải thích từng việc; 3 = phân loại đúng, giải thích sơ; 2 = chỉ 3–4 việc; 1 = "dùng gì cũng được".
- **Lỗi hay gặp:** Coi "bịa số liệu khảo sát" là sáng tạo; AI giúp che dấu vết nhưng đó là gian lận.
- **Nâng cao:** Soạn mẫu "Phụ lục: Tôi đã dùng AI như thế nào" cho nhóm.

## P07 – Đọc traceback cùng AI
- **Cấp/Thời lượng:** THPT · 15 phút · **Kỹ năng:** debug code
- **Đề bài:** Code duyệt danh sách điểm 30 em bằng `for i in range(31): print(diem[i])` báo `IndexError: list index out of range`. Dùng AI chẩn đoán nhưng tự sửa.
- **Prompt mẫu:** `Python báo [dán traceback], đoạn code [dán code]. Giải thích lỗi, chỉ dòng gây lỗi, đưa 2 cách sửa và nói cách nào nên dùng khi danh sách có độ dài thay đổi.`
- **Kiểm chứng:** In `len(diem)`; chạy với danh sách 30 và 31 phần tử.
- **Tiêu chí:** 4 = dùng `range(len(diem))` hoặc `for d in diem` + test độ dài khác; 3 = sửa thành 30 cứng; 2 = chép AI; 1 = không chạy lại.
- **Lỗi AI hay gặp:** Sửa số cứng 30 làm lỗi quay lại khi thêm học sinh.
- **Nâng cao:** Viết hàm `tb(diem)` xử lý danh sách rỗng.

## P08 🔍 – Độ phức tạp tìm kiếm nhị phân
- **Cấp/Thời lượng:** THPT · 12 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** AI viết: "Tìm kiếm nhị phân trên danh sách đã sắp xếp có độ phức tạp O(n), với 1.000.000 phần tử cần khoảng 500.000 bước". Kiểm tra.
- **Prompt mẫu:** `Giải thích tìm kiếm nhị phân, độ phức tạp thời gian, và tính số bước tối đa cho 1.000.000 phần tử, ghi phép tính.`
- **Kiểm chứng:** Mỗi bước chia đôi: 2^20 = 1.048.576 ≥ 1.000.000; đối chiếu sách Tin 11, hoặc chạy code đếm bước.
- **Đáp án lỗi:** Đúng là **O(log n)**, tối đa khoảng **20 bước**; O(n) và 500.000 bước là tìm tuần tự (trung bình).
- **Rubric:** 4 = sửa đúng cả hai ý + tính 2^20; 3 = sửa O(log n); 2 = nghi ngờ; 1 = tin AI.
- **Lỗi AI hay gặp:** Lẫn độ phức tạp tìm kiếm tuần tự và nhị phân; quên điều kiện danh sách đã sắp xếp.
- **Nâng cao:** Viết code đếm số bước thực tế cho n = 10, 1000, 1.000.000.

## P09 – Dự án nhỏ: sổ chi tiêu cá nhân
- **Cấp/Thời lượng:** THPT · 25 phút · **Kỹ năng:** dự án
- **Đề bài:** Làm bản mẫu sổ chi tiêu cho học sinh: nhập khoản chi (ăn sáng 25.000đ, xe buýt 7.000đ, photo 15.000đ…), tổng theo tuần. Dùng AI chia 4 bước, tự viết mỗi bước rồi nhờ AI soát lỗi.
- **Prompt mẫu:** `Mình lớp 11, biết Python cơ bản. Chia dự án "sổ chi tiêu" thành 4 bước nhỏ, mỗi bước <30 dòng code. Chưa đưa code, chỉ mô tả bước và cách test.`
- **Kiểm chứng:** Test với dữ liệu mẫu: 25.000 + 7.000 + 15.000 = 47.000; thử nhập chữ thay số.
- **Tiêu chí:** 4 = chạy đúng + xử lý nhập sai + ghi nhận phần AI; 3 = chạy đúng; 2 = chạy một phần; 1 = chép cả dự án.
- **Lỗi AI hay gặp:** Dùng float cho tiền; quên kiểm tra số âm.
- **Nâng cao:** Xuất CSV, vẽ biểu đồ cột theo ngày.

## P10 – Hỏi AI về định hướng ngành học
- **Cấp/Thời lượng:** THPT · 15 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** Nhờ AI gợi ý 3 ngành phù hợp với em thích Tin và Toán. Với mỗi ngành, tìm điểm chuẩn và tổ hợp xét tuyển năm gần nhất trên **website chính thức của trường**; không dùng số AI đưa.
- **Prompt mẫu:** `Mình thích Tin học và Toán, ở [tỉnh]. Gợi ý 3 ngành, nêu lý do, và nhắc mình tra điểm chuẩn ở đâu cho đáng tin. Đừng đưa điểm chuẩn cụ thể.`
- **Kiểm chứng:** Trang tuyển sinh của trường, thông báo của Bộ GD&ĐT; ghi năm tra cứu.
- **Tiêu chí:** 4 = 3 ngành đều có số liệu từ nguồn chính thức + ghi năm; 3 = 2 ngành; 2 = chỉ dùng số AI; 1 = không kiểm.
- **Lỗi AI hay gặp:** Điểm chuẩn lỗi thời hoặc bịa; nhầm tổ hợp xét tuyển.
- **Nâng cao:** Lập bảng so sánh 3 ngành theo học phí, điểm, cơ hội việc làm (có nguồn).

---
# CẤP SINH VIÊN (S01–S10)

## S01 – Tóm tắt tài liệu có kiểm chứng
- **Cấp/Thời lượng:** Sinh viên · 15 phút · **Kỹ năng:** prompt
- **Đề bài:** Có tài liệu 8 trang về an toàn thông tin. Yêu cầu AI tóm tắt 5 ý và **trích số trang** cho từng ý; sau đó tự mở tài liệu kiểm 5 ý.
- **Prompt mẫu:** `Dưới đây là tài liệu [dán/đính kèm]. Tóm tắt 5 ý chính, mỗi ý kèm trang hoặc đoạn trích nguyên văn ≤15 từ. Ý nào không có trong tài liệu thì ghi "không có".`
- **Kiểm chứng:** Tìm đoạn trích trong tài liệu (Ctrl+F); ý nào không tìm thấy đánh dấu lỗi.
- **Tiêu chí:** 4 = kiểm 5/5, nêu ý không có thật; 3 = kiểm 5/5 không lỗi; 2 = kiểm 2–3; 1 = dùng nguyên.
- **Lỗi AI hay gặp:** Thêm ý từ kiến thức chung vào như thể có trong tài liệu.
- **Nâng cao:** So tóm tắt khi yêu cầu "chỉ dùng thông tin trong tài liệu".

## S02 🔍 – Danh mục tham khảo có DOI giả
- **Cấp/Thời lượng:** Sinh viên · 20 phút · **Kỹ năng:** liêm chính học thuật
- **Đề bài:** AI đưa 3 tài liệu: (1) *Nguyen, T.A. (2022). Generative AI in Vietnamese Classrooms. J. Edu. Tech. Asia, 14(3). doi:10.9999/jeta.2022.0314*; (2) *Vaswani et al. (2017). Attention Is All You Need. NeurIPS*; (3) *Tran, K.L. (2023). Ethical AI for Gen Z, Hanoi Univ. Press, tr. 88–120*. Kiểm tra từng cái.
- **Prompt mẫu:** `Gợi ý 3 tài liệu học thuật về AI trong giáo dục, kèm DOI. Cho biết cái nào bạn chắc chắn có thật, cái nào có thể bịa.`
- **Kiểm chứng:** Dán DOI vào doi.org hoặc Crossref; tra tiêu đề trên Google Scholar; kiểm thư viện trường.
- **Đáp án lỗi:** (1) và (3) **hư cấu** (DOI 10.9999 không phải tiền tố thật, không tìm thấy); (2) là bài **có thật** (2017, NeurIPS/NIPS).
- **Rubric:** 4 = đúng 3/3 + nêu cách tra; 3 = đúng 2/3; 2 = đúng 1/3; 1 = chấp nhận cả 3.
- **Lỗi AI hay gặp:** Trộn tài liệu thật với tài liệu bịa; DOI, số trang bịa theo định dạng chuẩn.
- **Nâng cao:** Lập quy trình 4 bước kiểm danh mục tham khảo trước khi nộp.

## S03 🔍 – Hàm Python có đối số mặc định nguy hiểm
- **Cấp/Thời lượng:** Sinh viên · 20 phút · **Kỹ năng:** debug code
- **Đề bài:** AI viết `def them(sv, ds=[]): ds.append(sv); return ds` và nói "an toàn, mỗi lần gọi tạo danh sách mới". Gọi `them("An")` rồi `them("Bình")` và quan sát.
- **Prompt mẫu:** `Viết hàm Python thêm sinh viên vào danh sách, tránh lỗi đối số mặc định có thể thay đổi, kèm test gọi 2 lần liên tiếp.`
- **Kiểm chứng:** Chạy 2 lần gọi liên tiếp; in ra kết quả lần 2.
- **Đáp án lỗi:** Lần 2 trả `['An', 'Bình']` vì `ds=[]` tạo **một lần** khi định nghĩa hàm. Sửa: `ds=None` rồi `if ds is None: ds = []`.
- **Rubric:** 4 = tái hiện lỗi + sửa + giải thích; 3 = sửa đúng; 2 = nhận ra, sửa lệch; 1 = tin AI.
- **Lỗi AI hay gặp:** Giải thích sai cơ chế; không viết test gọi lặp.
- **Nâng cao:** Tìm 2 ví dụ khác cùng dạng (dict mặc định, `datetime.now()` mặc định).

## S04 – Ẩn danh dữ liệu khảo sát đồ án
- **Cấp/Thời lượng:** Sinh viên · 20 phút · **Kỹ năng:** an toàn dữ liệu
- **Đề bài:** Khảo sát 120 sinh viên (họ tên, email trường, MSSV, thu nhập gia đình, sức khỏe tinh thần). Muốn dùng AI phân tích. Xác định dữ liệu cá nhân/nhạy cảm theo Nghị định 13/2023/NĐ-CP, đề xuất cách xử lý.
- **Prompt mẫu:** `Bảng khảo sát có các cột [liệt kê]. Phân loại cột nào là dữ liệu cá nhân cơ bản, cột nào nhạy cảm, và đề xuất ẩn danh hóa. Đây chỉ là gợi ý, tôi sẽ tự đối chiếu văn bản luật.`
- **Kiểm chứng:** Đọc điều khoản định nghĩa dữ liệu cá nhân trong Nghị định 13/2023/NĐ-CP trên vbpl.vn; hỏi giảng viên về đạo đức nghiên cứu; có sự đồng ý của người khảo sát.
- **Tiêu chí:** 4 = phân loại đúng + ẩn danh + nêu sự đồng ý; 3 = phân loại và ẩn danh; 2 = chỉ xóa tên; 1 = gửi nguyên.
- **Lỗi hay gặp:** Xóa tên nhưng giữ MSSV (vẫn định danh); xem sức khỏe là dữ liệu thường.
- **Nâng cao:** Thử k-ẩn danh đơn giản: nhóm theo khoa + năm, gộp nhóm <5 người.

## S05 🔍 – Tương quan không phải nhân quả
- **Cấp/Thời lượng:** Sinh viên · 15 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** Khảo sát 60 sinh viên: số giờ dùng AI/tuần và điểm GPA có hệ số tương quan r = 0,8. AI kết luận: "Dùng AI nhiều **làm tăng** GPA; 80% GPA được giải thích bởi giờ dùng AI". Chỉ ra các sai sót.
- **Prompt mẫu:** `Hệ số tương quan r = 0,8 giữa giờ dùng AI và GPA (n = 60). Giải thích đúng ý nghĩa, hạn chế, và liệt kê biến gây nhiễu có thể có.`
- **Kiểm chứng:** Tính R² = r² = 0,64; tìm biến nhiễu (giờ tự học, ngành, năng lực nền); đối chiếu giáo trình thống kê.
- **Đáp án lỗi:** (1) tương quan ≠ nhân quả; (2) R² = 0,64 → **64%**, không phải 80%.
- **Rubric:** 4 = chỉ ra cả hai + nêu ≥1 biến nhiễu; 3 = chỉ ra cả hai; 2 = một lỗi; 1 = tin kết luận.
- **Lỗi AI hay gặp:** Nhầm r với R²; dùng từ "làm tăng" khi chỉ có tương quan.
- **Nâng cao:** Thiết kế khảo sát có thể kiểm nhân quả (đối chứng).

## S06 – Diễn đạt lại và ghi nhận khi dùng AI
- **Cấp/Thời lượng:** Sinh viên · 20 phút · **Kỹ năng:** liêm chính học thuật
- **Đề bài:** Sinh viên nhờ AI "viết lại cho khỏi trùng" một đoạn chép từ bài báo. Phân tích: đây có phải đạo văn không, và cách làm đúng (đọc, tự diễn đạt, trích dẫn, ghi AI đã hỗ trợ ở đâu).
- **Prompt mẫu:** `Góp ý đoạn văn của tôi [dán] về độ rõ ràng và ngữ pháp. Chỉ chỉ ra chỗ cần sửa, không viết lại hộ.`
- **Kiểm chứng:** So đoạn cuối với nguồn gốc; công cụ kiểm trùng nếu trường cung cấp; ghi chú "AI hỗ trợ kiểm tra ngữ pháp".
- **Tiêu chí:** 4 = tự diễn đạt + trích nguồn gốc + khai báo AI; 3 = có nguồn, không khai báo; 2 = viết lại bằng AI có nguồn; 1 = "viết lại cho khỏi trùng".
- **Lỗi hay gặp:** Nghĩ đổi từ là hết đạo văn; AI sinh câu "mượn" ý nguồn gốc mà không nói.
- **Nâng cao:** Soạn mục "Tuyên bố sử dụng AI" 3 dòng cho báo cáo.

## S07 🔍 – Truy vấn SQL dùng COUNT trong WHERE
- **Cấp/Thời lượng:** Sinh viên · 20 phút · **Kỹ năng:** debug code
- **Đề bài:** Bảng `dangky(mssv, mon)`. Yêu cầu "tìm sinh viên đăng ký trên 5 môn". AI viết: `SELECT mssv FROM dangky WHERE COUNT(mon) > 5 GROUP BY mssv;` và nói chạy được. Chạy thử, sửa.
- **Prompt mẫu:** `Viết SQL tìm mssv đăng ký trên 5 môn từ bảng dangky(mssv, mon). Giải thích khác nhau giữa WHERE và HAVING, kèm dữ liệu mẫu để chạy thử.`
- **Kiểm chứng:** Chạy trên SQLite/DB Fiddle với 3 sinh viên mẫu (có người 4, 6, 7 môn).
- **Đáp án lỗi:** Hàm tổng hợp không dùng trong `WHERE` (báo lỗi); đúng: `SELECT mssv FROM dangky GROUP BY mssv HAVING COUNT(mon) > 5;`.
- **Rubric:** 4 = chạy thử + sửa HAVING + giải thích; 3 = sửa đúng; 2 = nhận ra, sửa lệch; 1 = tin AI.
- **Lỗi AI hay gặp:** Nhầm WHERE/HAVING; quên môn lặp lại khi đếm (`COUNT(DISTINCT mon)`).
- **Nâng cao:** Thêm điều kiện học kỳ; xử lý đăng ký trùng.

## S08 🔍 – Ước lượng thị trường nhưng phép tính tự mâu thuẫn
- **Cấp/Thời lượng:** Sinh viên · 15 phút · **Kỹ năng:** kiểm chứng
- **Đề bài:** AI viết cho bài đồ án khởi nghiệp: "Việt Nam có khoảng 100 triệu dân, 80% dùng Internet, tức 90 triệu người; nếu 2% mua app giá 50.000đ thì doanh thu 90 tỉ đồng". Kiểm lại mọi phép tính và nguồn.
- **Prompt mẫu:** `Ước lượng doanh thu app học tiếng Anh ở Việt Nam. Liệt kê từng giả định, số liệu, nguồn, và phép tính từng bước. Giả định nào là bạn đoán thì ghi "giả định".`
- **Kiểm chứng:** Tự tính; tra dân số và tỉ lệ dùng Internet ở Tổng cục Thống kê / báo cáo chính thức; ghi năm.
- **Đáp án lỗi:** 80% × 100 triệu = **80 triệu** (không phải 90); 2% × 80 triệu = 1,6 triệu người × 50.000đ = **80 tỉ đồng** (không phải 90 tỉ). Số liệu dân số/Internet phải tra nguồn.
- **Rubric:** 4 = sửa cả 2 phép tính + tra nguồn; 3 = sửa 2 phép tính; 2 = sửa 1; 1 = tin AI.
- **Lỗi AI hay gặp:** Làm tròn tuỳ tiện; số liệu lỗi thời không ghi năm; giả định không ghi rõ.
- **Nâng cao:** Làm 3 kịch bản (thấp/vừa/cao) có phân tích độ nhạy.

## S09 – Dự án: chatbot hỏi đáp quy chế của khoa
- **Cấp/Thời lượng:** Sinh viên · 25 phút · **Kỹ năng:** dự án
- **Đề bài:** Thiết kế chatbot trả lời câu hỏi từ 1 file quy chế đào tạo (30 trang). Viết yêu cầu, luồng xử lý (chia đoạn, tìm đoạn liên quan, trả lời kèm trích dẫn), và bộ 20 câu hỏi kiểm thử gồm cả câu **không có** trong quy chế.
- **Prompt mẫu:** `Bạn chỉ được trả lời dựa trên các đoạn sau [đoạn]. Trả lời kèm số điều khoản. Nếu không có thông tin, nói "Quy chế không đề cập".`
- **Kiểm chứng:** Chạy 20 câu; đếm: đúng có trích dẫn, đúng không trích dẫn, sai, bịa khi lẽ ra phải từ chối.
- **Tiêu chí:** 4 = bộ test đủ loại + báo cáo số liệu + sửa prompt; 3 = có test và số liệu; 2 = test vài câu; 1 = không test.
- **Lỗi AI hay gặp:** Bịa điều khoản khi không có; trả lời theo kiến thức chung.
- **Nâng cao:** Thêm đo tỉ lệ từ chối đúng; so 2 cách chia đoạn.

## S10 – Tự đánh giá: so sánh hai prompt bằng bộ test
- **Cấp/Thời lượng:** Sinh viên · 25 phút · **Kỹ năng:** prompt
- **Đề bài:** Cần prompt phân loại 10 email khách hàng thành "khiếu nại / hỏi giá / khác". Viết 2 prompt, chạy trên cùng 10 email có nhãn đúng do bạn gán, tính độ chính xác (số đúng/10), chọn prompt tốt hơn và nêu lỗi còn lại.
- **Prompt mẫu:** `Phân loại email dưới đây thành đúng 1 nhãn: khiếu nại / hỏi giá / khác. Chỉ trả về nhãn, không giải thích. Email: [nội dung]`
- **Kiểm chứng:** Bảng 10 dòng: email, nhãn đúng, nhãn A, nhãn B; đếm; chạy lại 2 lần xem kết quả có ổn định.
- **Tiêu chí:** 4 = bảng đủ + chạy lặp + phân tích lỗi; 3 = bảng đủ; 2 = chấm cảm tính; 1 = chọn prompt theo cảm giác.
- **Lỗi AI hay gặp:** Trả lời có giải thích thừa; nhãn lệch tên; kết quả đổi giữa các lần chạy.
- **Nâng cao:** Thêm ví dụ mẫu (few-shot) và đo lại; viết ma trận nhầm lẫn.

---
**Gợi ý triển khai:** mỗi buổi 45 phút: 1 bài thường + 1 bài 🔍. Chấm theo rubric từng bài; lưu lại câu trả lời của AI để làm "ca lỗi thật" cho khóa sau.
