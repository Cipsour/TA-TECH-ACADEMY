import type { AiLibraryItem, LibraryTopic } from './types';

/**
 * Thư viện xem thêm: bài viết và video của kênh "Thanh Trần - 5 Phút AI".
 * Chỉ dẫn link và giới thiệu 1 câu bằng lời riêng; điều khoản của họ cấm đăng lại nội dung.
 * Danh mục đầy đủ (kể cả bài không đưa lên web): content/ai-lo-trinh-nhap/A7-thu-vien-5-phut-ai.md
 */
export const LIBRARY_AUTHOR = { name: 'Thanh Trần - 5 Phút AI', channelUrl: 'https://www.youtube.com/@ai5phut.official', blogUrl: 'https://ai5phut.com/blog', accessed: '2026-12-24' } as const;

export const LIBRARY_TOPICS: readonly { readonly id: LibraryTopic; readonly label: string }[] = [
  { id: 'dung-dung', label: 'Hỏi và viết cùng AI' },
  { id: 'cham-ai', label: 'Chọn và kiểm tra AI' },
  { id: 'claude', label: 'Làm việc với Claude' },
  { id: 'tren-may', label: 'AI chạy trên máy, không cần mạng' },
  { id: 'agent', label: 'AI agent và tự động hóa' },
  { id: 'di-lam', label: 'Cho người đi làm và cửa hàng nhỏ' },
];

export const AI_LIBRARY: readonly AiLibraryItem[] = [
  { id: "cach-viet-prompt-hieu-qua", topic: 'dung-dung', title: "Cách viết prompt hiệu quả", summary: "Bốn lý do AI trả lời chung chung và cách sửa từng lý do.", articleUrl: 'https://ai5phut.com/blog/cach-viet-prompt-hieu-qua' },
  { id: "10-tu-khoa-prompt-chatgpt", topic: 'dung-dung', title: "10 cụm từ đổi cách AI trả lời", summary: "Các cụm ngắn như \"phản biện\", \"kiểu Socrates\" để AI bớt chiều lòng bạn.", articleUrl: 'https://ai5phut.com/blog/10-tu-khoa-prompt-chatgpt' },
  { id: "prompt-cho-dan-van-phong", topic: 'dung-dung', title: "12 mẫu prompt cho việc văn phòng", summary: "Mẫu câu theo tình huống, hợp với người đi làm mới dùng AI.", articleUrl: 'https://ai5phut.com/blog/prompt-cho-dan-van-phong' },
  { id: "chat-voi-tai-lieu-noi-bo", topic: 'dung-dung', title: "Hỏi đáp trên file PDF", summary: "AI đọc file làm tốt việc gì và bốn chỗ dễ sai.", articleUrl: 'https://ai5phut.com/blog/chat-voi-tai-lieu-noi-bo', note: "Có giới thiệu sản phẩm của tác giả" },
  { id: "ai-viet-nhu-may-dua-bai-mau", topic: 'dung-dung', title: "Vì sao AI viết nghe như máy", summary: "So bài tốt với bài dở để tìm ra điểm khác thật sự.", articleUrl: 'https://ai5phut.com/blog/ai-viet-nhu-may-dua-bai-mau', videoUrl: 'https://www.youtube.com/watch?v=NOe2FmTkd6c' },
  { id: "ai-khong-nho-giai-thich-lai", topic: 'dung-dung', title: "Khỏi giải thích lại với AI mỗi sáng", summary: "Ghi điều đã chốt vào một file, cho cả cá nhân lẫn nhóm.", articleUrl: 'https://ai5phut.com/blog/ai-khong-nho-giai-thich-lai', videoUrl: 'https://www.youtube.com/watch?v=4H3uTUMa8yU' },
  { id: "so-sanh-chatgpt-claude-gemini-mien-phi", topic: 'cham-ai', title: "Tự chấm ba AI miễn phí bằng 10 việc", summary: "Cách ra đề, đặt tiêu chí đạt và chấm điểm, kèm ví dụ thật.", articleUrl: 'https://ai5phut.com/blog/so-sanh-chatgpt-claude-gemini-mien-phi', videoUrl: 'https://www.youtube.com/watch?v=9n9nLSNN0WM', note: "Kết quả của một người chấm, tháng 10/2026" },
  { id: "chatgpt-claude-gemini", topic: 'cham-ai', title: "So sánh ChatGPT, Claude, Gemini cho tiếng Việt", summary: "Năm bài thử để tự chọn công cụ thay vì tin bảng xếp hạng.", articleUrl: 'https://ai5phut.com/blog/chatgpt-claude-gemini' },
  { id: "video-9evkpzwnd2k", topic: 'cham-ai', title: "AI đắt có làm tốt hơn không?", summary: "Cùng 10 việc, so bốn mức giá của Claude.", videoUrl: 'https://www.youtube.com/watch?v=9evKpZWnD2k', note: "Giá có thể đã đổi" },
  { id: "so-lieu-geo-bi-chep-sai", topic: 'cham-ai', title: "5 con số bị chép sai", summary: "Truy từng con số về bài gốc. Ví dụ hay cho bài học kiểm chứng nguồn.", articleUrl: 'https://ai5phut.com/blog/so-lieu-geo-bi-chep-sai' },
  { id: "video-uftdj9oizdy", topic: 'cham-ai', title: "AI giỏi toán, sao việc vẫn chậm?", summary: "Vì sao AI tiến nhanh ở việc có đáp án kiểm tra được.", videoUrl: 'https://www.youtube.com/watch?v=uFtDj9oiZdY' },
  { id: "claude-toan-tap-cho-nguoi-khong-biet-code", topic: 'claude', title: "Claude toàn tập cho người không biết code", summary: "Bảy bậc từ cơ bản tới bảng số liệu tự cập nhật. Nên học từng chương.", articleUrl: 'https://ai5phut.com/blog/claude-toan-tap-cho-nguoi-khong-biet-code', videoUrl: 'https://www.youtube.com/watch?v=etJJY7qvX-U', note: "Video dài khoảng 92 phút" },
  { id: "claude-projects-nho-ban-la-ai", topic: 'claude', title: "Claude Projects: gom tài liệu và chỉ dẫn một chỗ", summary: "Tạo không gian riêng cho một môn học hoặc một dự án.", articleUrl: 'https://ai5phut.com/blog/claude-projects-nho-ban-la-ai', videoUrl: 'https://www.youtube.com/watch?v=TfsBVTnmV-4' },
  { id: "claude-cowork-huong-dan-a-z", topic: 'claude', title: "Claude Cowork từ A đến Z", summary: "Cài đặt, cấp quyền an toàn và năm quy trình mẫu.", articleUrl: 'https://ai5phut.com/blog/claude-cowork-huong-dan-a-z', videoUrl: 'https://www.youtube.com/watch?v=HiPTOzDHe1g', note: "Cần gói trả phí, xem lại giá trên trang của hãng" },
  { id: "hoc-claude-code-tu-so-0", topic: 'claude', title: "Học Claude Code từ số 0", summary: "Từ cài đặt tới đưa một trang web lên mạng.", articleUrl: 'https://ai5phut.com/blog/hoc-claude-code-tu-so-0', videoUrl: 'https://www.youtube.com/watch?v=g-ZtK5u-iiw', note: "Video dài khoảng 2 giờ; bài từ tháng 4/2026, giao diện có thể đã đổi" },
  { id: "claude-design-tranh-mui-ai", topic: 'claude', title: "Thiết kế với AI mà không bị rập khuôn", summary: "Ghi rõ màu, phông, giọng văn trước khi nhờ AI vẽ. Có mẹo thử phông tiếng Việt.", articleUrl: 'https://ai5phut.com/blog/claude-design-tranh-mui-ai', videoUrl: 'https://www.youtube.com/watch?v=EBzoOSRXJlA' },
  { id: "video-pq9iqawa9ic", topic: 'claude', title: "3 thói quen làm hết hạn mức sớm", summary: "Vì sao trò chuyện quá dài tốn lượt dùng và cách chia nhỏ.", videoUrl: 'https://www.youtube.com/watch?v=PQ9iqAWa9ic' },
  { id: "opus-55-muc-suy-nghi", topic: 'claude', title: "Chọn mức suy nghĩ cho AI", summary: "Cùng một việc, mức cao nhất tốn hơn nhiều mà chưa chắc đáng.", articleUrl: 'https://ai5phut.com/blog/opus-55-muc-suy-nghi', videoUrl: 'https://www.youtube.com/watch?v=OeCg_3vFK2c', note: "Số đo của một lần chạy, tháng 10/2026" },
  { id: "video-q0flq24ntaq", topic: 'tren-may', title: "AI bạn dùng không nằm trong máy bạn", summary: "Mở đầu loạt video về AI chạy trên máy.", videoUrl: 'https://www.youtube.com/watch?v=Q0FLq24nTAQ', note: "Loạt video có ASUS đồng hành" },
  { id: "video-oavjtb-k3gk", topic: 'tren-may', title: "Tập 1: chạy AI trên laptop, không cần mạng", summary: "Cài đặt, xem máy có chạy nổi không, thử ba việc: giải bài xác suất, dịch, tạo đề ôn.", videoUrl: 'https://www.youtube.com/watch?v=oaVjtb_K3Gk', note: "Loạt video có ASUS đồng hành. Tải khoảng 6 GB, không phải máy nào cũng chạy được" },
  { id: "video-wu2llwayrcu", topic: 'tren-may', title: "Tập 2: chia bộ nhớ cho AI", summary: "Bộ nhớ máy và bộ nhớ đồ họa khi chạy mô hình.", videoUrl: 'https://www.youtube.com/watch?v=WU2LlwayrCU', note: "Loạt video có ASUS đồng hành. Thao tác chỉnh bộ nhớ có thể chỉ đúng với máy ASUS" },
  { id: "video-i5kh6cpajka", topic: 'tren-may', title: "Tập 3: đọc hiểu tên mô hình AI", summary: "Các chữ và số trong tên mô hình nói lên điều gì.", videoUrl: 'https://www.youtube.com/watch?v=i5Kh6cpaJkA', note: "Loạt video có ASUS đồng hành" },
  { id: "video-zedis52vwho", topic: 'tren-may', title: "Tập 4: cho AI đọc giáo trình để ôn thi", summary: "Ôn thi với tài liệu của mình mà không gửi lên mạng.", videoUrl: 'https://www.youtube.com/watch?v=ZEDIS52VwHo', note: "Loạt video có ASUS đồng hành. Cài sai thì AI chỉ đọc lướt mà vẫn trả lời như đã đọc hết" },
  { id: "video-by4j-xyq9-q", topic: 'tren-may', title: "Tập 5: khi AI tự làm việc trên máy", summary: "AI tự đọc và tóm tắt tệp trong một thư mục, hỏi phép bạn trước mỗi việc.", videoUrl: 'https://www.youtube.com/watch?v=by4J_XyQ9_Q', note: "Loạt video có ASUS đồng hành" },
  { id: "video-jfoblvqhgzi", topic: 'tren-may', title: "Tập 6: ráp thành trợ lý ôn thi", summary: "Bốn câu lệnh để ra bản tóm tắt, thẻ ghi nhớ và đề cương ôn thi.", videoUrl: 'https://www.youtube.com/watch?v=jFoBLvQhgZI', note: "Loạt video có ASUS đồng hành. AI có lần bỏ sót mà không báo, cần tự kiểm lại" },
  { id: "ai-local-tram-ai-rieng", topic: 'tren-may', title: "Dựng trạm AI riêng cho cả nhà", summary: "Đọc tài liệu, chép lời ghi âm và dùng chung qua điện thoại.", articleUrl: 'https://ai5phut.com/blog/ai-local-tram-ai-rieng', videoUrl: 'https://www.youtube.com/watch?v=nT18oTSaRR8', note: "Hợp tác với AMD, máy trong video rất mạnh" },
  { id: "ai-lap-trinh-offline-opencode", topic: 'tren-may', title: "Nhờ AI trên máy viết công cụ phụ đề", summary: "AI báo \"xong\" mà vẫn còn lỗi: ví dụ thật về khâu kiểm tra.", articleUrl: 'https://ai5phut.com/blog/ai-lap-trinh-offline-opencode', videoUrl: 'https://www.youtube.com/watch?v=bjb8RLNwRIQ' },
  { id: "ai-agent-khac-gi-chatbot", topic: 'agent', title: "AI agent khác gì chatbot", summary: "Phân biệt bằng quyền hành động, không bằng độ thông minh.", articleUrl: 'https://ai5phut.com/blog/ai-agent-khac-gi-chatbot' },
  { id: "5-cap-do-dung-ai-trong-doanh-nghiep", topic: 'agent', title: "5 cấp độ dùng AI", summary: "Từ hỏi rồi chép tay tới hệ thống tự chạy.", articleUrl: 'https://ai5phut.com/blog/5-cap-do-dung-ai-trong-doanh-nghiep', videoUrl: 'https://www.youtube.com/watch?v=wgwGLrViobM' },
  { id: "video-t4nzf5x5yqk", topic: 'agent', title: "Dựng AI agent đầu tiên bằng Claude Code", summary: "Làm từ thư mục trống, có bước chờ người duyệt.", videoUrl: 'https://www.youtube.com/watch?v=T4nzF5x5Yqk' },
  { id: "cach-xay-dung-ai-agent", topic: 'agent', title: "7 bước xây một AI agent", summary: "Phần lớn công sức nằm ở khâu chuẩn bị dữ liệu.", articleUrl: 'https://ai5phut.com/blog/cach-xay-dung-ai-agent' },
  { id: "n8n-cho-nguoi-moi", topic: 'agent', title: "n8n cho người mới", summary: "Quy trình tự động đầu tiên, không cần lập trình.", articleUrl: 'https://ai5phut.com/blog/n8n-cho-nguoi-moi' },
  { id: "hermes-agent-telegram-24-7", topic: 'agent', title: "AI agent chạy 24/7, nhắn qua Telegram", summary: "Dành cho bạn đã quen máy chủ và dòng lệnh.", articleUrl: 'https://ai5phut.com/blog/hermes-agent-telegram-24-7', videoUrl: 'https://www.youtube.com/watch?v=O8_HOpikO6M', note: "Nâng cao: đọc kỹ phần cấp quyền" },
  { id: "claude-code-vps-dieu-khien-dien-thoai", topic: 'agent', title: "Chạy Claude Code trên máy chủ riêng", summary: "Thuê VPS, tạo tài khoản riêng, giao việc từ điện thoại.", articleUrl: 'https://ai5phut.com/blog/claude-code-vps-dieu-khien-dien-thoai', videoUrl: 'https://www.youtube.com/watch?v=MaTweJaLCkk', note: "Có Hostinger tài trợ" },
  { id: "video-rdzv9lco-mi", topic: 'di-lam', title: "Bạn đã là quản lý AI rồi", summary: "Năm câu hỏi nên trả lời trước khi giao việc cho AI.", videoUrl: 'https://www.youtube.com/watch?v=RDzv9LCO_MI' },
  { id: "video-as0k4fgec-m", topic: 'di-lam', title: "AI có lấy mất việc của bạn?", summary: "Bài tập ngắn để tìm phần việc AI chưa làm thay được.", videoUrl: 'https://www.youtube.com/watch?v=aS0K4FGEC_M' },
  { id: "ai-agent-cho-doanh-nghiep-nho", topic: 'di-lam', title: "Cửa hàng nhỏ nên giao gì cho AI", summary: "5 việc giao được và 3 việc nên giữ cho người.", articleUrl: 'https://ai5phut.com/blog/ai-agent-cho-doanh-nghiep-nho' },
  { id: "cong-cu-ai-mien-phi", topic: 'di-lam', title: "6 nhóm công cụ AI miễn phí", summary: "Cách kiểm tra giới hạn gói miễn phí trước khi phụ thuộc.", articleUrl: 'https://ai5phut.com/blog/cong-cu-ai-mien-phi' },
  { id: "ai-cho-marketing", topic: 'di-lam', title: "AI cho marketing ở công ty nhỏ", summary: "8 việc giao được, 4 việc nên tự làm.", articleUrl: 'https://ai5phut.com/blog/ai-cho-marketing' },
  { id: "dashboard-marketing-tu-excel-bang-claude", topic: 'di-lam', title: "Từ file Excel thành bảng số liệu", summary: "Gom dữ liệu trước, làm giao diện sau.", articleUrl: 'https://ai5phut.com/blog/dashboard-marketing-tu-excel-bang-claude' },
  { id: "tu-dong-hoa-cong-ty-nho", topic: 'di-lam', title: "6 quy trình tự động cho công ty nhỏ", summary: "Kèm chi phí và cách đo sau một tháng.", articleUrl: 'https://ai5phut.com/blog/tu-dong-hoa-cong-ty-nho' },
  { id: "chatbot-zalo-oa-bang-ai", topic: 'di-lam', title: "Chatbot Zalo OA bằng AI", summary: "Quy định, chi phí và ba cách dựng.", articleUrl: 'https://ai5phut.com/blog/chatbot-zalo-oa-bang-ai', note: "Kiểm tra lại quy định của Zalo" },
  { id: "lo-trinh-90-ngay-dua-ai-vao-cong-ty", topic: 'di-lam', title: "90 ngày đưa AI vào công ty nhỏ", summary: "Chọn một việc, chạy thử, đo rồi mới nhân rộng.", articleUrl: 'https://ai5phut.com/blog/lo-trinh-90-ngay-dua-ai-vao-cong-ty' },
];
