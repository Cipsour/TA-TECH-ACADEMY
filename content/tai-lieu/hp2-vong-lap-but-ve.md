Cho nhân vật cầm bút rồi đi, nó sẽ để lại nét vẽ. Chỉ vài khối lệnh lặp lại là có một hoa văn mà vẽ tay rất lâu mới xong. Bài này giúp em rút gọn lệnh bằng vòng lặp và tính đúng góc quay. Tài liệu đi kèm buổi 15 của học phần 2.

## Lấy hộp bút ra

Bấm nút **Thêm phần mở rộng** ở góc dưới bên trái, chọn **Bút vẽ**. Các khối cần dùng:

| Khối | Việc |
| --- | --- |
| `Xóa tất cả` | Lau sạch sân khấu |
| `đặt bút` | Hạ bút xuống, từ giờ đi là có nét |
| `nhấc bút` | Nhấc bút lên, đi không để lại nét |
| `chọn bút màu […]` | Chọn màu |
| `đặt kích thước bút vẽ bằng 3` | Nét dày hay mảnh |

Lần nào vẽ cũng nên mở đầu bằng năm việc: lau sạch, nhấc bút, đi tới chỗ bắt đầu, đặt hướng, hạ bút.

## Từ chép lại thành lặp lại

Vẽ ngũ giác đều (5 cạnh) theo cách dài:

```text
di chuyển 80 bước
xoay phải 72 độ
di chuyển 80 bước
xoay phải 72 độ
... chép thêm 3 lần nữa
```

Hai dòng giống nhau xuất hiện 5 lần. Dùng vòng lặp:

```text
Khi bấm vào cờ xanh
Xóa tất cả
nhấc bút
đi tới điểm x: -40 y: 60
đặt hướng bằng 90
đặt bút
lặp lại 5
    di chuyển 80 bước
    xoay phải 72 độ
nhấc bút
```

Trên màn hình, khối xoay ghi là "xoay ↻ 72 độ". Mũi tên ↻ là xoay phải, ↺ là xoay trái.

## Vì sao là 72 độ

Đi hết một vòng quanh hình rồi về chỗ cũ, nhân vật đã quay tròn đúng **360 độ**. Có 5 góc bằng nhau, vậy mỗi góc quay 360 : 5 = 72 độ.

**Góc quay = 360 : số cạnh**

| Hình đều | Số lần lặp | Góc quay |
| --- | --- | --- |
| Ngũ giác | 5 | 72 |
| Bát giác | 8 | 45 |
| 10 cạnh | 10 | 36 |
| 36 cạnh | 36 | 10 |

Hình 36 cạnh nhìn gần như hình tròn. Nhiều cạnh thì mỗi cạnh phải ngắn lại. Nếu không, hình to vượt ra ngoài sân khấu.

Lưu ý: đây là góc nhân vật **quay**, không phải góc bên trong hình. Góc trong của ngũ giác đều là 180 − 72 = 108 độ.

## Ngôi sao 5 cánh

```text
lặp lại 5
    di chuyển 150 bước
    xoay phải 144 độ
```

Vẽ ngôi sao, nhân vật quay tròn **hai** vòng mới về chỗ cũ: 720 : 5 = 144.

## Vòng lặp trong vòng lặp

Vẽ 8 ngũ giác, mỗi cái xoay lệch đi một chút:

```text
Khi bấm vào cờ xanh
Xóa tất cả
nhấc bút
đi tới điểm x: 0 y: 0
đặt hướng bằng 90
đặt bút
lặp lại 8
    lặp lại 5
        di chuyển 60 bước
        xoay phải 72 độ
    xoay phải 45 độ
nhấc bút
```

- Vòng **trong** vẽ một ngũ giác.
- Vòng **ngoài** nói vẽ mấy cái, và xoay bao nhiêu trước khi vẽ cái tiếp theo.
- Muốn 8 cái trải đều quanh tâm thì mỗi lần xoay 360 : 8 = 45 độ.

Khối `di chuyển` chạy tất cả 8 × 5 = 40 lần.

### Vẽ thành hàng

Muốn đặt các hình cạnh nhau thì ở vòng ngoài, em nhấc bút, đi sang chỗ mới, rồi hạ bút:

```text
Khi bấm vào cờ xanh
Xóa tất cả
nhấc bút
đi tới điểm x: -200 y: 0
đặt hướng bằng 90
lặp lại 4
    đặt bút
    lặp lại 8
        di chuyển 25 bước
        xoay phải 45 độ
    nhấc bút
    thay đổi x một lượng 100
```

## Lỗi hay gặp

- **Hình không khép kín.** Số lần lặp nhân góc quay phải là 360 (ngôi sao là 720).
- **Có nét thừa từ hình cũ sang hình mới.** Quên nhấc bút trước khi di chuyển.
- **Lần chạy sau hình bị nghiêng.** Quên đặt lại hướng bằng 90 lúc bắt đầu.
- **Hình méo ở mép.** Nhân vật chạm mép sân khấu nên không đi tiếp được. Giảm số bước.
- **Vẽ chậm.** Giữ phím Shift rồi bấm cờ xanh để bật chế độ tăng tốc.

## Bài tập

1. Vẽ hình 9 cạnh đều thì lặp mấy lần, quay bao nhiêu độ?
2. Đoạn lệnh lặp 6 lần, mỗi lần quay 50 độ. Hình có khép kín không?
3. Vòng ngoài lặp 12, vòng trong lặp 4. Khối nằm trong vòng trong chạy mấy lần?
4. Vẽ cầu thang 5 bậc đi lên, mỗi bậc rộng 30 và cao 20.
5. Muốn xoay 10 bát giác trải đều quanh tâm, vòng ngoài xoay bao nhiêu độ mỗi lần?

### Đáp án

1. Lặp 9 lần, quay 40 độ.
2. Không. 6 × 50 = 300, còn thiếu 60 độ. Lặp 6 lần thì phải quay 60 độ.
3. 12 × 4 = 48 lần.
4. Mỗi bậc gồm một nét lên và một nét ngang:

```text
Khi bấm vào cờ xanh
Xóa tất cả
nhấc bút
đi tới điểm x: -100 y: -60
đặt bút
lặp lại 5
    thay đổi y một lượng 20
    thay đổi x một lượng 30
nhấc bút
```

Nhân vật dừng ở x = 50, y = 40.

5. 360 : 10 = 36 độ.

## Tự kiểm tra

- [ ] Em tính được góc quay cho hình có số cạnh bất kỳ.
- [ ] Em chỉ ra được vòng nào vẽ hình, vòng nào xếp hình.
- [ ] Hình của em vẽ lại giống hệt khi bấm cờ lần nữa.

Bài tiếp: [Phát tin và chuyển cảnh](/tai-lieu/hp2-phat-tin-chuyen-canh).
