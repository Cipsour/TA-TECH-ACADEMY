import type { DocMeta } from '../types';

const UPDATED = '2026-12-23';
const BOTH = ['python-dai-hoc', 'python-co-ban'];
const UNI = ['python-dai-hoc'];

type LessonInput = Pick<DocMeta, 'slug' | 'title' | 'description' | 'level' | 'readMinutes' | 'trackSlugs'> & Partial<Pick<DocMeta, 'kind'>>;

const doc = (d: LessonInput): DocMeta => ({ group: 'python', kind: 'bai-hoc', updated: UPDATED, ...d });

export const PYTHON_DOCS: DocMeta[] = [
  doc({
    slug: 'python-cai-dat-chay-chuong-trinh-dau-tien',
    title: 'Cài Python trên Windows và chạy chương trình đầu tiên',
    description:
      'Cài Python và VS Code trên Windows từng bước, chạy file .py đầu tiên, hiểu lệnh print và sửa 5 lỗi hay gặp nhất trong tuần đầu học lập trình.',
    kind: 'huong-dan',
    level: 'Bắt đầu',
    readMinutes: 10,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-bien-kieu-du-lieu',
    title: 'Biến và kiểu dữ liệu trong Python',
    description:
      'Hiểu biến là nhãn dán, phân biệt int, float, str, bool, biết đổi kiểu và chạy tay phép gán. Có lỗi NameError, TypeError thật và 6 bài tập kèm đáp án.',
    level: 'Bắt đầu',
    readMinutes: 10,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-toan-tu-nhap-xuat',
    title: 'Toán tử, nhập xuất và f-string trong Python',
    description:
      'Phân biệt /, // và %, nhập số bằng input, in kết quả đẹp bằng f-string. Ví dụ tính tiền điện, đổi giờ phút và 6 bài tập có đáp án cho người mới.',
    level: 'Bắt đầu',
    readMinutes: 11,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-cau-lenh-dieu-kien',
    title: 'Câu lệnh điều kiện if, elif, else',
    description:
      'Viết if, elif, else đúng thụt lề và đúng thứ tự điều kiện, ghép and, or, not, kiểm tra giá trị biên. Có ví dụ xếp loại điểm và 6 bài tập kèm đáp án.',
    level: 'Bắt đầu',
    readMinutes: 11,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-vong-lap-for',
    title: 'Vòng lặp for và range trong Python',
    description:
      'Nắm range và ba khuôn mẫu cộng dồn, đếm, tìm lớn nhất. Tập chạy tay vòng lặp trên giấy, vòng lặp lồng nhau, break và continue, 6 bài tập có đáp án.',
    level: 'Cơ bản',
    readMinutes: 12,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-vong-lap-while',
    title: 'Vòng lặp while: lặp khi chưa biết trước số lần',
    description:
      'Dùng while để hỏi lại tới khi nhập đúng, làm trò đoán số, tách chữ số. Cách tránh vòng lặp vô hạn, chuyển for sang while và 6 bài tập có đáp án.',
    level: 'Cơ bản',
    readMinutes: 11,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-ham-dac-ta-kiem-thu',
    title: 'Hàm, đặc tả và kiểm thử trong Python',
    description:
      'Viết hàm với def và return, phân biệt return với print, viết đặc tả bằng docstring và kiểm thử bằng assert với giá trị biên. 6 bài tập kèm đáp án.',
    level: 'Cơ bản',
    readMinutes: 13,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-list-tuple',
    title: 'List và tuple trong Python',
    description:
      'Chỉ số, cắt lát, thêm sửa xóa, duyệt list, bẫy hai tên một list và khi nào dùng tuple. Ví dụ từ danh sách lớp và bảng điểm, 6 bài tập có đáp án.',
    level: 'Cơ bản',
    readMinutes: 12,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-dictionary',
    title: 'Dictionary: tra cứu, đếm và gom nhóm dữ liệu',
    description:
      'Dùng dict để tra điểm theo tên, đếm tần số từ, gom nhóm và lưu hồ sơ sinh viên. Giải thích lỗi KeyError, lỗi unpack và 6 bài tập kèm đáp án chi tiết.',
    level: 'Cơ bản',
    readMinutes: 11,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-set-iterable',
    title: 'Set và iterable: tập hợp và những thứ duyệt được',
    description:
      'Loại trùng và so sánh danh sách bằng set, hiểu iterable là gì, dùng zip, enumerate, any, all đúng cách. Có lỗi thường gặp và 6 bài tập có đáp án.',
    level: 'Cơ bản',
    readMinutes: 11,
    trackSlugs: UNI,
  }),
  doc({
    slug: 'python-tim-kiem-sap-xep',
    title: 'Tìm kiếm và sắp xếp: tự viết và chạy tay',
    description:
      'Tự viết tìm tuyến tính, tìm nhị phân, sắp xếp chọn và nổi bọt, có bảng chạy tay từng bước. Dùng sorted với key và 6 bài tập kèm đáp án để ôn thi.',
    level: 'Cơ bản',
    readMinutes: 14,
    trackSlugs: UNI,
  }),
  doc({
    slug: 'python-lop-ke-thua',
    title: 'Lớp, phương thức và lớp con trong Python',
    description:
      'Hiểu class, self, __init__, __str__, kế thừa và ghi đè qua ví dụ sinh viên, tài khoản ngân hàng. Kèm lỗi thiếu self hay gặp và 6 bài tập có đáp án.',
    level: 'Nâng cao',
    readMinutes: 13,
    trackSlugs: UNI,
  }),
  doc({
    slug: 'python-de-quy',
    title: 'Đệ quy trong Python cho người từng bỏ cuộc',
    description:
      'Nắm đệ quy bằng hai câu hỏi: trường hợp cơ sở và bước nhỏ hơn. Giai thừa, Fibonacci, tháp Hà Nội, sơ đồ gọi hàm trên giấy và 6 bài tập có đáp án.',
    level: 'Nâng cao',
    readMinutes: 12,
    trackSlugs: UNI,
  }),
  doc({
    slug: 'python-ngoai-le',
    title: 'Ngoại lệ: try, except, else, finally và raise',
    description:
      'Bắt lỗi nhập sai để chương trình không sập, hiểu thứ tự try, except, else, finally và tự ném lỗi bằng raise. Có hàm nhập số an toàn, 6 bài tập kèm đáp án.',
    level: 'Cơ bản',
    readMinutes: 12,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-doc-loi-go-loi',
    title: 'Đọc traceback và gỡ lỗi Python từng bước',
    description:
      'Đọc thông báo lỗi Python từ dưới lên, tra nhanh 10 loại lỗi, tìm lỗi logic bằng print và trình gỡ lỗi VS Code. Kèm 5 bài tập sửa lỗi có đáp án.',
    kind: 'huong-dan',
    level: 'Cơ bản',
    readMinutes: 13,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-doc-ghi-tep',
    title: 'Đọc và ghi tệp: txt, CSV, JSON',
    description:
      'Lưu dữ liệu vào tệp bằng with open, đọc từng dòng, xử lý CSV và JSON, không vỡ tiếng Việt trên Windows. Có cách bỏ qua dòng hỏng, 5 bài tập kèm đáp án.',
    level: 'Cơ bản',
    readMinutes: 12,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-thu-vien-pho-bien',
    title: 'Thư viện Python phổ biến cho người mới',
    description:
      'Dùng math, random, datetime, Counter có sẵn, rồi cài NumPy, pandas, Matplotlib bằng pip để tính toán, lọc bảng và vẽ biểu đồ. Có 6 bài tập và đáp án.',
    level: 'Cơ bản',
    readMinutes: 13,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-hoc-voi-ai',
    title: 'Dùng AI để học lập trình mà không bị phụ thuộc',
    description:
      'Quy tắc 15 phút, mẫu câu hỏi xin gợi ý thay vì xin lời giải, cách kiểm thử code do AI viết. Dành cho sinh viên muốn tự làm được bài khi vào phòng thi.',
    kind: 'huong-dan',
    level: 'Cơ bản',
    readMinutes: 12,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-cheat-sheet',
    title: 'Cheat-sheet cú pháp Python một trang',
    description:
      'Tóm tắt cú pháp Python nhập môn để tra nhanh và ôn thi: kiểu dữ liệu, điều kiện, vòng lặp, hàm, list, dict, lớp, tệp, ngoại lệ và lỗi hay mất điểm.',
    kind: 'cheat-sheet',
    level: 'Cơ bản',
    readMinutes: 6,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-30-bai-tap',
    title: '30 bài tập Python tự luyện có đáp án',
    description:
      '30 bài tập Python chia 8 chủ đề từ nhập xuất tới lớp và tệp, mỗi bài có đáp án chạy được kèm giải thích. Hợp để tự luyện từng tuần và ôn cuối kỳ.',
    kind: 'bai-tap',
    level: 'Cơ bản',
    readMinutes: 25,
    trackSlugs: BOTH,
  }),
  doc({
    slug: 'python-de-thi-thu-cuoi-ky',
    title: 'Đề thi thử cuối kỳ Python 90 phút có đáp án',
    description:
      'Đề thi thử nhập môn Python 90 phút, thang 10: đọc code, sửa lỗi, viết hàm, lớp và tệp. Có đáp án, thang điểm chi tiết và cách đọc kết quả để ôn tiếp.',
    kind: 'bai-tap',
    level: 'Nâng cao',
    readMinutes: 15,
    trackSlugs: UNI,
  }),
];
