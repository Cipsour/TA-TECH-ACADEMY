# A4 – Kiểm chứng số liệu 15 kịch bản rủi ro cao nhất (ngày kiểm: 23/12/2026)

Phạm vi: ai-jobs, ai-jobs-growing, claude-models, claude-usage, fable-5-2, claude-2-0, vibe-coding-non-tech, skill-cho-claude, claude-artifacts, newsletter so-01..so-09. **Không sửa kịch bản.** Chỉ ghi nguồn đã thấy trong kết quả tìm kiếm; mã [Sx] xem bảng nguồn cuối file. Nhiều nguồn là báo/blog thứ cấp (ghi chú "tt"); nguồn chính thức được đánh dấu "CT".

Ký hiệu trạng thái: **ĐX** = đã xác minh · **SAI** = sai hoặc dễ gây hiểu sai · **LT** = lỗi thời · **KXM** = không xác minh được.

## 0. Mâu thuẫn SUPABASE_SECRET_KEY (vibe-coding-non-tech.md, dòng 45; chương 6 vs 9)

- Tài liệu Supabase [S8][S9] (CT): secret key (`sb_secret_...`) **chỉ dùng ở phần backend** (server, API có kiểm quyền, Edge Function); nó bỏ qua RLS; trình duyệt dùng nó sẽ bị trả 401; **không được gắn tiền tố `NEXT_PUBLIC_`**. Chỉ publishable key (`sb_publishable_...`) được để lộ ở web/mobile.
- Kết luận: **chương 6 đúng** (đặt trong `.env.local`, chỉ phần server đọc). **Chương 9 sai nếu hiểu là "không đưa key này lên Vercel"**: nếu app có route/server action dùng nó, phải khai báo trên Vercel dưới dạng biến môi trường **không tiền tố** (bật Sensitive nếu có) để server đọc được. Cái cần cấm là: dán vào chat, commit lên GitHub, hoặc gắn `NEXT_PUBLIC_`.
- Sửa đề xuất: ch.9 đổi thành "Nhập `NEXT_PUBLIC_SUPABASE_URL` và publishable key. Secret key chỉ nhập khi app có phần server cần nó, đặt tên không có `NEXT_PUBLIC_`, không bao giờ vào code phía trình duyệt." Nếu app thuần giao diện, bỏ hẳn secret key.
- Lưu ý đi kèm: key cũ `anon`/`service_role` đang bị thay thế; trang Supabase ghi hạn bỏ "đầu 2027", một bản cũ ghi "cuối 2026" (tt). Kiểm lại trang sống trước khi dạy. Tên biến `SUPABASE_SECRET_KEY` là quy ước của khóa học, không phải tên bắt buộc.

## 1. Bảng mệnh đề

| # | File:dòng | Mệnh đề | TT | Nguồn | Đề xuất sửa |
|---|---|---|---|---|---|
| 1 | ai-jobs:14 | Microsoft: 200.000 hội thoại Copilot, 785 nghề | ĐX | [S10] | Ghi rõ "Bing Copilot, dữ liệu 2024"; 785 nghề chỉ thấy ở nguồn tt |
| 2 | ai-jobs:14 | ILO tính riêng cho Việt Nam | ĐX | [S11][S12] CT | Thêm số: 20,8% việc làm (11,5 triệu) tiếp xúc tiềm năng |
| 3 | ai-jobs:15 | Klarna: AI làm việc 700 nhân viên, sau tuyển lại (Bloomberg 5/2025) | ĐX | [S15] tt | Tách rõ: tuyên bố "700 agent" là 2/2024; Bloomberg 8/5/2025 là lúc CEO đổi hướng |
| 4 | ai-jobs:38 | 67%, 98% | KXM | – | Không rõ thuộc nghiên cứu nào; ghi nguồn hoặc bỏ |
| 5 | ai-jobs:38 | Stanford 19% | LT | [S14] CT | Bản gốc 2025: giảm 13% (tương đối, kiểm soát yếu tố công ty). Bản 8/2026: ~11% (11/2022–6/2026); "19%" chỉ thấy ở bản tóm tắt tt. Ghi theo bản mới và nêu đây là chỉ báo mô tả, không phải nhân quả |
| 6 | ai-jobs:38 | ILO ~800.000 người | ĐX | [S12] CT | = nhân viên văn phòng/hành chính (0,8 triệu, 84,4% nhóm rủi ro cao nhất). Nên nêu thêm: chỉ ~1 triệu (<2%) nguy cơ bị tự động hóa hoàn toàn |
| 7 | ai-jobs:38 | Anthropic 27% xuống 9% | ĐX | [S28] tt | Là tỷ lệ junior trong **tuyển mới** kỹ thuật tại Anthropic (không phải toàn nhân sự; junior nói chung 21%→14%) |
| 8 | ai-jobs:38 | Anthropic 75% | KXM | – | Chưa rõ ngữ cảnh |
| 9 | ai-jobs:16 | AI xử lý tiếng Việt không dấu còn yếu | KXM | – | Đã gắn "quan điểm cá nhân"; giữ nhãn |
| 10 | ai-jobs:39 | "Kiểm tra cuối 2/11/2026, đã hơn 6 tuần" | LT | – | Cập nhật mốc; hôm nay 23/12 |
| 11 | ai-jobs-growing:14,40 | Bessen (IMF 2015): ATM, chi nhánh ngân hàng Mỹ tăng 43% | KXM | – | Không tìm thấy bài IMF hay số 43%; nguồn tt chỉ xác nhận ý "số chi nhánh tăng bù cho teller giảm". Giữ "cần kiểm chứng" hoặc dùng bài gốc Bessen |
| 12 | ai-jobs-growing:15,40 | Gartner: xóa 8,9 triệu, tạo 10,6 triệu việc đến 2030 | ĐX | [S13] CT | Thêm net +1,7 triệu; ngày 10/11/2026. Ý "không công bố phương pháp" KXM, đừng khẳng định |
| 13 | ai-jobs-growing:16,40 | SIA: doanh số chip 2026 ~1.500 tỷ USD | LT | [S36] CT | SIA/WSTS mùa thu (12/2026) dự báo ~1,8 nghìn tỷ; 1,5 nghìn tỷ là dự báo mùa xuân |
| 14 | ai-jobs-growing:40 | 796 tỷ USD | LT | [S36] | Doanh thu 2025 là 791,7 hoặc 795,6 tỷ tùy bản SIA/WSTS; dùng một nguồn nhất quán |
| 15 | ai-jobs-growing:18 | Chatbot Air Canada tự bịa chính sách hoàn tiền (CBC, 2/2024) | ĐX | [S16] tt | Là chính sách giảm giá tang lễ; phán quyết 14/2/2024 (BCCRT 149). Không thấy bài CBC; dẫn quyết định Civil Resolution Tribunal |
| 16 | ai-jobs-growing:40 | 50.000 nhân lực; ~5.500 kỹ sư thiết kế chip | KXM | – | Cần nguồn VN (SIA/Bộ KH&CN) |
| 17 | claude-models:19 | Fable 5.2 đắt gấp 80 lần Haiku 5.5 (output/triệu token) | ĐX | [S1][S3] CT | 40 USD / 0,50 USD = 80. Mốc "bảng giá 13/11" KXM; đổi thành "giá niêm yết ngày kiểm tra" |
| 18 | claude-models:20 | HLE: Fable 74,2% | ĐX | [S1][S2] CT | Là HLE có công cụ; Opus 5.5 67,7% |
| 19 | claude-models:20 | HLE: Haiku 57,4% | KXM | – | Không thấy trong kết quả; đối chiếu trang model Haiku 5.5 |
| 20 | claude-models:21 | Opus giá token gấp đôi Sonnet nhưng mỗi bài chỉ đắt hơn ~7% | ĐX | [S4][S7] CT | Chỉ đúng cho tập con SWE-bench Pro, Opus effort thấp vs Sonnet mặc định; ở mặc định Opus ~2x chi phí. Thêm giới hạn này |
| 21 | claude-models:22 | Thử nghiệm: Haiku 2,60 USD, Fable 49,03 USD | KXM | – | Số tác giả; giữ nhãn "một lần chạy" |
| 22 | claude-models:8,19 | "4 cỡ": Haiku, Sonnet, Opus, Fable; Haiku 5.5, Fable 5.2 | LT | [S7] CT | Trang docs liệt Opus 5.5 là "Active Legacy", đã có Opus/Sonnet 5.6; cập nhật tên model |
| 23 | claude-models:45 | >100K token: giá Haiku 5.5 tăng 5 lần | ĐX | [S3] CT | 0,10→0,50 input; 0,50→2,50 output |
| 24 | claude-models:46 | Gói Pro: Fable tính vào usage credits | ĐX | [S6] CT | Đúng sau 16/11/2026 |
| 25 | claude-usage:23 | CLAUDE.md nên dưới ~200 dòng | ĐX | [S17] CT | Docs: "dưới 200 dòng"; chi tiết thủ tục để vào skill |
| 26 | claude-usage:25 | Tiết kiệm 39–66% token | KXM | – | Giữ nhãn "vài lần chạy của tác giả" |
| 27 | claude-usage:31 | Effort max viết dài gấp ~3,6 lần high | KXM | [S18] | Docs chỉ nói max = suy luận sâu nhất, dễ overthinking; không có số 3,6. Giữ nhãn đo của tác giả |
| 28 | claude-usage:47 | Lệnh /btw, /usage, /effort | ĐX | [S18] CT | Đều có; /cost là bí danh của /usage |
| 29 | claude-usage:21 | "/grill-me" | KXM | – | Skill cộng đồng; yêu cầu học viên đọc mã trước khi cài |
| 30 | fable-5-2:20 | Mythos cùng model, chỉ cho tổ chức được duyệt | ĐX | [S5] CT | Khác nhau ở cấu hình an toàn; qua chương trình Cyber/Life Sciences |
| 31 | fable-5-2:21 | Fable hơn Opus 5.5 ~10–15% ở phần lớn bài kiểm tra | ĐX | [S1][S2] CT | Công bố: HLE 74,2 vs 67,7 (+~10%); FrontierSWE v2 69,9 vs 62,3 (+~12%). Chấp nhận "khoảng 10%" |
| 32 | fable-5-2:21 | Dự án freelance: Fable 41,3%, Opus 21,3% (9/11/2026) | KXM | – | Ngày 9/11 đúng [S2]; hai số 41,3/21,3 không thấy trong kết quả |
| 33 | fable-5-2:22 | 8 USD input, 40 USD output / triệu token | ĐX | [S1] CT | Có thêm chế độ fast 16/80 USD |
| 34 | fable-5-2:22 | Bài viết code mức High: Fable 45,3%, Opus 45,5% | ĐX | [S2] CT | Điểm khớp; kết quả tìm kiếm gắn vào bài HLE, kịch bản ghi "bài viết code": đối chiếu tên benchmark. 6,72/12,82 USD khớp "nửa chi phí" nhưng KXM số chính xác |
| 35 | fable-5-2:23 | Pro dùng theo ưu đãi đến 16/11/2026, sau đó usage credits | ĐX | [S6] CT | Hết 11:59 tối 16/11 giờ PT. "Gói Free không có Fable" KXM |
| 36 | fable-5-2:46 | Anthropic khuyên bắt đầu với Opus 5.5 | LT | [S7] | Opus 5.5 là bản legacy; khuyến nghị gốc KXM. Đổi sang "model rẻ hơn trước" |
| 37 | fable-5-2:45 | "Hôm nay là 16/12/2026" | LT | – | Hôm nay 23/12/2026; bỏ câu gắn ngày |
| 38 | claude-2-0:14 | Cowork gộp vào Chat từ 16/9/2026 | ĐX | [S19] CT | Thêm: Docs/Slides beta cùng đợt; Pro/Max trước |
| 39 | claude-2-0:41 | claude.ai/design đóng 14/12/2026 | ĐX | [S20] CT | Đã đóng; Design nay là loại artifact trong Claude, mọi gói. Chat cũ trên site cũ không chuyển được |
| 40 | claude-2-0:42 | 223 artifact; 45 triệu artifact; 3.500 lần browser; ngưỡng 200.000 token | KXM | – | Số của tác giả/Anthropic chưa thấy; bỏ hoặc gắn nguồn |
| 41 | claude-2-0:17 | /goal, Remote Control, Projects là beta | KXM | – | Chưa tra; kiểm tra ghi chú phát hành trước khi dạy |
| 42 | vibe-coding:45 | SUPABASE_SECRET_KEY (ch.6 vs ch.9) | SAI | [S8][S9] CT | Xem mục 0. Ch.9 sai nếu cấm hẳn secret key trên Vercel |
| 43 | vibe-coding:27 | Nhân viên chỉ thấy 3/9 deal dù bảo AI "bỏ qua giới hạn" | KXM | – | Thử nghiệm tác giả; đúng nguyên tắc RLS ở DB [S8] |
| 44 | vibe-coding:46 | Giá Claude Pro, Vercel Pro (chưa ghi số) | ĐX | [S40] CT | Claude Pro 20 USD/tháng (17 USD nếu trả năm); Vercel Pro 20 USD/tháng. Nên ghi số + ngày |
| 45 | vibe-coding:51 | Mã CRM kèm giấy phép MIT | KXM | – | Mở repo xác nhận LICENSE |
| 46 | skill-cho-claude:22 | fal: quảng cáo 30s ~1,95 USD (Wan 3.0), 4,65 USD (Kling v3 Pro) | LT | [S39] CT | fal niêm yết Kling v3 Pro 0,14 USD/giây (≈4,2 USD/30s); Wan 3.0 0,05–0,20 USD/giây tùy độ phân giải. Số thay đổi theo tùy chọn; ghi khoảng và "giá lúc kiểm tra" |
| 47 | skill-cho-claude:23 | Apify gói Free 5 USD/tháng | ĐX | [S38] CT | Credit không cộng dồn, hết hạn cuối chu kỳ |
| 48 | skill-cho-claude:29 | Nghị định 91/2020/NĐ-CP (tin nhắn, cuộc gọi rác) | ĐX | [S37] tt | Hiệu lực từ 1/10/2020, đang có hiệu lực; có dự thảo thay thế (Bộ Công an, 9/2026): theo dõi. Chưa có nguồn Công báo |
| 49 | skill-cho-claude:24 | last30days không đọc được Facebook, Zalo | KXM | – | Đọc README công cụ |
| 50 | claude-artifacts:15 | Docs, Design, Slides dùng ở mọi gói; 3 loại còn lại cần Pro | ĐX | [S21] tt | Docs/Design/Slides mọi gói kể cả Free (ghi chú 21/10); Sheets, Whiteboards beta từ Pro; Data GA gói trả phí. "Qua Claude Code" KXM |
| 51 | claude-artifacts:41 | Whiteboards, Sheets còn beta (cuối 21/11) | ĐX | [S21] tt | Ra mắt 10/11/2026; kiểm tra còn beta không |
| 52 | claude-artifacts:21,42 | "Tự động hóa 80% công việc văn phòng" | KXM | – | Đã gắn nhãn; giữ |
| 53 | so-01:17 | 25/9–13/10: Microsoft, OpenAI, Anthropic, Google ra tính năng chạy nền | KXM | – | Chưa tra từng hãng |
| 54 | so-01:19 | Anthropic 16/10: junior 27%→9%; agent gấp 6 lần giờ nhân viên (đến tháng 8) | ĐX | [S28] tt | Phiên bản sáu lần là thời gian chạy agent so với giờ người, không phải năng suất. "80% thời gian chờ người" KXM |
| 55 | so-01:19 | ILO: ở VN 5 lao động có 1 người chịu ảnh hưởng | ĐX | [S11] CT | Là "tiếp xúc tiềm năng" (20,8%), phần lớn là thay đổi tác vụ |
| 56 | so-02:15 | Duet: chỉ có ở Mỹ lúc ra mắt | LT | [S22][S41] | Đúng lúc ra mắt (21–22/10, Pro/Max Mỹ). 10/12/2026 Duet hết research preview, gói Pro/Max/Ultra/Team, ~150 nước (trừ EEA, Anh, Thụy Sĩ). Cập nhật |
| 57 | so-02:17 | Meet dịch giọng nói 63 ngôn ngữ; 8 giờ gói Ultra, 90 phút Pro/Workspace | ĐX | [S23] CT | Đúng chiều (Ultra 8h). Tiếng Việt trong 63 ngôn ngữ: KXM |
| 58 | so-02:19 | 21/10 PHP vá php2shell; Wiz: ~10 năm | ĐX | [S24] tt | Lỗi từ PHP 5.4 (2012); nhánh 5.4–7.3 không có bản vá chính thức. "Cập nhật WordPress chưa đủ" KXM |
| 59 | so-03:15-17 | 50 chuyên viên; 86% (vs ~50%); 77% dùng lại; 15% ghi nguồn | ĐX | [S25] tt | Công bố 27/10/2026; model Claude Opus 4.8; thí nghiệm cố ý đặt thiên lệch mạnh |
| 60 | so-03:19 | 29/10 OpenAI chỉnh GPT-6 free; GPT-4o rút bản cập nhật 2025 | KXM | – | Chưa tra |
| 61 | so-04:15 | 207.049 phiên (2/8–30/9); 34%, 32%, 4%, 12% | ĐX | [S26] CT | Cụ thể: phân tích dữ liệu 33,7% (Chat); viết 32,0% (Chat; Claude Code 17,6%); ý tưởng 4,2%. Công bố ~5/11 |
| 62 | so-04:19 | ChatGPT Images 2.6; 3 tỷ → >4 tỷ ảnh/tuần | KXM | – | Chưa tra OpenAI |
| 63 | so-05:15 | Sheets, Whiteboards (beta, từ Pro), Data cho doanh nghiệp | ĐX | [S21] tt | "Dùng được ở Việt Nam" KXM |
| 64 | so-05:19 | Wallet 13/11, Pro Mỹ, duyệt Face ID/vân tay | ĐX | [S29] tt | Chỉ ≥18 tuổi, địa chỉ thanh toán Mỹ; chỉ trong hội thoại với dots |
| 65 | so-06:15 | GPT-6.2 Astra/Sol 17/11; GDPval v2 +6,2 điểm; có từ Plus | ĐX | [S30] CT | Số do OpenAI tự công bố. "Free không nhắc" và "hủy GPT-6.1 Astra" KXM |
| 66 | so-07:15 | The Decoder 26/11: hết hạn mức nhanh hơn 40% (Astra), 25% (Sol) | ĐX | [S31] tt | TechCrunch 25/11 "gộp Chat và Work": KXM |
| 67 | so-07:19 | Anthropic 66 phỏng vấn, 58 công ty, 2 công ty mất vị trí, ~2/3 tuyển ít hơn | ĐX | [S27] tt | Công bố 23/11; mẫu không đại diện (tác giả đã ghi) |
| 68 | so-08:15 | Dots ra mắt cuối 9; 2/12 có ở Plus, Pro, Business, gồm Việt Nam | ĐX | [S32][S43] tt | "Gồm Việt Nam" KXM (nguồn: toàn cầu, theo vùng hỗ trợ, tăng dần). "Máy tính riêng trên cloud" KXM |
| 69 | so-08:17 | 30/11: Anthropic công bố 4 nghiên cứu mã hóa lưới; RSA không bị ảnh hưởng | ĐX | [S33] tt | Nguồn NPR không thấy; dẫn BleepingComputer hoặc bài gốc Anthropic. Lý thuyết, chuyên gia gọi quy mô "galactic" |
| 70 | so-08:~45 | 73% kết nối (Cloudflare); mốc 2029, cuối 2027 | KXM | – | Chưa tra |
| 71 | so-09:15 | GPT-6.3 Astra 11/12; dùng gấp 3 lần Astra 6.2; xử lý âm thanh, video | ĐX/KXM | [S34] | Ngày 11/12 ĐX; "gấp 3 lần" và "đầu tiên xử lý âm thanh/video" KXM |
| 72 | so-09:17 | Artificial Analysis: Astra hạng 2 sau Fable 5.2; bịa 64% (+5 điểm) | SAI | [S42] tt | Xếp hạng đúng. Nhưng 64% là tỷ lệ bịa **trong số câu trả lời sai/không chắc**, ở effort max (~22/100 câu sai tổng). Viết lại: "Astra có tỷ lệ bịa 64% trên câu sai, tăng 5 điểm". Dẫn The Decoder KXM |
| 73 | so-09:19 | Nano Banana 3 (8/12), SynthID + C2PA | ĐX | [S35] CT | Số ảnh mỗi lần ("4 và 10") KXM |

## 2. Tóm tắt

- **Tổng mệnh đề đã lập: 73** (một dòng có thể gom vài số nhỏ).
- **ĐX: 41 (56%)** (gồm dòng 71 "ĐX/KXM", tính ĐX phần ngày). **SAI: 2 (3%)**. **LT: 9 (12%)**. **KXM: 21 (29%)**. Mỗi con số trích từ "kiểm chứng" trong ghi chú bản quyền nhưng chưa tra (so-01 80%, so-04 ảnh, so-08 73%…) tính vào KXM.
- Hạn chế: một lần tìm kiếm/chủ đề, nhiều nguồn tt (báo, blog tổng hợp); chỉ ~1/3 ĐX dựa trực tiếp vào trang chính thức (CT). Không mở trang gốc từng bài của Anthropic/OpenAI. Chưa tra: tên ngày phát hành nhiều tính năng ChatGPT (so-04, so-06 chi tiết), Microsoft 67%/98%.

### Top 10 sửa gấp

1. **vibe-coding-non-tech:45 + chương 9**: sửa "không nhập secret key" thành quy tắc đúng (server-only, không tiền tố, publishable key mới vào `NEXT_PUBLIC_`). Đây là lỗi bảo mật/triển khai.
2. **so-09:17**: 64% bịa là tỷ lệ trên câu sai, effort max; viết lại để không hiểu thành "64% câu trả lời bịa".
3. **ai-jobs-growing:16,40 + 14**: SIA 1.500 tỷ USD đã lỗi thời (~1,8 nghìn tỷ, 12/2026); số 43% Bessen chưa xác minh được.
4. **ai-jobs:38**: Stanford 19% → ghi 13% (bản 2025) hoặc ~11% (bản 8/2026); làm rõ "mô tả, không nhân quả".
5. **so-02:15**: Duet hết giới hạn Mỹ từ 10/12/2026 (~150 nước, trừ EEA/Anh/Thụy Sĩ).
6. **fable-5-2:46 + :45 + claude-models**: bỏ khuyến nghị "bắt đầu với Opus 5.5" (đã legacy, có Opus/Sonnet 5.6); bỏ câu "hôm nay 16/12"; cập nhật tên model.
7. **fable-5-2:21 (41,3% vs 21,3%) và claude-models:20 (Haiku 57,4%)**: chưa xác minh được; dùng số công bố đã thấy (HLE 74,2 vs 67,7) hoặc gắn "chưa kiểm chứng".
8. **skill-cho-claude:22**: giá fal lệch niêm yết (Kling v3 Pro 0,14 USD/giây); ghi khoảng giá và ngày.
9. **claude-2-0:42 và claude-usage:31**: các số 223, 45 triệu, 3.500, 200.000, "3,6 lần" không có nguồn; bỏ hoặc gắn nhãn tác giả.
10. **so-01:19 / ai-jobs:38 (27%→9%)** và **so-01 "1/5 lao động"**: thêm phạm vi (chỉ tuyển mới tại Anthropic; "tiếp xúc tiềm năng", ILO nói chỉ ~1 triệu người nguy cơ thay thế hoàn toàn).

## 3. Bảng nguồn

- [S1] https://www.anthropic.com/claude/fable · [S2] https://www.anthropic.com/claude-fable-and-mythos-5-2 · [S3] https://www.anthropic.com/claude/haiku
- [S4] https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence · [S5] https://platform.claude.com/docs/en/models/mythos-5-2/overview · [S7] https://platform.claude.com/docs/en/models/opus-5-5/overview
- [S6] https://support.claude.com/en/articles/17506494-claude-fable-5-2-launch-offers
- [S8] https://supabase.com/docs/guides/getting-started/api-keys · [S9] https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- [S10] https://arxiv.org/html/2507.07935v5 · [S11] https://www.ilo.org/resource/news/generative-ai-could-transform-millions-jobs-viet-nam-new-ilo-brief-shows · [S12] https://www.ilo.org/sites/default/files/2026-04/ILO%20Brief_Generative%20AI_ENG.pdf
- [S13] https://www.gartner.com/en/newsroom/press-releases/2026-11-10-gartner-forecasts-artificial-intelligence-will-drive-a-net-increase-of-1-7-million-jobs-by-2030
- [S14] https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects
- [S15] https://gizmodo.com/klarna-hiring-back-human-help-after-going-all-in-on-ai-2000600767
- [S16] https://www.americanbar.org/groups/business_law/resources/business-law-today/2024-february/bc-tribunal-confirms-companies-remain-liable-information-provided-ai-chatbot/
- [S17] https://code.claude.com/docs/en/best-practices · [S18] https://code.claude.com/docs/en/model-config
- [S19] https://claude.com/blog/cowork-is-now-claude · [S20] https://claude.com/changelog/claude-design-built-into-claude
- [S21] https://unite.ai/anthropic-launches-claude-whiteboards-and-sheets-in-beta
- [S22] https://claude.com/changelog/claude-duet-out-of-research-preview · [S41] https://9to5mac.com/2026/10/21/anthropic-takes-on-chatgpt-dots-and-meta-muse-with-claude-duet/
- [S23] https://workspaceupdates.googleblog.com/2026/10/real-time-speech-translation-in-google-Meet-expands-to-63-languages-with-automatic-language-detection.html
- [S24] https://www.darkreading.com/application-security/php2shell-bugs-red-alert-security-industry
- [S25] https://www.aljazeera.com/economy/2026/10/28/experts-defer-to-ai-in-decision-making-anthropic-study-finds
- [S26] https://www.anthropic.com/news/enabling-independent-research
- [S27] https://aiweekly.co/alerts/anthropic-study-of-58-firms-finds-few-layoffs-slower-hiring · [S28] https://aiweekly.co/node/19039
- [S29] https://9to5mac.com/2026/11/13/openai-launches-chatgpt-wallet-enabling-dot-agents-to-make-purchases/
- [S30] https://openai.com/index/introducing-gpt-6-2-astra-sol · [S31] https://the-decoder.com/gpt-6-2-astra-users-now-hit-limits-40-faster-after-openai-patched-a-pricing-error/
- [S32] https://journalarta.com/en/2026/12/02/first-launching-chatgpt-pro-users-dots-plus-expansion/ · [S43] https://fortune.com/2026/09/29/openai-takes-on-metas-muse-with-new-dot-agents-and-unveils-a-potential-google-workspace-competitor/
- [S33] https://bleepingcomputer.com/news/security/anthropic-cryptography-disclosure-draws-backlash-after-rsa-panic
- [S34] https://www.deeplearning.ai/the-batch/astra-costs-less-codes-better/ · [S42] https://pasqualepillitteri.it/en/news/42598/gpt-6-3-astra-hits-64-hallucination-rate-above
- [S35] https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/
- [S36] https://www.semiconductors.org/global-semiconductor-sales-increase-5-9-month-to-month-in-october/
- [S37] https://thuvienphapluat.vn/van-ban/Cong-nghe-thong-tin/Decree-91-2020-ND-CP-fighting-spam-messages-spam-emails-and-spam-calls-451726.aspx
- [S38] https://apify.com/pricing · [S39] https://fal.ai/pricing · [S40] https://claude.com/pricing và https://vercel.com/pricing
