# Hướng Dẫn Triển Khai App Lên Server 14.225.46.204 (Domain: tuananhtinhoc.info.vn)

Tài liệu này hướng dẫn chi tiết các bước đẩy mã nguồn lên GitHub và triển khai tự động trên máy chủ Ubuntu/Debian (IP: `14.225.46.204`) cho tên miền **tuananhtinhoc.info.vn**.

---

## BƯỚC 1: Đẩy mã nguồn từ máy local/GitHub sang Repository của bạn

Trường hợp bạn tải mã nguồn từ AI Studio dưới dạng ZIP hoặc đẩy qua Git:

```bash
# Khởi tạo git và push lên GitHub account cipcola2@gmail.com
git init
git add .
git commit -m "Deploy TA TECH Academy full source code"
git branch -M main
git remote add origin https://github.com/<your-username>/tuananhtinhoc-academy.git
git push -u origin main
```

*(Mẹo: Bạn cũng có thể bấm nút **Export to GitHub** hoặc **Download ZIP** trong Menu Settings của AI Studio để tải về máy trước).*

---

## BƯỚC 2: SSH vào Server 14.225.46.204 & Pull Mã Nguồn

Mở Terminal trên máy tính của bạn và SSH vào máy chủ:

```bash
ssh root@14.225.46.204
```

Tạo thư mục dự án và Clone mã nguồn về:

```bash
cd /var/www
git clone https://github.com/<your-username>/tuananhtinhoc-academy.git
cd tuananhtinhoc-academy
```

*(Nếu nâng cấp phiên bản sau này, chỉ cần chạy `git pull origin main` trong thư mục này).*

---

## BƯỚC 3: Cấu Hình Biến Môi Trường (.env) & Cơ Sở Dữ Liệu (PostgreSQL)

Tạo file `.env` từ file mẫu:

```bash
cp .env.example .env
chmod 600 .env
nano .env
```

Điền các thông số:
- `JWT_SECRET` bắt buộc trong production. Tạo giá trị mới bằng `openssl rand -hex 32` và ghi vào `.env`. Nếu PM2 đang đặt biến này, cập nhật hoặc bỏ giá trị cũ trong cấu hình PM2 vì biến tiến trình được ưu tiên. Đổi khóa sẽ yêu cầu mọi người đăng nhập lại.
- `AUTH_SALT` bắt buộc trong production, tối thiểu 16 ký tự (`openssl rand -hex 16`). Chỉ đặt một lần: đổi giá trị làm các mật khẩu đã lưu không còn khớp.
- `GEMINI_API_KEY`: Khóa API Google Gemini của bạn.
- `DATABASE_URL`: Chuỗi kết nối PostgreSQL (Ví dụ: `postgresql://postgres:MatKhau@localhost:5432/tuananhtinhoc_db?schema=public`).

*(Mẹo: Nếu bạn muốn cài PostgreSQL trực tiếp trên Ubuntu VPS, chỉ cần chạy lệnh sau trong 1 phút):*
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib -y
sudo -u postgres psql -c "CREATE DATABASE tuananhtinhoc_db;"
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'MatKhauCuaBan123';"
```
*(Nếu bạn chưa cài PostgreSQL ngay, hệ thống sẽ tự động lưu dữ liệu vào `data/leads.json` nên tuyệt đối không bị gián đoạn hay mất dữ liệu đăng ký).*

---

## BƯỚC 4: Build, kiểm tra tài khoản, rồi khởi chạy server

Dùng Node.js 24 và PM2 trên máy chủ. Sao lưu cơ sở dữ liệu SQLite và dữ liệu tài khoản trước khi cập nhật. Bản mới bỏ các tài khoản mẫu. Nếu cần tạo quản trị viên mới, hãy làm trước khi khởi động lại dịch vụ:

```bash
npm ci --include=dev
npm run build
NODE_ENV=production node dist/server.cjs --check-config
read -rs -p 'Mật khẩu quản trị mới: ' academy_admin_password; printf '\n'
printf '%s' "$academy_admin_password" | NODE_ENV=production node dist/server.cjs \
  --create-admin 'email-quan-tri@example.com' 'Tên quản trị viên'
unset academy_admin_password
```

Thay email và tên bằng tài khoản thật. Lệnh tạo thêm quản trị viên và sẽ báo lỗi nếu email đang có tài khoản. Khi đã có một tài khoản quản trị thật, chạy `bash deploy-server.sh` trong checkout cần triển khai. Build đặt frontend trong `dist/public` và backend tại `dist/server.cjs`. Script khởi động Academy trên `127.0.0.1:3000` và kiểm tra health.

---

## BƯỚC 5: Cấu Hình Nginx Reverse Proxy Cho Domain `tuananhtinhoc.info.vn`

Đối chiếu [nginx.conf.example](nginx.conf.example) với cấu hình đang chạy. Giữ nguyên các upstream và route của LMS cùng những ứng dụng khác. Tách cổng 80 để chuyển hướng sang HTTPS, rồi thêm HSTS trong khối HTTPS của tên miền.

```bash
sudo nano /etc/nginx/sites-available/tuananhtinhoc.info.vn
```

Với máy chủ đang chạy, sao lưu file cấu hình trước khi chỉnh. Kiểm tra cấu hình rồi nạp lại Nginx:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

---

## BƯỚC 6: Kích Hoạt Miễn Phí Chứng Chỉ SSL HTTPS (Let's Encrypt)

Đảm bảo tên miền **tuananhtinhoc.info.vn** đã trỏ bản ghi **A record** về IP `14.225.46.204` trên nhà cung cấp tên miền của bạn, sau đó chạy:

```bash
sudo apt update
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d tuananhtinhoc.info.vn -d www.tuananhtinhoc.info.vn
```

Certbot sẽ tự động cài đặt chứng chỉ SSL HTTPS và tự động gia hạn.

---

## BƯỚC 7: Kiểm Tra Quản Lý Tiến Trình

- Xem danh sách app đang chạy: `pm2 status`
- Xem log hoạt động: `pm2 logs`
- Khởi động lại app: `pm2 restart tuananhtinhoc-academy`

Bây giờ bạn có thể truy cập website tại: **https://tuananhtinhoc.info.vn**

Xác minh HTTP chuyển hướng, HTTPS trả các security headers, bản công khai chỉ tải asset của frontend và quản trị viên thật đăng nhập được. API tra cứu phụ huynh cũ đã dừng. Chỉ mở lại sau khi có cách xác minh phụ huynh và quyền xem theo học sinh.
