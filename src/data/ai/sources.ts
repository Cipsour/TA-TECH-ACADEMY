import type { AiSource } from './types';

/**
 * Nguồn tham khảo. Chỉ dẫn link, không chép nội dung. URL lấy từ kết quả tra cứu ngày 2026-12-23;
 * chưa đối chiếu toàn văn từng trang (xem `note`), cần kiểm tra lại trước khi trích số liệu cụ thể.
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
];
