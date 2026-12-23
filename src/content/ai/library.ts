/** Mục lục 48 bài Học cùng AI. Nội dung từng bài nằm ở lessons.ts, scenes.ts, cases.ts (chỉ nạp ở trang bài). */
import { aiLessonSlug } from '../../lib/router';

export const chapters = [
  'Hỏi để tự hiểu bài', 'Giữ quyền quyết định và bảo vệ dữ liệu',
  'Làm sản phẩm từ dữ liệu', 'Giao việc và giới hạn quyền',
  'So sánh, kiểm chứng và ghi nguồn', 'Hướng nghiệp và dự án cuối kỳ',
];
export const chapterOf = (id: number) => Math.floor((id - 1) / 8);
export const levelName = (level: string) => level === 'SV' ? 'Sinh viên' : 'Lớp ' + level + '+';
export const library = [
  {
    id: 1,
    level: "8",
    title: "Bí bài toán? Hãy xin đúng một gợi ý",
    hook: "Em định trừ 5 ở một vế của 3x + 5 = 20. Vế kia thì sao?"
  },
  {
    id: 2,
    level: "6",
    title: "Khi AI đồng ý với một phép tính sai",
    hook: "Một bạn nói 1/3 + 1/4 = 2/7. Trợ lý cũng khen đúng."
  },
  {
    id: 3,
    level: "6",
    title: "Ảnh chụp bài tập lộ những gì?",
    hook: "Ảnh có bài toán, bảng tên, mã lớp và số điện thoại phụ huynh."
  },
  {
    id: 4,
    level: "6",
    title: "Biến “ôn giúp em” thành câu hỏi có ích",
    hook: "Mai kiểm tra Tin học, em chỉ còn 10 phút và hay nhầm tệp với thư mục."
  },
  {
    id: 5,
    level: "6",
    title: "Đọc tin nghỉ học trước khi bấm chia sẻ",
    hook: "Ảnh chụp ghi “mai nghỉ” nhưng mất tên trường và ngày đăng."
  },
  {
    id: 6,
    level: "6",
    title: "Từ bốn dòng ghi chép đến sơ đồ tư duy",
    hook: "Vở có bốn từ khóa về vòng tuần hoàn nước. Sơ đồ mẫu lại thiếu mưa."
  },
  {
    id: 7,
    level: "6",
    title: "Nhờ AI góp ý một câu, tự sửa cả đoạn",
    hook: "Câu “Thư viện rất hay vì có nhiều cái hay” nghe chưa thuyết phục."
  },
  {
    id: 8,
    level: "6",
    title: "Đổi vai làm thầy cô của AI",
    hook: "Bạn học giả định nói mọi hình chữ nhật đều là hình vuông."
  },
  {
    id: 9,
    level: "6",
    title: "Cuối tuần này em muốn tự làm được gì?",
    hook: "Em muốn “giỏi AI” nhưng chưa biết mình sẽ tiến bộ ở đâu."
  },
  {
    id: 10,
    level: "6",
    title: "Chấm lời giải thích của một trợ lý ảo",
    hook: "Hai câu giải thích về máy học, một câu dễ nghe nhưng nói máy luôn đúng."
  },
  {
    id: 11,
    level: "6",
    title: "AI có thật sự nộp bài cho em chưa?",
    hook: "Màn hình hiện “Đã soạn xong” mà bạn cùng nhóm nghĩ bài đã được gửi."
  },
  {
    id: 12,
    level: "6",
    title: "Chọn đúng thư mục cho bài nhóm",
    hook: "Thư mục chung chứa cả ảnh gia đình và bài thuyết trình mẫu."
  },
  {
    id: 13,
    level: "6",
    title: "Nghe đúng giọng bạn, đã chắc là bạn?",
    hook: "Một đoạn thoại giục em chuyển tiền mua áo lớp trong năm phút."
  },
  {
    id: 14,
    level: "8",
    title: "Dịch hạn nộp bài, coi chừng chữ “by”",
    hook: "Thông báo tiếng Anh ghi “Submit by Friday”. Bản dịch ghi “chỉ nộp vào thứ Sáu”."
  },
  {
    id: 15,
    level: "6",
    title: "Làm bộ thẻ ôn tập dùng lại mỗi tuần",
    hook: "Thẻ “Kể mọi điều em biết về máy tính” quá rộng để tự chấm."
  },
  {
    id: 16,
    level: "8",
    title: "Ba lượt hỏi có đủ để ôn một bài?",
    hook: "Em đã hỏi nhiều lần mà vẫn nhận cả trang lý thuyết."
  },
  {
    id: 17,
    level: "8",
    title: "12 lượt mượn sách có phải 12 bạn đọc?",
    hook: "Thứ Hai lớp có 12 lượt mượn, thứ Ba có 18. Bản tóm tắt nói thêm 6 bạn đến thư viện."
  },
  {
    id: 18,
    level: "8",
    title: "Biểu đồ đẹp có đang làm em hiểu sai?",
    hook: "Hai cột 48 và 50 trông chênh nhau gấp đôi khi trục bắt đầu ở 46."
  },
  {
    id: 19,
    level: "8",
    title: "Từ bảng khảo sát đến ba slide có bằng chứng",
    hook: "Trong 30 phiếu giả lập, 18 chọn bóng đá, 9 chọn cầu lông và 3 chọn khác."
  },
  {
    id: 20,
    level: "6",
    title: "Chia sẻ bài nhóm cho ai xem?",
    hook: "Tấm áp phích câu lạc bộ có tên thật và phần ghi chú nội bộ."
  },
  {
    id: 21,
    level: "8",
    title: "Giải thích tìm kiếm nhị phân trong 30 giây",
    hook: "Em có dãy 2, 4, 7, 9, 12 và cần tìm số 9."
  },
  {
    id: 22,
    level: "8",
    title: "Sửa một trò đố để bạn học được từ câu sai",
    hook: "Ứng dụng mẫu chỉ báo “Sai” rồi chuyển câu."
  },
  {
    id: 23,
    level: "10",
    title: "Làm thử ứng dụng chia nhóm cho 31 bạn",
    hook: "Mỗi nhóm tối đa 5 bạn. Bản đầu chia 6 nhóm rồi bỏ quên một bạn."
  },
  {
    id: 24,
    level: "10",
    title: "Thiết kế sổ mượn sách không cần tên thật",
    hook: "Một cuốn sách đã được mượn nhưng ứng dụng vẫn cho người thứ hai mượn tiếp."
  },
  {
    id: 25,
    level: "8",
    title: "Trợ lý nhớ nhầm em học lớp mấy",
    hook: "Bài mẫu yêu cầu giải cho lớp 8 nhưng lại dùng kiến thức lớp 11."
  },
  {
    id: 26,
    level: "10",
    title: "Đang làm dở, mở cuộc trò chuyện mới thế nào?",
    hook: "Đề ban đầu cấm dùng thư viện ngoài. Bản sửa sau lại yêu cầu cài thêm gói."
  },
  {
    id: 27,
    level: "10",
    title: "Rút ngắn yêu cầu mà không mất dữ kiện",
    hook: "Đề dài một trang lặp ba lần quy ước tính điểm. Một bản rút gọn làm mất điều kiện hòa."
  },
  {
    id: 28,
    level: "8",
    title: "Đặt ba quy tắc cho buổi học cùng AI",
    hook: "Em cần luyện nói tiếng Anh mà trợ lý cứ viết đoạn văn mẫu."
  },
  {
    id: 29,
    level: "10",
    title: "Có nên cài tiện ích chỉ để tạo thẻ từ?",
    hook: "Một tiện ích mẫu xin đọc mọi thư mục dù em chỉ có mười từ mới."
  },
  {
    id: 30,
    level: "10",
    title: "Cho AI xem lịch đến mức nào là đủ?",
    hook: "Nhóm cần tìm một giờ rảnh, lịch cá nhân lại có cả địa chỉ và ghi chú riêng."
  },
  {
    id: 31,
    level: "SV",
    title: "Nối dữ liệu với trợ lý mà vẫn kiểm soát được",
    hook: "Nhóm cần đếm sách theo thể loại, công cụ lại đề nghị sửa danh mục."
  },
  {
    id: 32,
    level: "8",
    title: "Việc nào trong chuyến đi lớp cần người duyệt?",
    hook: "Bản kế hoạch dã ngoại trộn việc gợi ý địa điểm với việc xác nhận đặt xe."
  },
  {
    id: 33,
    level: "10",
    title: "So hai trợ lý mà không nhìn tên",
    hook: "Một câu trả lời dài, một câu ngắn. Cả hai giải thích cùng một đoạn mã."
  },
  {
    id: 34,
    level: "SV",
    title: "Mô hình nào hợp với việc đọc tài liệu?",
    hook: "Nhóm cần rút thông tin từ ba đoạn văn có cả số liệu lẫn ý kiến."
  },
  {
    id: 35,
    level: "10",
    title: "Bài nào cần công cụ mạnh hơn?",
    hook: "Một việc là xếp từ theo bảng chữ cái, việc kia là tìm mâu thuẫn giữa hai lập luận."
  },
  {
    id: 36,
    level: "10",
    title: "Một lần trả lời đúng có đủ để gọi là giỏi nhất?",
    hook: "Một bài giới thiệu chỉ đưa ra ví dụ công cụ làm rất tốt."
  },
  {
    id: 37,
    level: "SV",
    title: "AI làm được việc dài đến đâu?",
    hook: "Trợ lý viết đúng từng đoạn báo cáo nhưng kết luận mâu thuẫn với bảng đầu."
  },
  {
    id: 38,
    level: "10",
    title: "“Miễn phí cho tất cả” có đúng với lớp mình?",
    hook: "Bài đăng nói ai cũng dùng được tính năng mới. Chú thích chỉ nhắc một số tài khoản."
  },
  {
    id: 39,
    level: "10",
    title: "Biên tập bản tin AI cho lớp trong mười phút",
    hook: "Ba trang cùng đưa một tin nhưng đều dẫn lại một thông cáo."
  },
  {
    id: 40,
    level: "SV",
    title: "Ghi phần AI hỗ trợ trong báo cáo thế nào?",
    hook: "Giảng viên cho góp ý bố cục nhưng yêu cầu tự phân tích số liệu."
  },
  {
    id: 41,
    level: "10",
    title: "Một nghề có biến mất khi AI làm được một việc?",
    hook: "AI soạn được thư trả lời. Vậy người phụ trách câu lạc bộ còn phải làm gì?"
  },
  {
    id: 42,
    level: "10",
    title: "Từ tin tuyển dụng đến dự án nhỏ của em",
    hook: "Em thích nghề phân tích dữ liệu nhưng chưa biết thử từ đâu."
  },
  {
    id: 43,
    level: "SV",
    title: "Đọc khảo sát doanh nghiệp mà không suy rộng",
    hook: "Một báo cáo phỏng vấn một nhóm công ty. Bản tóm tắt lại nói mọi công ty đều giống nhau."
  },
  {
    id: 44,
    level: "8",
    title: "Để AI phỏng vấn em trước khi làm trang câu lạc bộ",
    hook: "Nhóm thích trang nhiều hiệu ứng nhưng khách chỉ cần biết lịch sinh hoạt."
  },
  {
    id: 45,
    level: "SV",
    title: "Chia việc cho ba trợ lý mà kết quả vẫn khớp",
    hook: "Phần giới thiệu ghi sinh hoạt thứ Sáu, phần lịch lại ghi thứ Bảy."
  },
  {
    id: 46,
    level: "10",
    title: "Trước khi công khai trang dự án, hãy thử làm khách",
    hook: "Bản nháp có nút hỏng, ảnh chưa ghi nguồn và số điện thoại cá nhân."
  },
  {
    id: 47,
    level: "SV",
    title: "Từ khảo sát đến báo cáo có thể kiểm tra lại",
    hook: "Nhóm làm lại báo cáo sau một tuần nhưng không ai nhớ đã loại dòng nào."
  },
  {
    id: 48,
    level: "6",
    title: "Khi nút bấm biến mất, em còn biết cách học không?",
    hook: "Giao diện tạo thẻ ôn tập thay đổi ngay trước ngày kiểm tra."
  }
];
export type LessonInfo = typeof library[number];

export const lessonBySlug = (slug: string): LessonInfo | undefined => library.find((l) => aiLessonSlug(l.id) === slug);

export function searchLessons(query: string, level: string, chapter: string) {
  const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('đ', 'd');
  const term = fold(query.trim());
  return library.filter(item => {
    const group = chapterOf(item.id);
    return (!level || item.level === level) && (!chapter || chapter === String(group + 1))
      && fold([String(item.id).padStart(2, '0'), item.title, item.hook, chapters[group]].join(' ')).includes(term);
  });
}
