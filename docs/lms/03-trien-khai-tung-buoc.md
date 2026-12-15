# Triển khai LMS – làm lần lượt (7 việc của thầy)

Việc nào cần tài khoản/quyền của thầy thì Claude không tự làm được. Cột "Gửi cho Claude" là dữ liệu cần để Claude làm tiếp phần còn lại.

| # | Việc | Thầy làm | Gửi cho Claude (đừng gửi mật khẩu/secret) |
|---|---|---|---|
| 1 | Kiểm tra VPS + DNS | Chạy `bash lms/scripts/check-vps.sh` trên VPS; thêm bản ghi A `lms` → IP VPS tại nhà cung cấp tên miền | Toàn bộ kết quả check-vps (không chứa secret); xác nhận đã trỏ DNS |
| 2 | Vá web chính | Sửa `.env` của web chính: `JWT_SECRET` (≥32 ký tự), `AUTH_SALT` (≥16), `ADMIN_EMAIL`, `ADMIN_PASSWORD` (≥12), rồi mới `git pull` | Không cần gì; báo "xong" |
| 3 | Cài LMS | `git pull` nhánh, `bash lms/scripts/gen-env.sh`, `bash lms/scripts/setup-vps.sh` | Nếu lỗi: dán nguyên đoạn log lỗi |
| 4 | Google + R2 (tuỳ chọn) | Google Cloud Console tạo OAuth Client (redirect URI trong README); Cloudflare R2 tạo bucket riêng tư + token + CORS | Chỉ cần báo đã tạo. Key đặt vào `docker/.env` trên VPS: `GOOGLE_CLIENT_ID/SECRET`, `S3_*` rồi `docker compose ... up -d api` |
| 5 | Bật nút Đăng nhập web chính | Khi LMS chạy ổn: đặt `VITE_LMS_URL=https://lms.tuananhtinhoc.info.vn` trong `.env` web chính và build lại | — |
| 6 | Phiếu đồng ý phụ huynh | In `docs/lms/phieu-dong-y-phu-huynh.html` (A4), thu phiếu có chữ ký | Tên/SĐT/địa chỉ chính xác để điền vào phiếu nếu muốn sửa mẫu |
| 7 | Chạy thử cuối | Làm theo danh sách bên dưới, ghi lại bước nào lỗi | Ảnh chụp màn hình + giờ xảy ra lỗi |

## Danh sách chạy thử (việc 7, ~20 phút)

1. `bash lms/scripts/verify-deploy.sh` → mọi dòng `[OK]`.
2. Vào `https://lms.tuananhtinhoc.info.vn`, đăng nhập admin. Tạo lớp thử, nhập 2 học sinh giả (CSV), in phiếu.
3. Bằng điện thoại thật (4G, không dùng wifi nhà): đăng nhập học sinh → đổi mật khẩu → mở bài.
4. Giao 1 bài nhận file PDF + bài viết, hạn ngày mai. Học sinh thấy bài trong "Hôm nay em cần làm gì?".
5. Học sinh nộp 1 ảnh chụp bằng camera và 1 PDF. Phải thấy mã biên nhận `TA-XXXX-XXXX`.
6. Admin mở trang chấm, xem được PDF/ảnh, chấm, bấm Trả bài. Học sinh thấy điểm + thông báo chuông.
7. Tải Excel bảng điểm và ZIP bài nộp, mở được.
8. `bash lms/scripts/backup.sh` rồi `bash lms/scripts/restore-drill.sh`.
9. Xoá lớp thử (lưu trữ lớp) và 2 tài khoản giả.

## Phiếu đồng ý phụ huynh

Mẫu in: `docs/lms/phieu-dong-y-phu-huynh.html` (mở bằng trình duyệt → In). Đây là mẫu tham khảo, thầy rà lại nội dung (tên đơn vị, liên hệ) trước khi dùng.
