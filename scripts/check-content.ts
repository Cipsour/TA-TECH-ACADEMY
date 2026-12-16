/** Liệt kê các mục còn [CẦN XÁC NHẬN]. Chạy: pnpm check-content */
import { LEARNING_MODE, PREPAY_DISCOUNT, HSG_EXAM, CLAIMS } from '../src/data/offerings.ts';
import { COURSE_PENDING } from '../src/content/game-course.ts';
import { WORSE_AND_WORSE } from '../src/content/case-studies/worse-and-worse.ts';
import { STUDENT_PROJECTS_DATA } from '../src/data/projectsData.ts';

const pending: string[] = [];
if (LEARNING_MODE.minClassSize === null) pending.push('Sĩ số tối thiểu để mở lớp (LEARNING_MODE.minClassSize)');
if (PREPAY_DISCOUNT === null) pending.push('Ưu đãi đóng trước nhiều học phần THCS (PREPAY_DISCOUNT)');
if (!HSG_EXAM.province || !HSG_EXAM.month) pending.push('Tỉnh & tháng thi HSG (HSG_EXAM)');
for (const c of CLAIMS) if (!c.evidence) pending.push(`Bằng chứng claim "${c.claim}" → đang hiện: "${c.fallback}"`);
if (STUDENT_PROJECTS_DATA.length === 0) pending.push('Sản phẩm học viên thật (có link + phụ huynh đồng ý) → khối đang ẩn');

if (!COURSE_PENDING.fee) pending.push('Khóa game 2D: học phí và hình thức đóng (COURSE_PENDING.fee)');
if (!COURSE_PENDING.schedule) pending.push('Khóa game 2D: lịch / khai giảng / số buổi mỗi tuần (COURSE_PENDING.schedule)');
if (!COURSE_PENDING.minSpec) pending.push('Khóa game 2D: cấu hình máy tối thiểu (COURSE_PENDING.minSpec)');
if (!COURSE_PENDING.parentReport) pending.push('Khóa game 2D: báo cáo tiến độ cho phụ huynh, tần suất (COURSE_PENDING.parentReport)');
if (!COURSE_PENDING.gradesConfirmed) pending.push('Khóa game 2D: xác nhận độ tuổi lớp 6–9 (COURSE_PENDING.gradesConfirmed)');
if (!WORSE_AND_WORSE.published) pending.push('Case study Worse and Worse: phụ huynh đồng ý đăng → đổi published: true → đang ẩn');
if (WORSE_AND_WORSE.published && !WORSE_AND_WORSE.penName) pending.push('Case study: bút danh đã được phụ huynh đồng ý (penName)');

console.log(pending.length ? `Còn ${pending.length} mục [CẦN XÁC NHẬN]:\n- ${pending.join('\n- ')}` : 'Không còn mục nào cần xác nhận.');
