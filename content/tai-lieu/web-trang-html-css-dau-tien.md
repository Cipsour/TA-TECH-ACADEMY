Trong khoảng một tiếng, em sẽ làm ra một trang giới thiệu bản thân: có tên, sở thích, bảng thời khóa biểu, nút liên hệ, và xem đẹp trên cả điện thoại. Chỉ cần trình duyệt và một chỗ gõ chữ. Thầy khuyên dùng VS Code; máy yếu thì Notepad cũng được.

## Bước 1: tạo file

Tạo thư mục `trang-cua-em`. Trong đó tạo file `index.html` với nội dung sau, lưu lại rồi nhấp đúp để mở bằng trình duyệt.

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Trang của Minh</title>
</head>
<body>
  <h1>Chào, mình là Minh</h1>
  <p>Mình học lớp 8 và đang tập làm web.</p>
</body>
</html>
```

Em sẽ thấy một dòng chữ to và một dòng chữ nhỏ trên nền trắng.

HTML gồm các **thẻ**. Phần lớn thẻ có mở và đóng: `<p>` bắt đầu đoạn văn, `</p>` kết thúc. Thẻ nằm trong thẻ khác như hộp nhỏ nằm trong hộp to.

- `<head>` chứa thông tin về trang, người xem không thấy trực tiếp. Dòng `charset="UTF-8"` giúp tiếng Việt không bị lỗi chữ. Dòng `viewport` giúp trang vừa với màn hình điện thoại.
- `<body>` là phần hiện ra.

## Bước 2: thêm nội dung

Thay toàn bộ phần `<body>` bằng đoạn này:

```html
<body>
  <header>
    <h1>Chào, mình là Minh</h1>
    <p>Học sinh lớp 8, thích robot và bóng rổ.</p>
  </header>

  <main>
    <section class="the">
      <h2>Mình thích</h2>
      <ul>
        <li>Lắp mạch Arduino</li>
        <li>Chơi bóng rổ chiều thứ Bảy</li>
        <li>Đọc truyện trinh thám</li>
      </ul>
    </section>

    <section class="the">
      <h2>Lịch học thêm</h2>
      <table>
        <tr><th>Thứ</th><th>Môn</th></tr>
        <tr><td>Ba</td><td>Toán</td></tr>
        <tr><td>Bảy</td><td>Lập trình</td></tr>
      </table>
    </section>

    <a class="nut" href="mailto:minh@example.com">Gửi thư cho mình</a>
  </main>
</body>
```

Tải lại trang (phím F5). Nội dung đủ rồi nhưng trông còn thô. Đúng thôi, HTML chỉ lo **nội dung là gì**: đâu là tiêu đề, đâu là danh sách. Chuyện đẹp xấu là việc của CSS.

Vài thẻ cần nhớ:

| Thẻ | Nghĩa |
| --- | --- |
| `h1` tới `h6` | tiêu đề, `h1` là lớn nhất, mỗi trang nên có một |
| `p` | đoạn văn |
| `ul`, `li` | danh sách gạch đầu dòng và từng dòng |
| `a href="..."` | đường liên kết |
| `img src="..." alt="..."` | ảnh; `alt` mô tả ảnh cho người không nhìn thấy |
| `table`, `tr`, `th`, `td` | bảng, hàng, ô tiêu đề, ô thường |

## Bước 3: tô đẹp bằng CSS

Tạo thêm file `style.css` cùng thư mục. Nối nó vào trang bằng một dòng đặt trong `<head>`:

```html
<link rel="stylesheet" href="style.css">
```

Rồi viết vào `style.css`:

```css
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: #1f2937;
  background: #f3f4f6;
}

header {
  padding: 40px 20px;
  text-align: center;
  color: white;
  background: #1d4ed8;
}

main {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.the {
  padding: 20px;
  margin-bottom: 20px;
  background: white;
  border-radius: 12px;
}

.nut {
  display: inline-block;
  padding: 12px 20px;
  color: white;
  text-decoration: none;
  background: #1d4ed8;
  border-radius: 8px;
}

.nut:hover {
  background: #1e3a8a;
}
```

Mỗi luật CSS có dạng: **chọn ai**, rồi **đổi thuộc tính gì**.

- `header` chọn thẻ `<header>`.
- `.the` có dấu chấm, chọn mọi thẻ có `class="the"`. Hai khối cùng class nên cùng đẹp một lượt.
- `.nut:hover` chỉ áp dụng khi đưa chuột lên nút.

### Mô hình hộp

Mọi thẻ là một cái hộp. Từ trong ra ngoài: nội dung, `padding` (khoảng đệm bên trong), `border` (viền), `margin` (khoảng cách với hộp khác). Muốn chữ đừng dính sát mép khung thì tăng `padding`. Muốn hai khung tách xa nhau thì tăng `margin`.

Cách nhìn thấy tận mắt: bấm chuột phải vào khung, chọn **Kiểm tra** (Inspect). Trình duyệt tô màu từng lớp hộp. Em còn sửa thử số ngay ở đó được, tải lại trang là mất.

## Bước 4: xếp hai khung cạnh nhau

Bọc hai `<section>` trong `<div class="hang">...</div>`, rồi thêm vào cuối `style.css`:

```css
.hang {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

@media (max-width: 600px) {
  .hang {
    grid-template-columns: 1fr;
  }
}
```

`1fr 1fr` là chia hai cột bằng nhau. Đoạn `@media` nói: màn hình hẹp từ 600px trở xuống thì còn một cột. Kéo nhỏ cửa sổ trình duyệt lại để xem hai khung tự xếp chồng.

## Lỗi hay gặp

- **Sửa mà không thấy đổi.** Chưa lưu file (dấu chấm tròn trên tab của VS Code), hoặc chưa tải lại trang.
- **CSS không ăn chút nào.** Sai tên file ở `href`, hoặc `style.css` nằm khác thư mục. Mở tab Console trong công cụ Kiểm tra, thường có dòng báo không tìm thấy file.
- **Quên dấu chấm trước tên class.** Viết `the { }` là đi tìm thẻ `<the>`, không có thẻ đó nên không có gì xảy ra.
- **Thiếu dấu chấm phẩy hoặc ngoặc `}`.** Mọi luật phía sau có thể bị bỏ qua. Thấy "từ đây trở xuống hỏng hết" thì tìm chỗ thiếu ngay phía trên.
- **Ảnh không hiện.** Tên `Anh.JPG` và `anh.jpg` là hai file khác nhau khi đưa lên mạng. Đặt tên không dấu, chữ thường, không cách.
- **File tên `index.html.txt`.** Windows giấu đuôi file. Bật hiện đuôi file trong File Explorer để kiểm tra.

## Bài tập

1. Đổi nội dung thành của chính em. Đổi màu xanh `#1d4ed8` thành màu khác em thích.
2. Thêm một ảnh vào phần đầu trang, hiện hình tròn, rộng 120px.
3. Thêm khung thứ ba "Sản phẩm của mình". Trên màn hình rộng, ba khung nằm trên một hàng.
4. Tô nền xám nhạt cho hàng tiêu đề của bảng, kẻ đường mảnh dưới mỗi hàng, bảng rộng hết khung.
5. Tạo trang thứ hai `san-pham.html` dùng chung `style.css`, có thanh liên kết qua lại giữa hai trang.

### Đáp án

**Bài 2.** Đặt ảnh `avatar.jpg` cùng thư mục.

```html
<img class="avatar" src="avatar.jpg" alt="Ảnh của Minh">
```

```css
.avatar {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 50%;
}
```

`object-fit: cover` giữ cho mặt không bị méo khi ảnh gốc là hình chữ nhật.

**Bài 3.** Thêm một `<section class="the">` nữa vào trong `.hang` và sửa `grid-template-columns: 1fr 1fr 1fr;`. Phần `@media` giữ nguyên.

**Bài 4.**

```css
table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  padding: 8px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

th {
  background: #f3f4f6;
}
```

**Bài 5.** Cả hai trang đều có đoạn này ở đầu `<body>`, và đều có dòng `<link rel="stylesheet" href="style.css">`.

```html
<nav>
  <a href="index.html">Trang chủ</a>
  <a href="san-pham.html">Sản phẩm</a>
</nav>
```

Trước khi đưa trang lên mạng, em đừng ghi số điện thoại, địa chỉ nhà hay tên trường. Trang web ai cũng xem được.
