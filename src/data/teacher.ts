/**
 * Thông tin thầy. `facts` là SỐ LIỆU TẠM THỜI (anh Tuấn Anh duyệt 12/12/2026):
 * chỉ dùng dữ kiện đã biết chắc, không phóng đại. Khi có số liệu thật
 * (số năm dạy, số học sinh, giải HSG…) thì thay vào đây và đặt provisional = false.
 */
export const TEACHER = {
  name: 'Thầy Nguyễn Tuấn Anh',
  shortName: 'Tuấn Anh',
  /** Đường dẫn ảnh trong /public. null → hiện chữ "TA" thay ảnh. */
  photo: null as string | null,
  bio: [
    'Kỹ sư phần mềm và giáo viên Tin học – Khoa học máy tính & STEM lớp 6–12, hiện dạy Tin học tại trường Quốc tế Á Châu.',
    'Thầy dạy theo chương trình GDPT 2018, AP CSP, IGCSE và A Level, và tự xây game giáo dục, web ôn tập cho học sinh bằng AI. Lớp nhỏ để thầy xem màn hình và sửa bài cho từng bạn ngay trong buổi.',
  ],
  provisional: true,
  facts: [
    { value: '4', label: 'chương trình đang dạy: GDPT 2018, AP CSP, IGCSE, A Level' },
    { value: 'Lớp 6–12', label: 'đang trực tiếp đứng lớp Tin học ở trường' },
    { value: '1 thầy', label: 'dạy trực tiếp mọi lớp, không qua trợ giảng' },
  ],
} as const;

/** Email công khai để phụ huynh liên hệ (cuối trang, trang Quyền riêng tư). */
export const CONTACT_EMAIL = 'nguyentuananh.career@gmail.com';
