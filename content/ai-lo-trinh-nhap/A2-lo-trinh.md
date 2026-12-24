# A2 – Khung LỘ TRÌNH HỌC AI (THCS · THPT · Sinh viên) – BẢN NHÁP

> Trạng thái: nháp chờ duyệt. Chưa cập nhật lên website.
> Trục xuyên suốt: (1) tư duy phản biện, (2) kiểm chứng đầu ra AI, (3) an toàn thông tin cá nhân, (4) liêm chính học thuật.
> Cách học: "Tự nghĩ trước – hỏi AI – kiểm chứng – ghi lại phần mình tự làm".

## 0. Căn cứ đối chiếu
- UNESCO *AI competency framework for students* (2024): 4 chiều – tư duy lấy con người làm trung tâm, đạo đức AI, kỹ thuật & ứng dụng AI, thiết kế hệ thống AI; 3 mức tiến triển – Hiểu / Vận dụng / Sáng tạo. Nguồn: https://www.unesco.org/en/articles/ai-competency-framework-students
- Cách ánh xạ: THCS ≈ mức Hiểu; THPT ≈ mức Vận dụng; Sinh viên ≈ mức Sáng tạo (đề xuất, không phải quy định của UNESCO).
- GDPT 2018 môn Tin học (năng lực số, chủ đề đạo đức – pháp luật – văn hóa trong môi trường số): chưa tra lại văn bản gốc trong lần này → **cần đối chiếu chính thức** trước khi ghi lên web.
- Viết tắt nguồn: **G:** = id trong `src/data/aiGuides.ts`; **K:** = kịch bản trong `content/kich-ban/` (L00–L20 = claude-zero; sNN = newsletter; tên = bài chủ đề). Kịch bản nguồn nhatanh.ai chỉ là nguyên liệu, phải viết lại bằng giọng TA và kiểm quyền sử dụng.

Bài đã có trên web (6): `hoi-dung-cach`, `kiem-chung-thong-tin`, `hoc-bai-khong-chep`, `debug-code-voi-ai`, `bao-ve-thong-tin-ca-nhan`, `lam-du-an-nho` (đều gắn cả 3 cấp). Khóa Applied AI / HP7 (Gemini API + Python, 12 buổi) là đầu ra nâng cao cho THPT/SV.

---
## 1. THCS (lớp 6–9) – mức "HIỂU, dùng có người lớn kèm"
Thời lượng: 7 bài × 45 phút. Không yêu cầu tài khoản cá nhân: dùng tài khoản/công cụ do thầy cô quản lý (xem mục 5).

| # | Tên bài | Mục tiêu đo được | Phút | Kỹ năng AI | Tư duy phản biện | Bài tập | Tái dùng |
|---|---|---|---|---|---|---|---|
| T1 | AI là gì, không là gì | Nêu đúng 3 việc AI làm tốt, 3 việc dễ sai; phân biệt AI với người/tìm kiếm | 45 | Khái niệm AI, mô hình đoán chữ | Không gán "biết/hiểu/cảm xúc" cho AI | B01 Phân loại 10 tình huống "AI làm được/không" | K: L01, ai-no-wall (tham khảo) |
| T2 | Đặt câu hỏi rõ cho AI | Viết lại 3 câu hỏi mơ hồ theo mẫu 4 phần, kết quả hữu ích hơn (tự chấm 3 tiêu chí) | 45 | Prompt cơ bản | Tự hỏi "mình muốn gì" trước khi hỏi | B02 Cặp câu hỏi trước/sau | G: hoi-dung-cach |
| T3 | Điều không gõ vào AI | Liệt kê 6 loại thông tin cá nhân không nhập; xử lý 5 tình huống đúng ≥4 | 45 | An toàn dữ liệu | Hỏi "ai đọc được thứ này?" | B03 Ẩn danh hóa 1 đoạn văn mẫu | G: bao-ve-thong-tin-ca-nhan; K: L05 |
| T4 | Kiểm chứng trong 3 phút | Với 3 câu trả lời AI, tìm ≥1 nguồn gốc đối chiếu cho mỗi câu, đánh dấu đúng/sai/chưa rõ | 45 | Đối chiếu nguồn | Nhận biết bịa, tự tin giả | B04 "Săn lỗi AI" theo nhóm | G: kiem-chung-thong-tin |
| T5 | Học bài với AI, không chép bài | Dùng AI giải thích 1 khái niệm, rồi tự giải thích lại không nhìn; làm đúng ≥3/4 câu kiểm tra nhanh | 45 | AI làm "gia sư" | Phân biệt "hiểu" và "có đáp án" | B05 Nhật ký học: phần AI / phần mình | G: hoc-bai-khong-chep |
| T6 | AI trong bài tập: chép hay học? | Viết quy tắc cá nhân 5 dòng về khi nào được/không được dùng AI; ghi nguồn khi dùng | 45 | Khai báo dùng AI | Liêm chính, nhận trách nhiệm kết quả | B06 Mẫu "Khai báo dùng AI" | Mới (K: s03 về AI thuyết phục, tham khảo) |
| T7 | Dự án nhỏ: sản phẩm Scratch/Python có AI hỗ trợ | Hoàn thành 1 sản phẩm chạy được; nêu 2 chỗ AI gợi ý sai/chưa phù hợp và cách sửa | 90 (2 tiết) | AI hỗ trợ ý tưởng/lỗi | Thử – sai – kiểm thử | B07 Dự án + báo cáo "AI sai ở đâu" | G: lam-du-an-nho, debug-code-voi-ai (rút gọn) |

---
## 2. THPT (lớp 10–12) – mức "VẬN DỤNG"
Thời lượng: 8 bài × 60 phút.

| # | Tên bài | Mục tiêu đo được | Phút | Kỹ năng AI | Tư duy phản biện | Bài tập | Tái dùng |
|---|---|---|---|---|---|---|---|
| P1 | Prompt có cấu trúc & lặp cải tiến | Cải tiến 1 prompt qua ≥3 vòng, đo bằng rubric 4 tiêu chí | 60 | Prompt, ngữ cảnh, ràng buộc | Đặt tiêu chí đánh giá trước | B08 Nhật ký prompt + rubric | G: hoi-dung-cach; K: s01 |
| P2 | Kiểm chứng & nhận diện ảo giác | Kiểm 10 khẳng định, phân loại lỗi (bịa nguồn, số sai, lỗi logic) | 60 | Đối chiếu đa nguồn | Thiên kiến, nguồn thứ cấp | B09 Bảng kiểm chứng 10 dòng | G: kiem-chung-thong-tin |
| P3 | Dữ liệu cá nhân & quyền riêng tư | Lập "bảng phân loại dữ liệu" cho 1 tình huống trường học; chỉ ra 3 rủi ro | 60 | Cài đặt riêng tư, ẩn danh | Đánh giá rủi ro – lợi ích | B10 Chính sách dữ liệu 1 trang cho nhóm | G: bao-ve-thong-tin-ca-nhan; K: L05 |
| P4 | Học sâu một môn với AI | Soạn đề cương ôn 1 chuyên đề; tự thi thử, khoanh phần AI giải thích sai | 60 | AI tạo câu hỏi/ôn tập | Tự kiểm tra hiểu, không phụ thuộc | B11 Bộ câu hỏi tự luyện + chữa | G: hoc-bai-khong-chep |
| P5 | Liêm chính học thuật & trích dẫn | Viết bài ngắn có khai báo dùng AI + trích nguồn đúng; phân biệt hỗ trợ / đạo văn | 60 | Ghi nhận phần AI | Trách nhiệm tác giả | B12 Bài luận + phiếu khai báo | Mới; K: s02 (duyệt trước khi tin) |
| P6 | Code với AI, hiểu từng dòng | Sửa 3 lỗi có kiểm thử; giải thích được mỗi dòng AI sinh | 60 | Debug, đọc code | Kiểm thử, không chạy mù | B13 Bài debug + giải thích dòng | G: debug-code-voi-ai |
| P7 | Thiên kiến, tác động xã hội, việc làm | Viết ý kiến có lập luận 400 từ về 1 chủ đề AI-xã hội, có phản biện bên kia | 60 | Hiểu dữ liệu huấn luyện | Phân tích nhiều phía | B14 Tranh biện 2 phía | K: ai-jobs, ai-jobs-growing, s03 |
| P8 | Dự án cuối: ứng dụng/nghiên cứu nhỏ | Sản phẩm chạy được + báo cáo quy trình + danh sách kiểm chứng + nhật ký AI | 120 | Làm dự án, (tùy chọn) API Gemini | Tự đánh giá, nhận phản hồi | B15 Hồ sơ dự án | G: lam-du-an-nho; K: vibe-coding-non-tech; khóa HP7 |

---
## 3. Sinh viên – mức "SÁNG TẠO / CHUYÊN NGHIỆP"
Thời lượng: 8 bài × 90 phút (có thể gộp học online).

| # | Tên bài | Mục tiêu đo được | Phút | Kỹ năng AI | Tư duy phản biện | Bài tập | Tái dùng |
|---|---|---|---|---|---|---|---|
| S1 | Chọn công cụ & hiểu giới hạn mô hình | So sánh ≥3 mô hình/công cụ trên cùng 1 nhiệm vụ với tiêu chí rõ | 90 | Chọn mô hình, chi phí, giới hạn | Đánh giá theo bằng chứng | B16 Bảng so sánh có số liệu | K: claude-models, claude-usage, chuyen-sang-claude |
| S2 | Giao việc cho AI có duyệt | Thiết kế quy trình "AI làm – người duyệt" cho 1 tác vụ; ghi điểm duyệt | 90 | Giao việc, ngữ cảnh, bộ nhớ | Điểm kiểm soát của con người | B17 Quy trình + checklist duyệt | K: s01, s02, L10 |
| S3 | Nghiên cứu & kiểm chứng nguồn | Tổng quan 5 nguồn, dò 100% trích dẫn AI đưa ra là có thật | 90 | AI hỗ trợ tìm/tóm tắt | Nguồn sơ cấp, trích dẫn bịa | B18 Bảng truy vết nguồn | G: kiem-chung-thong-tin |
| S4 | Liêm chính & đạo đức học thuật | Soạn tuyên bố dùng AI cho 1 đồ án theo quy định trường; nêu ranh giới cho phép | 90 | Khai báo, lưu vết | Trách nhiệm, tự chủ | B19 Phụ lục khai báo AI | Mới (cần quy định trường) |
| S5 | Dữ liệu, riêng tư, an toàn | Đánh giá rủi ro dữ liệu của 1 dự án (3 mức), đề xuất biện pháp | 90 | Ẩn danh, quyền truy cập | Phân tích mối đe dọa | B20 Báo cáo rủi ro 2 trang | G: bao-ve-thong-tin-ca-nhan; K: L05 |
| S6 | Lập trình với AI & API | Gọi API Gemini từ Python, có xử lý lỗi, kiểm thử 5 ca | 90 | API, tích hợp | Kiểm thử đầu ra không chắc chắn | B21 Chatbot/nhận diện ảnh nhỏ | Khóa Applied AI HP7; G: debug-code-voi-ai |
| S7 | Tự động hóa công việc | Dựng 1 quy trình tự chạy (vd bản tin sáng), đo tiết kiệm thời gian & sai sót | 90 | Agent, tự động hóa | Rủi ro khi giao quyền | B22 Quy trình + nhật ký lỗi | K: L12–L16 (xem L15), claude-artifacts, skill-cho-claude |
| S8 | Đồ án tích hợp & hồ sơ năng lực | Sản phẩm + báo cáo phương pháp + minh bạch AI + bảo vệ trước hội đồng | 180 | Tích hợp toàn bộ | Phản biện của chính mình | B23 Đồ án + hồ sơ | G: lam-du-an-nho; K: vibe-coding-non-tech, L20 |

---
## 4. Ma trận kỹ năng × cấp (● chính · ○ giới thiệu · – không dạy)
| Kỹ năng | THCS | THPT | SV |
|---|---|---|---|
| Hiểu AI là gì / giới hạn | ● | ● | ● |
| Viết prompt có cấu trúc | ● | ● | ● |
| Kiểm chứng đầu ra | ● | ● | ● |
| Nhận diện ảo giác/thiên kiến | ○ | ● | ● |
| An toàn thông tin cá nhân | ● | ● | ● |
| Liêm chính, khai báo dùng AI | ○ | ● | ● |
| Học tập với AI (gia sư) | ● | ● | ○ |
| Code/debug với AI | ○ | ● | ● |
| Dùng API / tích hợp | – | ○ | ● |
| Tự động hóa / agent | – | – | ● |
| Phản biện tác động xã hội | ○ | ● | ● |
| Thiết kế & đánh giá hệ thống AI (UNESCO: Sáng tạo) | – | ○ | ● |

## 5. Điều kiện tiên quyết
- THCS: biết dùng máy tính, gõ văn bản, trình duyệt; (T7) quen Scratch/Python cơ bản.
- THPT: hoàn thành T1–T5 hoặc làm bài kiểm tra đầu vào tương đương; (P6, P8) biết Python cơ bản.
- SV: Python cơ bản, kỹ năng tìm tài liệu; (S6) đã học HP1–HP6 hoặc tương đương.
- Giáo viên: đã đọc khung A2, biết cách chấm rubric kiểm chứng; có tài khoản/công cụ do trường/trung tâm quản lý.

## 6. Rủi ro và vấn đề CẦN CHỦ TRƯỜNG QUYẾT (không tự chốt)
1. **Độ tuổi tối thiểu dùng công cụ AI:** nhiều dịch vụ yêu cầu từ 13 hoặc 18 tuổi (hoặc có phụ huynh đồng ý) – cần xác minh điều khoản từng nhà cung cấp. Quyết: THCS dùng chung tài khoản giáo viên/chế độ trình diễn hay không dùng trực tiếp?
2. **Đồng ý của phụ huynh** cho học sinh <18 (mẫu đơn, lưu trữ).
3. **Tài khoản:** trường cấp hay học sinh tự lập? Ai quản lý, dữ liệu lưu ở đâu?
4. **Dữ liệu học sinh:** có cấm hoàn toàn tên thật/ảnh/điểm khi dùng AI không? Có lưu lịch sử trò chuyện không?
5. **Chính sách liêm chính:** mức được phép dùng AI trong bài kiểm tra/đồ án; hình phạt vi phạm; ai duyệt phiếu khai báo.
6. **Chi phí & công cụ:** miễn phí hay trả phí; chọn nhà cung cấp nào; kế hoạch dự phòng khi dịch vụ đổi điều khoản.
7. **Chính sách pháp lý:** quy định về bảo vệ dữ liệu cá nhân ở Việt Nam và hướng dẫn của Bộ GD&ĐT về AI trong dạy học – cần kiểm tra văn bản hiện hành, chưa tra trong lần này.
8. **Bản quyền kịch bản nguồn nhatanh.ai:** xin phép/ghi nguồn hay chỉ tham khảo ý và viết lại hoàn toàn?
9. **Đánh giá công bằng:** học sinh không có thiết bị/mạng; phương án thay thế offline.
10. **Rủi ro nội dung:** AI trả lời sai, độc hại, thiên kiến → quy trình báo cho giáo viên khi gặp.

## 7. Việc sau khi duyệt (gợi ý thứ tự)
1) Chốt mục 6; 2) đối chiếu GDPT 2018 và hướng dẫn Bộ; 3) viết 8 bài còn thiếu trong `aiGuides.ts` (T1, T6, P5, P7, S1–S4 ưu tiên); 4) viết bộ bài tập B01–B23 + rubric; 5) viết lại nguyên liệu từ kịch bản nguồn; 6) đưa lên website (lộ trình + bài tập); 7) thử với 1 lớp, điều chỉnh.
