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
nano .env
```

Điền các thông số:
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

## ⚠️ BẢO MẬT: Dữ liệu `data/*.json` & Đổi Mật Khẩu Admin (BẮT BUỘC)

Từ phiên bản này, `data/users.json`, `data/leads.json`, `data/bookings.json` **không còn nằm trong git** (`.gitignore` chặn `data/*.json`). Mẫu cấu trúc: `data/users.example.json`.

### 1. Sao lưu dữ liệu TRƯỚC khi `git pull` lần đầu sau bản cập nhật này

Commit gỡ 2 file khỏi git sẽ khiến `git pull` **xoá** `data/users.json` và `data/leads.json` trên VPS (mất lead thật đã thu). Làm theo đúng thứ tự:

```bash
cd /var/www/tuananhtinhoc-academy
mkdir -p ~/backup-data && cp -a data/*.json ~/backup-data/
git pull origin main
cp -a ~/backup-data/*.json data/
pm2 restart all
```

Server **không còn tự tạo tài khoản với mật khẩu mặc định**. Nếu thiếu `data/users.json`, chỉ tạo admin khi `.env` có `ADMIN_EMAIL` + `ADMIN_PASSWORD`; nếu không thì không ai đăng nhập được cho tới khi chạy `npm run set-password` (xem dưới).

### 2. Biến môi trường bảo mật bắt buộc trong `.env`

```bash
JWT_SECRET=<chuỗi ngẫu nhiên ≥ 32 ký tự>   # tạo bằng: openssl rand -hex 32
```

- Thiếu `JWT_SECRET` (hoặc < 32 ký tự) khi `NODE_ENV=production` → server **dừng ngay khi khởi động**. Đặt secret mới cũng vô hiệu hoá mọi token đăng nhập cũ.
- **Không** đặt/đổi `AUTH_SALT`: biến này giờ chỉ dùng để xác minh hash kiểu cũ; đổi nó sẽ khiến tài khoản chưa nâng cấp không đăng nhập được.

### 3. Đổi mật khẩu admin (BẮT BUỘC – mật khẩu cũ đã lộ)

Hash từng commit trong git ứng với mật khẩu mặc định `Admin@123456` / `Hocvien@123456` (cũng ghi trong mã nguồn cũ) → ai cũng đăng nhập được admin trên bản đang chạy. Bản mới **chặn đăng nhập** bằng 2 mật khẩu này (HTTP 403), nên cần đặt mật khẩu mới ngay sau khi deploy:

```bash
cd /var/www/tuananhtinhoc-academy
npm run set-password -- admin@tuananhtinhoc.info.vn
```

Script hỏi mật khẩu 2 lần (nhập ẩn, tối thiểu 10 ký tự), lưu bằng **scrypt + salt riêng từng tài khoản**, ghi vào PostgreSQL nếu có `DATABASE_URL`, ngược lại ghi `data/users.json` (quyền file `600`). Không cần restart PM2.

- Tạo tài khoản mới: `npm run set-password -- email@domain.vn --create --role ADMIN --name "Tên hiển thị"` (`--role`: ADMIN | TEACHER | STUDENT).
- Tài khoản học viên mẫu `hocvien@tuananhtinhoc.info.vn` không còn cần: xoá khỏi `data/users.json` hoặc đặt mật khẩu mới.
- Hash kiểu cũ (HMAC-SHA256) với mật khẩu không phải mặc định vẫn đăng nhập được và **tự nâng cấp sang scrypt** ở lần đăng nhập thành công đầu tiên.

### 4. Ghi chú khác

- Khi dùng PostgreSQL: nếu bảng `users` đã có ít nhất 1 tài khoản, server **chỉ** dùng DB (không đọc `users.json` nữa). Bảng trống thì tạm dùng `users.json`.
- Lỗi 500 chỉ trả thông báo chung cho client; chi tiết xem bằng `pm2 logs`.
- Xuất CSV không còn nhận token qua URL (`?token=`); ô bắt đầu bằng `= + - @` được thêm dấu `'` để Excel không chạy công thức.

(Tuỳ chọn) Xoá hẳn file khỏi lịch sử git bằng `git filter-repo --path data/users.json --path data/leads.json --invert-paths` + force-push — chỉ làm khi đã thống nhất, vì phải clone lại ở mọi máy. Đổi mật khẩu vẫn là bước bắt buộc kể cả khi đã xoá lịch sử.

---

## BƯỚC 4: Chạy Tự Động Build & Khởi Chạy Server (Port 3000)

Cấp quyền thực thi và chạy script tự động đã tạo sẵn:

```bash
chmod +x deploy-server.sh
./deploy-server.sh
```

Script sẽ tự động:
1. Cài đặt các thư viện Node.js (`npm install`)
2. Khởi tạo Prisma ORM Client & đồng bộ database (`prisma generate` & `prisma db push`)
3. Biên dịch Frontend & Backend thành tệp `dist/server.cjs` (`npm run build`)
4. Khởi chạy ứng dụng chạy ngầm bằng PM2 (`pm2 start ecosystem.config.cjs`)

---

## BƯỚC 5: Cấu Hình Nginx Reverse Proxy Cho Domain `tuananhtinhoc.info.vn`

Tạo file cấu hình Nginx trên Server:

```bash
sudo nano /etc/nginx/sites-available/tuananhtinhoc.info.vn
```

Dán nội dung sau vào file:

```nginx
server {
    listen 80;
    server_name tuananhtinhoc.info.vn www.tuananhtinhoc.info.vn;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Lưu file (Ctrl + O -> Enter -> Ctrl + X), sau đó kích hoạt domain và kiểm tra Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/tuananhtinhoc.info.vn /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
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
