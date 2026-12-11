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

*(Nâng cấp phiên bản sau này: chạy `./deploy-server.sh` hoặc `node deploy_vps.js` từ máy local – không `git pull` tay để tránh mất dữ liệu `data/`).*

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

### 1. Dữ liệu được tự sao lưu & khôi phục khi deploy

Commit gỡ 2 file khỏi git khiến `git pull` **xoá** `data/users.json`, `data/leads.json` trên VPS. `deploy-server.sh` (bản mới) đã xử lý tự động: sao lưu `data/*.json` vào `~/backup-data/<thời-gian>/` (giữ 30 bản) → pull → khôi phục.

**Lần deploy đầu tiên** sau bản cập nhật này, VPS vẫn còn `deploy-server.sh` cũ (không sao lưu) → **không** chạy `git pull` hay `./deploy-server.sh` trực tiếp. Dùng 1 trong 2 cách:

```bash
# Cách A – từ máy local (khuyên dùng, xem mục "Deploy 1 lệnh" bên dưới)
node deploy_vps.js

# Cách B – trên VPS: chạy bản script mới nhất lấy thẳng từ GitHub
cd /var/www/tuananhtinhoc-academy
git fetch origin main && git show origin/main:deploy-server.sh > /tmp/deploy.sh && APP_DIR=$PWD bash /tmp/deploy.sh
```

Từ lần sau chạy `./deploy-server.sh` hoặc `node deploy_vps.js` như bình thường.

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

(Tuỳ chọn) Xoá hẳn secret khỏi lịch sử git: xem mục "Xoá secret khỏi lịch sử git" ở BƯỚC 4. Đổi mật khẩu vẫn là bước bắt buộc kể cả khi đã xoá lịch sử.

---

## BƯỚC 4: Chạy Tự Động Build & Khởi Chạy Server (Port 3000)

Cấp quyền thực thi và chạy script tự động đã tạo sẵn:

```bash
chmod +x deploy-server.sh
./deploy-server.sh
```

Script sẽ tự động (dừng ngay nếu bước nào lỗi):
1. Sao lưu `data/*.json` vào `~/backup-data/<thời-gian>/`
2. `git pull --ff-only` và khôi phục file dữ liệu
3. Tạo `.env` từ mẫu nếu chưa có; **tự sinh `JWT_SECRET`** nếu thiếu; `chmod 600 .env`
4. `npm ci`, `prisma generate` (+ `prisma db push` nếu có `DATABASE_URL`)
5. `npm run build`
6. PM2 `startOrReload` (mặc định **1 instance**, đặt `PM2_INSTANCES=2` trong `.env` chỉ khi đã dùng PostgreSQL)
7. Health check `/api/health`; cảnh báo nếu còn tài khoản dùng mật khẩu mặc định đã lộ

### Deploy 1 lệnh từ máy local (Windows PowerShell / macOS / Linux)

`deploy_vps.js` dùng **SSH key** (không còn mật khẩu trong code). Thiết lập 1 lần:

```powershell
ssh-keygen -t ed25519 -f $HOME\.ssh\ta_vps
type $HOME\.ssh\ta_vps.pub | ssh root@14.225.46.204 "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
```

Sau đó mỗi lần deploy: `node deploy_vps.js`. Tuỳ chỉnh qua biến môi trường `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_APP_DIR`, `DEPLOY_BRANCH`.

Khi đăng nhập bằng key đã chạy được, **tắt đăng nhập SSH bằng mật khẩu** trên VPS:

```bash
sudo sed -i 's/^#\?PasswordAuthentication .*/PasswordAuthentication no/; s/^#\?PermitRootLogin .*/PermitRootLogin prohibit-password/' /etc/ssh/sshd_config
sudo sshd -t && sudo systemctl reload ssh
```

### Kiểm tra tự động (CI)

Mỗi lần push/PR, GitHub Actions (`.github/workflows/ci.yml`) chạy: typecheck, `npm test`, build, `npm audit`, chặn commit `data/*.json`, và gitleaks quét secret trong commit mới (`.gitleaks.toml`). Chạy local: `npm run lint && npm test`.

### Xoá secret khỏi lịch sử git (tuỳ chọn, ghi đè lịch sử)

```bash
pip install git-filter-repo
bash scripts/purge-secrets-from-history.sh https://github.com/cipsour/ta-tech-academy.git          # kiểm tra, chưa push
bash scripts/purge-secrets-from-history.sh https://github.com/cipsour/ta-tech-academy.git --push   # ghi đè GitHub
```
Sau `--push`: clone lại repo ở mọi máy; trên VPS chạy `git fetch origin && git reset --hard origin/main` (dữ liệu `data/*.json` và `.env` không bị ảnh hưởng vì không nằm trong git).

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
