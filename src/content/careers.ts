/** Nội dung trang /huong-nghiep: bốn hướng ngành công nghệ, mỗi hướng có một việc thử ngay và lộ trình liên quan. */

export type CareerLevel = 'tieu-hoc' | 'thcs' | 'thpt';
export const CAREER_LEVELS: readonly { id: CareerLevel; label: string; tip: string }[] = [
  { id: 'tieu-hoc', label: 'Tiểu học', tip: 'Em có thể nhờ người lớn làm cùng.' },
  { id: 'thcs', label: 'THCS', tip: 'Làm xong, đưa cho một người bạn thử và hỏi bạn thấy chỗ nào khó hiểu.' },
  { id: 'thpt', label: 'THPT', tip: 'Viết thêm vài dòng giải thích vì sao em chọn cách làm đó.' },
];

export interface Career {
  id: string;
  /** Việc em thích, dùng làm nút chọn */
  interest: string;
  name: string;
  work: string;
  why: string;
  tryIt: string;
  quiz: { question: string; options: readonly string[]; correct: number; explain: string };
  /** slug lộ trình theo cấp học, gợi ý phù hợp nhất đứng trước */
  tracks: Record<CareerLevel, readonly string[]>;
  /** slug tài liệu đọc miễn phí */
  docs: readonly string[];
}

export const CAREERS: readonly Career[] = [
  {
    id: 'giai-do',
    interest: 'Giải đố',
    name: 'Khoa học máy tính',
    work: 'Nghĩ ra cách giải một bài toán, rồi kiểm tra xem máy tính có chạy cách đó đủ nhanh hay không.',
    why: 'Em thích tìm quy luật và so sánh nhiều cách giải.',
    tryIt: 'Vẽ bản đồ có bốn điểm, ghi độ dài từng đoạn đường rồi tìm đường ngắn nhất giữa hai điểm.',
    quiz: { question: 'Dãy 2, 4, 8, 16 tiếp tục theo quy luật nhân đôi. Số kế tiếp là gì?', options: ['18', '24', '32'], correct: 2, explain: 'Mỗi bước nhân hai, nên 16 nhân 2 bằng 32.' },
    tracks: { 'tieu-hoc': ['ic3-spark'], thcs: ['lap-trinh-thcs', 'hsg-tin-hoc'], thpt: ['hsg-tin-hoc', 'cpp-co-ban', 'python-co-ban'] },
    docs: ['thuat-toan-tim-kiem-nhi-phan', 'thuat-toan-do-phuc-tap-big-o'],
  },
  {
    id: 'lam-game',
    interest: 'Làm trò chơi',
    name: 'Phát triển game',
    work: 'Lập trình luật chơi, chuyển động và phản hồi của nhân vật, rồi cho người khác chơi thử để sửa.',
    why: 'Em muốn biến ý tưởng của mình thành thứ người khác chơi được.',
    tryIt: 'Vẽ ba màn hình của một trò chơi rồi viết luật tính điểm và lúc nào thì thua.',
    quiz: { question: 'Em muốn cộng điểm đúng lúc nhân vật nhặt đồng xu. Chọn sự kiện nào?', options: ['Khi mở trò chơi', 'Khi chạm đồng xu', 'Mỗi giây'], correct: 1, explain: 'Chạm đồng xu là lúc cần cộng điểm và ẩn đồng xu đi.' },
    tracks: { 'tieu-hoc': ['ic3-spark'], thcs: ['lap-trinh-thcs', 'lam-game-godot'], thpt: ['lam-game-godot', 'python-co-ban'] },
    docs: ['scratch-game-hung-tao', 'godot-nhan-vat-di-chuyen'],
  },
  {
    id: 'xay-ung-dung',
    interest: 'Xây ứng dụng',
    name: 'Kỹ thuật phần mềm',
    work: 'Hỏi người dùng cần gì, xây ứng dụng hoặc trang web, kiểm thử rồi sửa theo góp ý.',
    why: 'Em thích tạo công cụ để giải quyết một việc cụ thể.',
    tryIt: 'Vẽ phác ứng dụng ghi bài tập về nhà ra giấy, rồi nhờ một người thử "bấm" trên giấy.',
    quiz: { question: 'Một bạn hay quên nộp bài. Em sẽ làm tính năng nào trước?', options: ['Nhắc trước hạn nộp', 'Đổi màu nền', 'Đếm lượt mở'], correct: 0, explain: 'Lời nhắc đúng lúc giải quyết thẳng việc quên hạn.' },
    tracks: { 'tieu-hoc': ['ic3-spark'], thcs: ['lap-trinh-thcs', 'lap-trinh-web'], thpt: ['lap-trinh-web', 'python-co-ban'] },
    docs: ['web-trang-html-css-dau-tien', 'web-javascript-co-ban'],
  },
  {
    id: 'du-lieu',
    interest: 'Tìm quy luật trong số liệu',
    name: 'Khoa học dữ liệu',
    work: 'Thu thập, làm sạch và so sánh số liệu, rồi trình bày kết quả bằng biểu đồ để người khác quyết định.',
    why: 'Em tò mò những con số nói lên điều gì.',
    tryIt: 'Ghi giờ đi ngủ trong bảy ngày vào bảng tính, tính trung bình rồi vẽ biểu đồ.',
    quiz: { question: 'Lượng mưa tháng 6, 7, 8 lần lượt là 90, 180, 120 mm. Tháng nào mưa nhiều nhất?', options: ['Tháng 6', 'Tháng 7', 'Tháng 8'], correct: 1, explain: '180 mm là giá trị lớn nhất, thuộc tháng 7.' },
    tracks: { 'tieu-hoc': ['ic3-spark'], thcs: ['lap-trinh-thcs', 'mos'], thpt: ['python-co-ban', 'mos', 'ung-dung-ai'] },
    docs: ['excel-15-ham-thuong-dung', 'excel-pivottable'],
  },
];
