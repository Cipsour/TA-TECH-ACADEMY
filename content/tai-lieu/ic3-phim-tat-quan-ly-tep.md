"Thầy ơi, em lưu bài rồi mà tìm không thấy." Bài không mất, chỉ là em chưa biết nó nằm ở đâu. Sau bài này, em lưu đâu tìm thấy đó, đặt tên sao cho tìm được sau ba tháng, và dùng khoảng hai mươi phím tắt để đỡ phải rê chuột. Bài viết cho Windows, cuối phần phím tắt có ghi chú cho máy Mac.

## Tệp, thư mục và đường dẫn

- **Tệp (file)** là một món đồ: một bài Word, một tấm ảnh.
- **Thư mục (folder)** là cái ngăn đựng, trong ngăn có thể có ngăn nhỏ hơn.
- **Đường dẫn (path)** là địa chỉ đầy đủ của món đồ:

```text
C:\Users\Minh\Documents\Lop7\Tin\bai-03-bang-diem.xlsx
```

Đọc từ trái sang: ổ C, thư mục người dùng Minh, Documents, Lop7, Tin, rồi tới tệp. Phần sau dấu chấm cuối cùng là **đuôi tệp**, cho biết loại:

| Đuôi | Loại | Mở bằng |
|---|---|---|
| `.docx` | Văn bản | Word |
| `.xlsx` | Bảng tính | Excel |
| `.pptx` | Trình chiếu | PowerPoint |
| `.pdf` | Tài liệu để xem, in | Trình duyệt, trình đọc PDF |
| `.jpg`, `.png` | Ảnh | Photos |
| `.mp3`, `.mp4` | Âm thanh, video | Trình phát nhạc, phim |
| `.zip` | Gói nén nhiều tệp | Bấm chuột phải → Extract All |
| `.exe` | Chương trình | Chạy khi bấm, nên chỉ mở nếu biết rõ nguồn |

Windows thường giấu đuôi tệp. Bật lên bằng cách mở File Explorer, vào **View → Show → File name extensions**. Nhờ vậy em phát hiện được thứ như `anh-lop.jpg.exe`, một chương trình giả làm ảnh.

## Dựng cây thư mục cho năm học

Mở File Explorer bằng **Windows + E**, vào Documents rồi tạo (tạo thư mục mới bằng **Ctrl + Shift + N**):

```text
Nam-hoc-2026-2027
├── Toan
├── Van
├── Tin
│   ├── Bai-tap
│   ├── Du-an
│   └── Tai-lieu
└── Anh
```

Ba tầng là đủ. Sâu hơn thì chính em cũng ngại mở.

**Đặt tên tệp theo khuôn:** ngày – môn hoặc việc – nội dung – phiên bản.

```text
2026-12-23_tin_bang-diem_v2.xlsx
```

Viết ngày theo thứ tự năm-tháng-ngày thì sắp theo tên cũng chính là sắp theo thời gian. Nếu viết `23-12-2026`, tệp ngày 05-01-2027 sẽ đứng trước tệp ngày 23-12-2026.

Windows không cho dùng các ký tự `\ / : * ? " < > |` trong tên. Tránh các tên kiểu `bai moi`, `bai moi 2`, `bai moi cuoi cung`. Ba tuần sau em không phân biệt nổi.

## Save khác Save As thế nào?

- **Ctrl + S** ghi đè lên đúng tệp đang mở.
- **Save As (F12 trong Word, Excel, PowerPoint)** tạo một tệp mới với tên hoặc chỗ mới. Bản cũ vẫn còn.

Mở bài mẫu của thầy để làm thì việc đầu tiên là Save As, đặt tên mình. Quên bước này là mất bài mẫu.

Lưu xong mà không biết nằm đâu: trong Word, nhấn F12, hộp thoại hiện ra chỉ đúng thư mục hiện tại. Hoặc nhấn phím Windows và gõ một phần tên tệp.

## Phím tắt đáng học trước

Mỗi ngày học một nhóm và **cố tình** dùng, dù lúc đầu chậm hơn chuột.

**Ngày 1: sửa nội dung**

| Phím | Việc |
|---|---|
| Ctrl + C / X / V | Sao chép / cắt / dán |
| Ctrl + Z / Y | Hoàn tác / làm lại |
| Ctrl + A | Chọn tất cả |
| Ctrl + F | Tìm trong trang |
| Ctrl + S | Lưu |

**Ngày 2: di chuyển và chọn chữ**

| Phím | Việc |
|---|---|
| Ctrl + ← / → | Nhảy từng từ |
| Home / End | Về đầu / cuối dòng |
| Shift + phím mũi tên | Bôi đen từng ký tự |
| Ctrl + Shift + → | Bôi đen từng từ |

**Ngày 3: cửa sổ và tệp**

| Phím | Việc |
|---|---|
| Alt + Tab | Đổi giữa các chương trình |
| Windows + ← / → | Chia đôi màn hình |
| Windows + D | Về màn hình nền |
| Windows + Shift + S | Chụp một phần màn hình |
| Windows + L | Khóa máy khi rời chỗ |
| F2 | Đổi tên tệp đang chọn |
| Windows + V | Xem lại những thứ đã sao chép (lần đầu phải bấm bật) |

**Ngày 4: trình duyệt**

| Phím | Việc |
|---|---|
| Ctrl + T / W | Mở / đóng thẻ |
| Ctrl + Shift + T | Mở lại thẻ vừa đóng |
| Ctrl + L | Nhảy lên ô địa chỉ |
| Ctrl và dấu + / − | Phóng to / thu nhỏ |

Máy Mac: phần lớn phím Ctrl thay bằng **Command (⌘)**. Chụp một vùng màn hình là Shift + Command + 4.

## Xóa, khôi phục và sao lưu

Nhấn Delete thì tệp vào **Recycle Bin**, lấy lại được bằng chuột phải → Restore. **Shift + Delete** xóa thẳng, bỏ qua thùng rác. Tệp trên USB khi xóa thường cũng mất luôn. Cẩn thận hai trường hợp này.

Bài quan trọng nên có **ba bản ở hai loại nơi lưu, một bản ở xa máy**: một trên máy, một trên USB, một trên Google Drive hoặc OneDrive. Máy hỏng hay mất thì vẫn còn bản trên mạng.

Lưu ý với thư mục đồng bộ: xóa tệp ở máy thì bản trên mây cũng bị xóa theo. Đồng bộ giúp em mở bài ở nhiều nơi, nhưng nó không thay được một bản sao riêng. Lỡ xóa thì vào thùng rác của Drive tìm trước.

Rút USB: đóng tệp đang mở, bấm chuột phải biểu tượng USB → Eject rồi mới rút.

## Bài tập

1. Dựng cây thư mục như trên cho năm học của em. Chuyển ít nhất 10 tệp đang nằm lộn xộn ở Desktop hoặc Downloads vào đúng chỗ. Chụp màn hình trước và sau.
2. Đổi tên ba tệp này theo khuôn, biết cả ba làm ngày 15/11/2026: `bai van.docx` (bài văn tả mẹ), `bai van moi.docx` (bản sửa của bài đó), `untitled1.pptx` (thuyết trình Sử về Điện Biên Phủ).
3. Sắp ba tên sau theo thứ tự tên từ A tới Z, xem tên nào đúng thời gian: `05-01-2027`, `23-12-2026`, `30-11-2026`. Làm lại với cách viết năm trước.
4. Mở bài mẫu `mau-bang-diem.xlsx`, em sửa vài ô rồi nhấn Ctrl + S. Bài mẫu còn không? Đáng ra phải làm gì?
5. Không dùng chuột: mở File Explorer, vào Documents, tạo thư mục `Thu-nghiem`, đổi tên thành `Da-xong`, rồi xóa.

### Đáp án

1. Tự chấm: Desktop còn dưới 5 tệp, và em mở được bất kỳ bài nào trong 15 giây.
2. `2026-11-15_van_ta-me_v1.docx`, `2026-11-15_van_ta-me_v2.docx`, `2026-11-15_su_dien-bien-phu_v1.pptx`.
3. Xếp theo tên: `05-01-2027`, `23-12-2026`, `30-11-2026`, sai thời gian (đúng ra 30-11 trước tiên). Viết năm trước: `2026-11-30`, `2026-12-23`, `2027-01-05`, đúng thời gian.
4. Bản gốc đã bị ghi đè. Nếu chưa đóng tệp, nhấn Ctrl + Z nhiều lần rồi lưu lại. Lần sau nhấn F12 (Save As) trước khi sửa.
5. Windows + E, dùng Tab và mũi tên tới Documents, Enter để vào. Ctrl + Shift + N, gõ tên, Enter. Chọn thư mục, F2, gõ tên mới, Enter. Cuối cùng nhấn Delete.
