/** Lời dẫn từng bước cho animation trong bài học. Hình vẽ nằm ở components/home/ai/LessonDemo.tsx. Tự soạn, không lấy từ nguồn ngoài. */
export type DemoScene = 'nghe-nham' | 'ke-sach' | 'bang-diem' | 'bon-nhom';

export interface LessonDemoData {
  readonly scene: DemoScene;
  readonly title: string;
  /** Mỗi phần tử là lời dẫn của một bước; hình đổi theo số thứ tự bước. */
  readonly captions: readonly string[];
}

export const LESSON_DEMOS: Readonly<Record<string, LessonDemoData>> = {
  'noi-thay-vi-go': {
    scene: 'nghe-nham',
    title: 'Máy nghe nhầm ở đâu?',
    captions: [
      'Bạn nói một lời nhắn: ba giờ, năm quyển vở, đừng mang máy tính.',
      'Máy gõ ra một câu trôi chảy. Đọc lướt thì tưởng là đúng.',
      'Dò từng chỗ: "ba giờ" thành "bảy giờ", và chữ "đừng" biến mất.',
      'Sửa xong rồi mới gửi. Chỉ hai chữ mà câu đổi hẳn nghĩa.',
    ],
  },
  'mot-tro-ly-nhieu-quy-trinh': {
    scene: 'ke-sach',
    title: 'Một trợ lý, một kệ quy trình',
    captions: [
      'Mỗi quy trình như một cuốn sách. Gáy sách ghi tên và khi nào dùng.',
      'Bạn giao việc: "Mai mình thuyết trình 5 phút". Trợ lý có hỗ trợ skill chỉ đọc các gáy sách.',
      'Gáy "Thuyết trình" khớp với việc, nên cuốn đó được rút ra.',
      'Lúc này trợ lý mới mở ra đọc các bước. Công cụ không hỗ trợ skill thì bạn tự dán quy trình vào.',
    ],
  },
  'doc-bang-diem-ai': {
    scene: 'bang-diem',
    title: 'Cùng một bảng, hai kết luận',
    captions: [
      'Bảng giả định của hai công cụ X và Y, đo bằng ba bài khác nhau.',
      'Ở bài giải toán, X cao hơn: 72 so với 60.',
      'Ở bài viết đoạn văn, Y lại cao hơn: 68 so với 55.',
      'Bài dịch có hai cách chấm khác nhau, nên gạch ra, không so.',
      'Bạn cần viết báo cáo? Hãy thử Y trước. Bạn cần giải toán? Thử X trước. Rồi tự chấm trên việc của mình.',
    ],
  },
  'tro-ly-tu-nhan-truoc': {
    scene: 'bon-nhom',
    title: 'Xếp việc vào bốn nhóm',
    captions: [
      'Bốn việc gửi tới trợ lý. Mỗi việc cần một mức quyền khác nhau.',
      'Nhắc lịch họp đã chốt: nhóm "tự làm". Sai thì chỉ cần nhắc lại.',
      'Trả lời câu hỏi về lớp: nhóm "soạn sẵn", bạn đọc rồi mới gửi.',
      'Bạn trong nhóm nhắn đang buồn: nhóm "đưa cho người". Bạn tự hỏi thăm. Nếu bạn ấy có vẻ không an toàn, báo ngay thầy cô hoặc người lớn tin cậy.',
      'Xóa album ảnh của câu lạc bộ: nhóm "không được làm", vì khó lấy lại.',
    ],
  },
};
