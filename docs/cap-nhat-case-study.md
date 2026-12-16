# Cập nhật case study "Worse and Worse"

Mọi thay đổi nằm trong **một file**: `src/content/case-studies/worse-and-worse.ts`. Không sửa component.

## 0. Trước khi đăng lần đầu (bắt buộc)
1. Có đồng ý của phụ huynh (tin nhắn/văn bản) cho: tên game, bút danh, ảnh tranh, video màn hình. Lưu bằng chứng **ngoài repo**.
2. Đặt `penName` (nếu phụ huynh đồng ý) và đổi `published: true`.
3. Không đăng: tên thật, ảnh khuôn mặt, trường/lớp cụ thể, giọng nói, các trang sổ có nội dung nhạy cảm (chỉ cắt vùng an toàn: nhân vật, phác thảo giao diện, tranh nhóm).
4. Rút lại đồng ý → đổi `published: false`. Trang tự hiện "Case study đang tạm ẩn" kèm link khóa học, tự bỏ khỏi `sitemap.xml` và thêm `noindex`.

## 1. Thêm ảnh/video
1. Xuất WebP ≤ 200 KB (ảnh), đặt vào `public/case-study/worse-and-worse/`, tên không dấu, ví dụ `moc-1-fish-di-phong.webp`.
2. Khai báo trong mảng `media` của mốc (hoặc mục nhật ký):
   ```ts
   { kind: 'image', src: '/case-study/worse-and-worse/moc-1-fish-di-phong.webp',
     alt: 'Nhân vật Fish đi trong phòng ngủ vẽ chì', caption: 'Mốc 1', width: 1280, height: 720,
     consentConfirmed: true }
   ```
   `consentConfirmed: true` chỉ ghi khi đã có đồng ý. Thiếu hoặc `false` thì build/test lỗi.
3. Bản chơi thử (từ Mốc 2): xuất Godot 4 Web **tắt Thread Support**, đặt vào `public/case-study/worse-and-worse/demo/`, thêm media `kind: 'demo'`, `src: '/case-study/worse-and-worse/demo/index.html'`. Test sẽ báo lỗi nếu file không tồn tại.

## 1b. Chèn video dạy thử hoặc sản phẩm demo
- **Video dạy thử (hiện ở trang khóa học, mục "Xem con học", và trong Góc khám phá):** thêm vào `TRIAL_MEDIA` trong `src/content/game-course.ts`.
  - File mp4 đặt trong `public/case-study/worse-and-worse/`: `{ kind: 'video', src: '/case-study/worse-and-worse/hoc-thu.mp4', alt: '…', consentConfirmed: true }`.
  - Hoặc YouTube (chỉ link dạng `https://www.youtube-nocookie.com/embed/ID`): `{ kind: 'video', src: 'https://www.youtube-nocookie.com/embed/ID', alt: '…', consentConfirmed: true }`.
  - `TRIAL_MEDIA` rỗng thì mục tự ẩn, không để khung trống.
- **Sản phẩm demo chơi thử:** theo mục 1.3 ở trên (media `kind: 'demo'` của mốc 2 trở đi).
- Video có học sinh: bắt buộc đã có đồng ý của phụ huynh (xem mục 0).

## 2. Đổi trạng thái mốc
- `status: 'dang-lam'` khi bắt đầu mốc.
- `status: 'hoan-thanh'` bắt buộc kèm `doneDate: 'YYYY-MM-DD'`.
- `note`: chỉ ghi điều có thật (bạn gặp khó gì, vượt qua thế nào).
- Mốc `chua-bat-dau` không được có media.
- % tiến độ = số mốc hoàn thành / tổng mốc (làm tròn xuống), tự tính.

## 3. Thêm mục nhật ký
Thêm một object vào `journal` (thứ tự tùy ý, trang tự xếp mới nhất lên đầu). Ngày dạng `YYYY-MM-DD`. "Cập nhật lần cuối" lấy từ mục mới nhất.

## 4. Kiểm tra và deploy
```bash
npm run check
npx tsx scripts/check-content.ts
npm run build
```
Sau đó deploy như `DEPLOYMENT_GUIDE.md`.

Xem trước khi chưa published: chạy `npm run dev` rồi mở `/case-study/worse-and-worse?preview=1` (chỉ hoạt động ở dev).
