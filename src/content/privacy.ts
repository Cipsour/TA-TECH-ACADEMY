/**
 * Nội dung trang Quyền riêng tư. Mỗi ý phải đúng với cách web đang chạy:
 * thêm trường thu thập, dịch vụ gửi dữ liệu ra ngoài hoặc cách lưu mới thì sửa cả ở đây và đổi PRIVACY_UPDATED.
 */
export const PRIVACY_UPDATED = '2026-12-31';

export interface PrivacySection { id: string; title: string; intro?: string; items: readonly { label?: string; text: string }[] }

export const PRIVACY_SUMMARY: readonly string[] = [
  'Chỉ thu thông tin cần để liên hệ, xếp lớp và dạy học.',
  'Không bán thông tin, không dùng để chạy quảng cáo.',
  'Phụ huynh có thể nhắn thầy để xem, sửa hoặc xóa thông tin của con.',
];

export const PRIVACY_SECTIONS: readonly PrivacySection[] = [
  {
    id: 'thu-gi',
    title: 'Web lưu những gì',
    items: [
      { label: 'Khi đăng ký học thử hoặc giữ chỗ', text: 'họ tên, số điện thoại hoặc Zalo, khối lớp, khóa quan tâm và lớp muốn giữ chỗ.' },
      { label: 'Khi có tài khoản học viên', text: 'họ tên, email đăng nhập, số điện thoại nếu có. Mật khẩu được mã hóa một chiều, thầy cũng không đọc được.' },
      { label: 'Trong lớp học', text: 'điểm danh, bài nộp (chữ, code, link, file), điểm, nhận xét và chứng nhận.' },
      { label: 'Khi làm bài học thử', text: 'bài nào được mở, làm xong hay chưa. Phần này dùng mã ngẫu nhiên, không gắn với tên hay số điện thoại.' },
      { label: 'Trên máy của người dùng', text: 'phiên đăng nhập, bài đang làm dở, tiến độ đọc bài và chế độ sáng tối. Xóa dữ liệu trình duyệt là mất.' },
    ],
  },
  {
    id: 'lam-gi',
    title: 'Dùng để làm gì',
    items: [
      { text: 'Gọi điện hoặc nhắn Zalo để tư vấn, xếp lớp và hẹn buổi học thử.' },
      { text: 'Giao bài, chấm bài, theo dõi việc học và báo kết quả cho phụ huynh.' },
      { text: 'Gửi email đặt lại mật khẩu khi có người yêu cầu cho tài khoản đó.' },
      { text: 'Xem bài học thử nào được dùng nhiều để làm nội dung tốt hơn.' },
    ],
  },
  {
    id: 'ai-xem',
    title: 'Ai xem được',
    items: [
      { label: 'Thầy và giáo viên được cấp quyền', text: 'xem thông tin đăng ký, lớp học và bài nộp.' },
      { label: 'Học viên', text: 'chỉ xem lớp mình học, bài nộp, điểm và nhận xét của chính mình.' },
      { label: 'Người có mã phụ huynh', text: 'xem tên học viên, điểm danh, bài tập, điểm và nhận xét. Không thấy email, số điện thoại hay nội dung bài nộp. Lộ mã thì nhắn thầy để đổi mã mới.' },
    ],
  },
  {
    id: 'dich-vu',
    title: 'Dịch vụ bên ngoài có liên quan',
    intro: 'Dữ liệu chính nằm trên máy chủ thầy thuê. Một số việc cần dịch vụ khác, và mỗi dịch vụ có chính sách riêng:',
    items: [
      { label: 'Telegram và Gmail', text: 'thầy có thể nhận thông báo khi có đăng ký mới hoặc học viên nộp bài, trong đó có họ tên và, với đăng ký, số điện thoại. Email đặt lại mật khẩu cũng gửi qua Gmail.' },
      { label: 'Google Meet và Zalo', text: 'dùng để học trực tuyến và trao đổi với thầy.' },
      { label: 'Google Fonts', text: 'tải phông chữ, nên Google nhận được địa chỉ mạng của máy đang xem web.' },
      { label: 'Google Analytics', text: 'nếu được bật, chỉ đếm lượt xem và lượt bấm nút. Web không gửi họ tên, số điện thoại hay email vào đây.' },
    ],
  },
  {
    id: 'tre-em',
    title: 'Với học viên nhỏ tuổi',
    items: [
      { text: 'Phụ huynh nên là người điền form đăng ký. Tài khoản học viên do thầy tạo sau khi đã trao đổi với gia đình.' },
      { text: 'Ảnh, video và sản phẩm có thể nhận ra học viên chỉ được đăng công khai khi phụ huynh và học viên đồng ý. Đổi ý thì nhắn thầy để gỡ xuống.' },
      { text: 'Khi nộp bài, học viên không nên ghi địa chỉ nhà, số điện thoại hay mật khẩu vào bài.' },
    ],
  },
  {
    id: 'luu-bao-lau',
    title: 'Lưu và bảo vệ thế nào',
    items: [
      { text: 'Thông tin lớp học được giữ trong thời gian học và sau đó để học viên xem lại bài, cho đến khi gia đình yêu cầu xóa hoặc thầy không còn cần tới.' },
      { text: 'Khi xóa, bản sao lưu cũ có thể còn dữ liệu thêm một thời gian trước khi bị bản mới thay thế.' },
      { text: 'Kết nối tới web được mã hóa và khu quản trị cần đăng nhập. Không có hệ thống nào an toàn tuyệt đối, nên hãy dùng mật khẩu riêng cho web này.' },
    ],
  },
  {
    id: 'quyen',
    title: 'Quyền của phụ huynh và học viên',
    intro: 'Nhắn Zalo hoặc gửi email cho thầy khi muốn:',
    items: [
      { text: 'Biết web đang lưu gì về mình hoặc về con, và nhận một bản sao.' },
      { text: 'Sửa thông tin sai.' },
      { text: 'Xóa thông tin, hoặc rút lại sự đồng ý đã cho trước đó.' },
      { text: 'Báo khi nghi tài khoản hoặc thông tin bị lộ.' },
    ],
  },
];
