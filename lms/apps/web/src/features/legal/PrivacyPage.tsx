import { Link } from 'react-router';
import { Card } from '../../components/ui';
import { t } from '../../i18n';

/** Trang công khai (không cần đăng nhập) để phụ huynh đọc trước khi đồng ý. */
export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[44rem] px-4 py-10">
      <Link to="/login" className="mb-4 inline-flex min-h-11 items-center font-semibold text-accent-ink">{t('common.back')}</Link>
      <h1 className="font-display text-[2.25rem] leading-tight font-semibold">{t('privacy.title')}</h1>
      <p className="meta mb-6">{t('privacy.updated')}</p>
      <Card>
        <div className="prose-ta">
          <h2>1. Chúng tôi thu thập gì</h2>
          <p>Họ tên, ngày sinh (nếu có), tên đăng nhập hoặc email, bài làm các em nộp, điểm và nhận xét, nhật ký đăng nhập. Không thu thập số điện thoại, địa chỉ nhà hay vị trí.</p>
          <h2>2. Dùng để làm gì</h2>
          <p>Chỉ để tổ chức lớp học: giao bài, nhận bài, chấm điểm, nhắc hạn nộp. Không bán, không chia sẻ cho bên quảng cáo, không dùng bài làm của học sinh để huấn luyện mô hình AI.</p>
          <h2>3. Ai xem được</h2>
          <p>Mỗi học sinh chỉ xem bài và điểm của mình. Giáo viên và trợ giảng được phân công của lớp xem bài của lớp đó. Học sinh không xem được bài hay điểm của bạn khác.</p>
          <h2>4. Học sinh dưới 18 tuổi</h2>
          <p>Tài khoản của học sinh dưới 18 tuổi chỉ được tạo khi có phiếu đồng ý của phụ huynh/người giám hộ (bản giấy do giáo viên thu, hoặc xác nhận trực tuyến).</p>
          <h2>5. Lưu trữ và bảo mật</h2>
          <p>File bài nộp được lưu riêng tư, chỉ mở bằng đường dẫn tạm thời có hiệu lực 10 phút sau khi hệ thống kiểm tra quyền. Mật khẩu được mã hoá một chiều. Dữ liệu được sao lưu hằng ngày.</p>
          <h2>6. Quyền của phụ huynh và học sinh</h2>
          <p>Có thể yêu cầu xem bản sao dữ liệu, sửa thông tin, hoặc xoá toàn bộ dữ liệu cá nhân và file bài nộp. Liên hệ giáo viên phụ trách lớp; yêu cầu được xử lý trong 7 ngày làm việc.</p>
          <h2>7. Liên hệ</h2>
          <p>Thầy Tuấn Anh – TA Tech Academy, qua Zalo/số điện thoại trên trang tuananhtinhoc.info.vn.</p>
        </div>
      </Card>
    </div>
  );
}
