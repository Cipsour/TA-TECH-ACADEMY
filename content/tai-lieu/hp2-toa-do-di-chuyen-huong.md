Muốn nhân vật đứng đúng chỗ, em phải nói cho máy biết chỗ đó ở đâu. Scratch dùng hai con số: x và y. Bài này giúp em đặt nhân vật đúng vị trí, cho nó lướt đi, quay hướng và không bị lộn ngược. Tài liệu đi kèm buổi 11 và buổi 12 của học phần 2.

Mở scratch.mit.edu, bấm **Tạo**, rồi chọn Tiếng Việt ở biểu tượng quả địa cầu. Nếu dùng bản cài trên máy, nhớ lưu bằng **Tập tin → Lưu về máy tính**. File lưu ra có đuôi `.sb3`.

## Sân khấu là một tấm bản đồ

Điểm chính giữa là x = 0, y = 0.

| Muốn đi | Thay đổi | Giới hạn |
| --- | --- | --- |
| Sang phải | x tăng | tới 240 |
| Sang trái | x giảm | tới −240 |
| Lên trên | y tăng | tới 180 |
| Xuống dưới | y giảm | tới −180 |

Vậy sân khấu rộng 480 và cao 360. Mẹo nhớ: **x nằm ngang, y đứng thẳng**.

Muốn biết tọa độ một chỗ, em kéo nhân vật tới đó rồi nhìn hai ô x, y bên dưới sân khấu.

## Nhảy tới hay lướt tới

- `đi tới điểm x: … y: …` đưa nhân vật tới nơi **ngay lập tức**.
- `lướt trong … giây tới điểm x: … y: …` cho nhân vật trượt dần, mắt nhìn thấy đường đi.

Ví dụ: xe tải rời kho, tới chợ, rồi tới trường.

```text
Khi bấm vào cờ xanh
đi tới điểm x: -180 y: -100
lướt trong 2 giây tới điểm x: 0 y: 50
đợi 1 giây
lướt trong 1 giây tới điểm x: 180 y: 50
```

Khối đầu tiên đưa xe về chỗ xuất phát. Thiếu nó, lần chạy thứ hai xe sẽ bắt đầu từ trường.

## Hai cách di chuyển

| Khối | Đi theo đâu? |
| --- | --- |
| `thay đổi x một lượng 10` | Luôn sang phải, dù nhân vật đang quay mặt về đâu |
| `di chuyển 10 bước` | Đi theo hướng nhân vật đang quay |

Các hướng cần nhớ:

| Hướng | Số |
| --- | --- |
| Lên | 0 |
| Phải | 90 |
| Xuống | 180 |
| Trái | −90 |

Thử đoạn này và đoán trước xem nhân vật dừng ở đâu:

```text
Khi bấm vào cờ xanh
đi tới điểm x: 0 y: 0
đặt hướng bằng 0
di chuyển 100 bước
đặt hướng bằng 90
di chuyển 50 bước
```

Nhân vật lên 100 rồi sang phải 50, dừng ở x = 50, y = 100.

## Bật lại ở cạnh và kiểu xoay

Con ong bay qua bay lại:

```text
Khi bấm vào cờ xanh
đi tới điểm x: 0 y: 0
đặt hướng bằng 90
đặt kiểu xoay [trái - phải]
liên tục
    di chuyển 5 bước
    bật lại nếu chạm cạnh
```

Bỏ khối `đặt kiểu xoay`, ong quay đầu về bên trái thì **nằm ngửa bụng lên trời**. Vì Scratch xoay cả tấm hình đi nửa vòng.

| Kiểu xoay | Hình thay đổi thế nào | Hợp với |
| --- | --- | --- |
| xung quanh | Xoay đủ mọi góc | bánh xe, tên lửa |
| trái - phải | Chỉ lật sang trái hoặc phải | người, con vật nhìn ngang |
| không xoay | Hình giữ nguyên | quả bóng, đám mây |

Kiểu xoay chỉ đổi **hình nhìn thấy**. Nhân vật vẫn đi theo hướng thật của nó.

Muốn ong bay nhanh hơn, tăng số bước từ 5 lên 8. Muốn bay chéo, đặt hướng ban đầu là 60 thay vì 90.

## Lỗi hay gặp

- **Nhân vật bị lộn ngược.** Đặt kiểu xoay trái - phải.
- **Nhân vật đứng im một chỗ.** Thiếu vòng `liên tục`, nên chỉ nhích đúng một lần.
- **Lần chạy sau không giống lần trước.** Thiếu khối đặt vị trí và hướng ban đầu.
- **Nhầm x với y.** Muốn lên mà nhân vật chạy sang phải thì em đang đổi x.

## Bài tập

1. Điểm x = −200, y = 150 nằm ở góc nào của sân khấu?
2. Nhân vật ở x = 0, y = 0. Lần lượt chạy: thay đổi x một lượng 50, thay đổi y một lượng −30, thay đổi x một lượng −20. Nhân vật ở đâu?
3. Nhân vật ở x = 0, y = 0, hướng −90. Chạy `di chuyển 80 bước`. Nhân vật ở đâu?
4. Cho tên lửa đứng yên ở giữa đáy sân khấu 3 giây, rồi lướt lên đỉnh trong 2 giây.
5. Bạn Hoa muốn con mèo đi lên nên ghép `đặt kiểu xoay [không xoay]` rồi `di chuyển 10 bước`. Mèo vẫn đi sang phải. Vì sao?

### Đáp án

1. Góc trên bên trái: x âm là trái, y dương là trên.
2. x = 30, y = −30.
3. x = −80, y = 0. Hướng −90 là sang trái.
4. Một cách làm:

```text
Khi bấm vào cờ xanh
đi tới điểm x: 0 y: -140
đợi 3 giây
lướt trong 2 giây tới điểm x: 0 y: 140
```

5. Kiểu xoay chỉ đổi hình, không đổi hướng đi. Hoa cần `đặt hướng bằng 0` trước khi di chuyển, hoặc dùng `thay đổi y một lượng 10`.

## Tự kiểm tra

- [ ] Em chỉ được chỗ x = 100, y = −100 trên sân khấu mà không cần kéo thử.
- [ ] Em nói được khi nào dùng `di chuyển`, khi nào dùng `thay đổi x`.
- [ ] Bấm cờ xanh hai lần, nhân vật chạy giống hệt nhau.

Bài tiếp: [Trang phục và sự kiện](/tai-lieu/hp2-trang-phuc-su-kien).
