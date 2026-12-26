import type { AiSource } from './types';

/**
 * Nguồn tham khảo. Chỉ dẫn link, không chép nội dung. URL lấy từ kết quả tra cứu ngày 2026-12-23;
 * chưa đối chiếu toàn văn từng trang (xem `note`), cần kiểm tra lại trước khi trích số liệu cụ thể.
 * Nhóm `nhatanh-*` đã đọc bài gốc ngày 2026-12-26: viết lại bằng lời riêng, không chép prompt.
 * Riêng nhóm `5phutai-*` đã đọc bài gốc ngày 2026-12-24. Điều khoản của họ cấm đăng lại: chỉ dẫn link, không chép prompt.
 */
const D = '2026-12-23';

export const AI_SOURCES: readonly AiSource[] = [
  { id: 'openai-study-mode', title: 'ChatGPT study mode', publisher: 'OpenAI', url: 'https://openai.com/index/chatgpt-study-mode/', kind: 'chinh-thuc', accessed: D, note: 'Chế độ học dẫn dắt bằng câu hỏi gợi mở' },
  { id: 'openai-help-study-vi', title: 'Dùng Chế độ Học tập trong ChatGPT (tiếng Việt)', publisher: 'OpenAI Help', url: 'https://help.openai.com/vi-vn/articles/11780217-using-study-mode-in-chatgpt', kind: 'chinh-thuc', accessed: D },
  { id: 'openai-student-writing', title: 'Cẩm nang sinh viên: viết hiệu quả với ChatGPT', publisher: 'OpenAI', url: 'https://chatgpt.com/vi-VN/use-cases/student-writing-guide/', kind: 'chinh-thuc', accessed: D },
  { id: 'google-notebooklm-edu', title: 'NotebookLM / Gemini Notebook cho giáo dục', publisher: 'Google for Education', url: 'https://edu.google.com/ai-notebooklm/', kind: 'chinh-thuc', accessed: D, note: 'Tên sản phẩm có thể đã đổi' },
  { id: 'anthropic-claude-education', title: 'Claude for Education (Learning mode)', publisher: 'Anthropic', url: 'https://www.anthropic.com/news/introducing-claude-for-education', kind: 'chinh-thuc', accessed: D },
  { id: 'anthropic-ai-fluency', title: 'AI Fluency: Framework & Foundations', publisher: 'Anthropic', url: 'https://anthropic.skilljar.com/ai-fluency-framework-foundations', kind: 'chinh-thuc', accessed: D, note: 'Khóa miễn phí, giấy phép phi thương mại: chỉ dẫn link' },
  { id: 'unesco-student-competency', title: 'AI competency framework for students (2024)', publisher: 'UNESCO', url: 'https://raise.mit.edu/ai-competency-framework-for-students', kind: 'giao-duc', accessed: D, note: 'Bản đăng lại; khung 4 mạch, 3 mức' },
  { id: 'moet-3439', title: 'Quyết định 3439/QĐ-BGDĐT: khung nội dung thí điểm giáo dục AI cho học sinh phổ thông', publisher: 'Bộ GD&ĐT (đăng lại bởi LuatVietnam)', url: 'https://luatvietnam.vn/giao-duc/quyet-dinh-3439-qd-bgddt-2025-ban-hanh-khung-noi-dung-thi-diem-giao-duc-tri-tue-nhan-tao-421474-d1.html', kind: 'giao-duc', accessed: D, note: 'Cần đọc toàn văn trước khi trích số liệu' },
  { id: 'oecd-ai-literacy', title: 'Empowering Learners for the Age of AI: AI Literacy Framework', publisher: 'OECD và Ủy ban châu Âu', url: 'https://www.oecd.org/en/publications/empowering-learners-for-the-age-of-ai_65cd27d4-en', kind: 'giao-duc', accessed: D },
  { id: 'commonsense-ai-lessons', title: 'AI literacy lessons for grades K–12', publisher: 'Common Sense Education', url: 'https://www.commonsense.org/education/collections/ai-literacy-lessons-for-grades-k-12', kind: 'giao-duc', accessed: D },
  { id: 'commonsense-using-ai-wisely', title: 'Using AI wisely for school success', publisher: 'Common Sense Media', url: 'https://www.commonsensemedia.org/using-ai-wisely-for-school-success', kind: 'giao-duc', accessed: D },
  { id: 'quantrimang-prompt-hoc', title: 'Những prompt tốt nhất để học với ChatGPT', publisher: 'Quantrimang', url: 'https://quantrimang.com/nhung-prompt-tot-nhat-de-hoc-voi-chatgpt-210592', kind: 'bao-chi', accessed: D },
  { id: '5phutai-tu-cham', title: 'Tự chấm ChatGPT, Claude, Gemini miễn phí bằng 10 việc thật', publisher: 'Thanh Trần - 5 Phút AI', url: 'https://ai5phut.com/blog/so-sanh-chatgpt-claude-gemini-mien-phi', kind: 'bao-chi', accessed: '2026-12-24', note: 'Kết quả một người chấm, chỉ đúng với 10 việc đó' },
  { id: '5phutai-chat-tai-lieu', title: 'Chat với tài liệu nội bộ: hỏi đáp trên PDF', publisher: 'Thanh Trần - 5 Phút AI', url: 'https://ai5phut.com/blog/chat-voi-tai-lieu-noi-bo', kind: 'bao-chi', accessed: '2026-12-24', note: 'Có giới thiệu sản phẩm của tác giả' },
  { id: '5phutai-bai-mau', title: 'AI viết nghe như máy? Đưa nó bài mẫu', publisher: 'Thanh Trần - 5 Phút AI', url: 'https://ai5phut.com/blog/ai-viet-nhu-may-dua-bai-mau', kind: 'bao-chi', accessed: '2026-12-24' },
  { id: '5phutai-file-huong-dan', title: 'Sáng nào cũng phải giải thích lại cho AI? Viết file hướng dẫn', publisher: 'Thanh Trần - 5 Phút AI', url: 'https://ai5phut.com/blog/ai-khong-nho-giai-thich-lai', kind: 'bao-chi', accessed: '2026-12-24' },
  { id: '5phutai-agent-chatbot', title: 'AI Agent khác gì chatbot?', publisher: 'Thanh Trần - 5 Phút AI', url: 'https://ai5phut.com/blog/ai-agent-khac-gi-chatbot', kind: 'bao-chi', accessed: '2026-12-24' },
  { id: '5phutai-5-cap-do', title: '5 cấp độ dùng AI trong doanh nghiệp nhỏ', publisher: 'Thanh Trần - 5 Phút AI', url: 'https://ai5phut.com/blog/5-cap-do-dung-ai-trong-doanh-nghiep', kind: 'bao-chi', accessed: '2026-12-24' },
  { id: '5phutai-local', title: 'AI local không cần mạng: dựng trạm AI riêng', publisher: 'Thanh Trần - 5 Phút AI', url: 'https://ai5phut.com/blog/ai-local-tram-ai-rieng', kind: 'bao-chi', accessed: '2026-12-24', note: 'Bài hợp tác với AMD' },
  { id: 'nhatanh-ban-tin-10', title: 'Newsletter số 10: 4 bang ở Mỹ kiện các công ty AI', publisher: 'Nhật Anh AI', url: 'https://nhatanh.ai/newsletter/so-10', kind: 'bao-chi', accessed: '2026-12-26' },
  { id: 'nhatanh-skills', title: 'Tại sao Anthropic đang ngừng xây dựng AI agents?', publisher: 'Nhật Anh AI', url: 'https://nhatanh.ai/skills-not-agents/', kind: 'bao-chi', accessed: '2026-12-26' },
  { id: 'nhatanh-opus-5-6', title: 'Claude Opus 5.6: Anthropic đã trở lại ngôi đầu?', publisher: 'Nhật Anh AI', url: 'https://nhatanh.ai/opus-5-6/', kind: 'bao-chi', accessed: '2026-12-26', note: 'Điểm số trong bài lấy từ bảng của hãng' },
  { id: 'nhatanh-duet', title: 'Tất cả những gì bạn cần biết về Claude Duet', publisher: 'Nhật Anh AI', url: 'https://nhatanh.ai/claude-duet/', kind: 'bao-chi', accessed: '2026-12-26', note: 'Cần gói trả phí; sản phẩm mới, thông tin dễ đổi' },
  { id: 'anthropic-multi-agent', title: 'How we built our multi-agent research system', publisher: 'Anthropic', url: 'https://www.anthropic.com/engineering/multi-agent-research-system', kind: 'chinh-thuc', accessed: '2026-12-26', note: 'Số liệu do hãng tự đo' },
];
