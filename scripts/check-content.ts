/** Liệt kê các mục còn [CẦN XÁC NHẬN]. Chạy: pnpm check-content */
import { LEARNING_MODE, PREPAY_DISCOUNT, HSG_EXAM, CLAIMS } from '../src/data/offerings.ts';
import { STUDENT_PROJECTS_DATA } from '../src/data/projectsData.ts';

const pending: string[] = [];
if (LEARNING_MODE.minClassSize === null) pending.push('Sĩ số tối thiểu để mở lớp (LEARNING_MODE.minClassSize)');
if (PREPAY_DISCOUNT === null) pending.push('Ưu đãi đóng trước nhiều học phần THCS (PREPAY_DISCOUNT)');
if (!HSG_EXAM.province || !HSG_EXAM.month) pending.push('Tỉnh & tháng thi HSG (HSG_EXAM)');
for (const c of CLAIMS) if (!c.evidence) pending.push(`Bằng chứng claim "${c.claim}" → đang hiện: "${c.fallback}"`);
if (STUDENT_PROJECTS_DATA.length === 0) pending.push('Sản phẩm học viên thật (có link + phụ huynh đồng ý) → khối đang ẩn');

console.log(pending.length ? `Còn ${pending.length} mục [CẦN XÁC NHẬN]:\n- ${pending.join('\n- ')}` : 'Không còn mục nào cần xác nhận.');
