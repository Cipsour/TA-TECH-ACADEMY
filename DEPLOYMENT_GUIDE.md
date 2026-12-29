# Hướng Dẫn Triển Khai App Lên VPS (Domain: tuananhtinhoc.info.vn)

Tài liệu này hướng dẫn chi tiết các bước đẩy mã nguồn lên GitHub và triển khai tự động trên máy chủ Ubuntu/Debian (IP: `<IP_VPS>`) cho tên miền **tuananhtinhoc.info.vn**.

---

## BƯỚC 1: Đẩy mã nguồn từ máy local/GitHub sang Repository của bạn

Trường hợp bạn tải mã nguồn từ AI Studio dưới dạng ZIP hoặc đẩy qua Git:

```bash
# Khởi tạo git và push lên GitHub (thay <your-username>)
git init
git add .
git commit -m "Deploy TA TECH Academy full source code"
git branch -M main
git remote add origin https://github.com/<your-username>/tuananhtinhoc-academy.git
git push -u origin main
```

*(Mẹo: Bạn cũng có thể bấm nút **Export to GitHub** hoặc **Download ZIP** trong Menu Settings của AI Studio để tải về máy trước).*

---

## BƯỚC 2: SSH vào VPS & Pull Mã Nguồn

Mở Terminal trên máy tính của bạn và SSH vào máy chủ:

```bash
ssh root@<IP_VPS>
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

Điền các thông số bắt buộc (server sẽ thoát nếu thiếu JWT_SECRET hoặc AUTH_SALT khi NODE_ENV=production):
- `JWT_SECRET`: chuỗi ngẫu nhiên từ 32 ký tự trở lên (ví dụ: `openssl rand -hex 32`).
- `AUTH_SALT`: chuỗi ngẫu nhiên từ 16 ký tự trở lên (ví dụ: `openssl rand -hex 16`).
- `ADMIN_PASSWORD`: mật khẩu admin lần đầu. Chỉ dùng để tạo tài khoản admin khi `data/users.json` chưa tồn tại. Đăng nhập xong thì đổi mật khẩu và xóa dòng này.
- `GEMINI_API_KEY`: khóa API Google Gemini của bạn.
- `DATABASE_URL`: chuỗi kết nối PostgreSQL, dạng `postgresql://<user>:<mat_khau>@localhost:5432/<ten_db>?schema=public`.

*(Mẹo: Nếu bạn muốn cài PostgreSQL trực tiếp trên Ubuntu VPS, chỉ cần chạy lệnh sau trong 1 phút):*
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib -y
sudo -u postgres psql -c "CREATE DATABASE tuananhtinhoc_db;"
sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD '<MAT_KHAU_MANH>';"
```
*(Nếu bạn chưa cài PostgreSQL ngay, hệ thống sẽ tự động lưu dữ liệu vào `data/leads.json` nên tuyệt đối không bị gián đoạn hay mất dữ liệu đăng ký).*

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

    # Học viên nộp tối đa 5 file x 10 MB (thiếu dòng này Nginx chặn file > 1 MB)
    client_max_body_size 55m;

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

Đảm bảo tên miền **tuananhtinhoc.info.vn** đã trỏ bản ghi **A record** về IP `<IP_VPS>` trên nhà cung cấp tên miền của bạn, sau đó chạy:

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

---

## Vận hành khu học viên (LMS)

- **Sao lưu mỗi ngày toàn bộ thư mục `data/`** (tài khoản, lớp, bài nộp, điểm và `data/uploads/`). Thư mục này không nằm trong git; mất là không khôi phục được.
- **Không đổi `AUTH_SALT`** trên máy đang chạy: tài khoản tạo theo kiểu cũ sẽ không đăng nhập được.
- Chỉ chạy 1 tiến trình PM2 (`instances: 1`), vì dữ liệu lưu bằng file.
- Sau lần cập nhật có LMS, mọi người phải đăng nhập lại một lần.

### Chứng nhận PDF

- Vào `/quan-tri` → **Lớp học** → chọn lớp → **Chứng nhận**, chọn file PDF cho từng học viên (tối đa 5 MB). Học viên tải trong lớp của mình.
- File nằm ở `data/uploads/`, danh sách ở `data/lms/certificates.json`, có sẵn trong bản sao lưu `data/`.
- `scripts/migrate-codex-sqlite.ts --apply` chép luôn chứng nhận đã cấp ở bản cũ.

### Mở lớp và giữ chỗ

- Vào `/quan-tri` → **Lớp mở** để mở, sửa, đóng lớp và xem người giữ chỗ. Chỉ tài khoản quản trị thấy mục này.
- **Ngay sau khi deploy, vào mục này kiểm tra số chỗ.** Lần đầu web lấy các đợt sắp tới ghi sẵn trong mã, mỗi lớp 5 chỗ trống. Ai đã đăng ký qua Zalo thì thêm vào lớp để số chỗ trên trang chủ đúng.
- Có người đang chờ thì chỗ trống dành cho họ: bấm "Cho giữ chỗ" để chuyển lên.
- "Đã xếp lớp" chỉ đánh dấu. Tài khoản học viên và lớp học vẫn tạo ở mục "Học viên" và "Lớp học".
- Dữ liệu nằm ở `data/lms/openings.json`, có sẵn trong bản sao lưu `data/`.

### Triển khai từ máy của thầy

`deploy_vps.js` dùng lệnh `ssh` có sẵn trong Windows 10/11, gửi `deploy-server.sh` của bản đang mở lên VPS rồi chạy. Mở PowerShell trong thư mục dự án:

```powershell
$env:VPS_HOST="<IP_VPS>"; $env:VPS_USER="<user_ssh>"
node deploy_vps.js
```

| Biến | Mặc định | Ghi chú |
|---|---|---|
| `VPS_HOST`, `VPS_USER` | (bắt buộc) | |
| `VPS_SSH_KEY_PATH` | trống | Trống thì `ssh` dùng key mặc định hoặc hỏi mật khẩu trên màn hình |
| `VPS_SSH_PORT` | `22` | |
| `VPS_APP_DIR` | `/var/www/TA-TECH-ACADEMY` | Thư mục dự án trên VPS |
| `VPS_DEPLOY_BRANCH` | `main` | `vps-live` để quay lại bản cũ |

Script tự làm theo thứ tự:

1. Kiểm tra trước, chưa đổi gì: Node từ 22.5, `.env` đủ `JWT_SECRET` và `AUTH_SALT`, không có file mã nguồn bị sửa tay. Thiếu thì dừng, web vẫn chạy.
2. Dừng web vài giây, sao lưu `data/`, `.env`, `dist/` vào `~/ta-academy-backups/<thời gian>/`.
3. Chuyển nhánh và giữ nguyên `data/`, kể cả khi nhánh cũ có lưu `data/*.json` trong git.
4. Cài thư viện, build. Lỗi thì trả lại `dist/` cũ.
5. Khởi động lại PM2 và kiểm tra `/api/health`.

Bản sao lưu nằm cùng VPS và chứa mật khẩu trong `.env`. Thỉnh thoảng chép một bản ra ngoài rồi xóa bản cũ cho đỡ đầy đĩa.

### Nâng cấp lên bản có LMS (làm 1 lần, cho VPS đang chạy nhánh `vps-live`)

1. Trên VPS, thêm vào `.env` nếu chưa có: `JWT_SECRET` (từ 32 ký tự) và `AUTH_SALT` (từ 16 ký tự). **Đã có `AUTH_SALT` thì giữ nguyên.** Nên đặt `ADMIN_PASSWORD`: nếu chưa có tài khoản admin nào, bản mới chỉ tạo admin khi có biến này. Muốn nhận email thì điền đủ `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `NOTIFICATION_RECEIVER_EMAIL`.
2. Trên GitHub, merge pull request vào `main`.
3. Trên máy của thầy, lấy `main` mới rồi deploy (đặt `VPS_HOST`, `VPS_USER` như mục trên):

```powershell
git switch main; git pull
```

```powershell
node deploy_vps.js
```

4. Trên VPS, trong thư mục dự án, chạy thử việc chuyển dữ liệu từ `academy.sqlite`. Lệnh này chỉ in số liệu:

```bash
npx tsx scripts/migrate-codex-sqlite.ts
```

5. Số liệu đúng thì chuyển thật:

```bash
pm2 stop tuananhtinhoc-academy && npx tsx scripts/migrate-codex-sqlite.ts --apply; pm2 start tuananhtinhoc-academy
```

6. Đăng nhập thử `/quan-tri`, rồi một học viên cũ ở `/hoc-vien` bằng mật khẩu cũ. Nếu **admin không đăng nhập được** (bản cũ có thể đã băm mật khẩu bằng salt mặc định), đặt lại mật khẩu:

```bash
pm2 stop tuananhtinhoc-academy; npx tsx scripts/reset-admin-password.ts; pm2 start tuananhtinhoc-academy
```

7. Gửi thử một đăng ký, xem `pm2 logs tuananhtinhoc-academy --lines 30` có dòng `[EMAIL]` không.

### Quay lại bản cũ

```powershell
$env:VPS_DEPLOY_BRANCH="vps-live"; node deploy_vps.js; Remove-Item Env:VPS_DEPLOY_BRANCH
```

`academy.sqlite` không bị sửa nên học viên cũ vẫn đăng nhập được. Lớp, bài nộp tạo trên bản mới không hiện ở bản cũ nhưng vẫn còn trong `data/lms/`. Nếu admin không vào được bản cũ, chép lại `users.json` từ bản sao lưu làm trước khi nâng cấp.

Production giờ chỉ nghe ở `127.0.0.1` sau Nginx. Cần mở ra ngoài (ví dụ chạy trong Docker) thì đặt `HOST=0.0.0.0` trong `.env`.
