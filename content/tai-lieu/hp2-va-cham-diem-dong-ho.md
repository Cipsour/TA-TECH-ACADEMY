Một trò chơi cần ba thứ: biết khi nào **chạm**, biết **điểm** là bao nhiêu và biết khi nào **hết giờ**. Bài này ghép cả ba thành trò "Gà nhặt thóc": có 20 giây, nhặt thóc được điểm, giẫm vũng nước mất mạng. Tài liệu đi kèm buổi 17 và buổi 18 của học phần 2.

## Hỏi về va chạm

Nhóm **Cảm biến** có các câu hỏi đúng hoặc sai:

| Khối | Dùng khi |
| --- | --- |
| `đang chạm [Gà]?` | Hỏi về một nhân vật cụ thể |
| `đang chạm [cạnh]?` | Hỏi về mép sân khấu |
| `đang chạm màu […]?` | Hỏi về một vùng màu vẽ trên phông nền |

Với `đang chạm màu`, bấm vào ô màu rồi dùng ống hút lấy **đúng** màu trên sân khấu. Lấy gần giống thì không chạm được. Vẽ vùng đó bằng một màu trơn, không tô chuyển màu.

### Ghép điều kiện

| Muốn hỏi | Ghép |
| --- | --- |
| Chạm quà và đã đủ hơn 5 điểm | `<đang chạm [Quà]?> và <(Điểm) > 5>` |
| Chạm lửa hoặc chạm gai | `<đang chạm [Lửa]?> hoặc <đang chạm [Gai]?>` |
| Không chạm đất | `không phải <đang chạm [Đất]?>` |

## Biến và lúc đặt lại

Trong nhóm **Các biến số**, bấm **Tạo một biến**. Tạo `Điểm`, `Mạng`, `Thời gian`, đều chọn dùng cho tất cả nhân vật.

Hai khối dễ nhầm:

| Khối | Nếu Điểm đang là 7 |
| --- | --- |
| `đặt [Điểm] thành 1` | Điểm thành 1 |
| `thay đổi [Điểm] một lượng 1` | Điểm thành 8 |

Biến **giữ nguyên** giá trị từ ván trước. Vì vậy phải đặt lại khi bắt đầu.

## Trò Gà nhặt thóc

Chuẩn bị ba nhân vật: `Gà`, `Thóc`, `Vũng nước`. Đặt Vũng nước ở x = 120, y = −80. Tạo hai phông nền: `sân chơi` và `hết giờ`.

### Sân khấu: chuẩn bị, đếm ngược, kết thúc

```text
Khi bấm vào cờ xanh
đổi phông nền thành [sân chơi]
đặt [Điểm] thành 0
đặt [Mạng] thành 3
đặt [Thời gian] thành 20
phát tin [bắt đầu]
lặp lại 20
    đợi 1 giây
    thay đổi [Thời gian] một lượng -1
phát tin [kết thúc]

khi nhận [kết thúc]
đổi phông nền thành [hết giờ]
dừng lại [tất cả]
```

Vì sao phải phát tin `bắt đầu`? Để chắc chắn ba biến đã đặt lại **xong** rồi Gà và Thóc mới chạy. Nếu cả ba cùng chạy khi bấm cờ, có nhân vật sẽ đọc phải số mạng của ván trước.

### Thóc: bị nhặt thì nhảy chỗ khác

```text
khi nhận [bắt đầu]
đi tới [vị trí ngẫu nhiên]
liên tục
    nếu <đang chạm [Gà]?> thì
        thay đổi [Điểm] một lượng 1
        đi tới [vị trí ngẫu nhiên]
```

Khối `đi tới` nằm ngay sau khi cộng điểm. Bỏ nó đi, thóc vẫn chạm gà ở vòng lặp sau và điểm tăng vùn vụt.

### Gà: đi lại và mất mạng

```text
khi nhận [bắt đầu]
đi tới điểm x: 0 y: 0
liên tục
    nếu <phím [mũi tên phải] được bấm?> thì
        thay đổi x một lượng 5
    nếu <phím [mũi tên trái] được bấm?> thì
        thay đổi x một lượng -5
    nếu <phím [mũi tên lên] được bấm?> thì
        thay đổi y một lượng 5
    nếu <phím [mũi tên xuống] được bấm?> thì
        thay đổi y một lượng -5
    nếu <đang chạm [Vũng nước]?> thì
        thay đổi [Mạng] một lượng -1
        đi tới điểm x: 0 y: 0
        nếu <(Mạng) < 1> thì
            phát tin [kết thúc]
```

Giẫm nước thì gà về giữa sân. Nhờ rời khỏi vũng nước ngay, mỗi lần giẫm chỉ mất **một** mạng.

Trò chơi có hai đường kết thúc, hết giờ hoặc hết mạng. Cả hai cùng gửi một tin `kết thúc`, nên phần kết chỉ viết một lần.

## Chơi thử có chủ đích

| Tình huống | Mong đợi |
| --- | --- |
| Nhặt 3 hạt thóc | Điểm là 3 |
| Đứng yên 20 giây | Thời gian về 0, hiện phông `hết giờ` |
| Giẫm nước 1 lần | Mạng còn 2, gà về giữa |
| Giẫm nước 3 lần | Kết thúc trước khi hết giờ |
| Bấm cờ chơi ván hai | Điểm 0, Mạng 3, Thời gian 20 |

Tình huống cuối hay bị quên nhất.

## Lỗi hay gặp

- **Một lần chạm mà cộng nhiều điểm hoặc trừ hết mạng.** Sau khi chạm, hai nhân vật chưa tách nhau ra.
- **Ván hai vừa bắt đầu đã thua.** Quên đặt lại `Mạng`.
- **Điểm không lên.** Khối `nếu` nằm ngoài vòng `liên tục`, hoặc biến chỉ dành cho một nhân vật.
- **Đồng hồ chạy xuống số âm.** Dùng `liên tục` thay vì lặp đúng số giây.
- **So sánh `(Thời gian) = 0` mà bỏ lỡ.** Nếu mỗi lần trừ 2 từ số lẻ thì không bao giờ bằng 0. Dùng `< 1` an toàn hơn.

## Bài tập

1. Điểm đang là 4. Chạy lần lượt `thay đổi [Điểm] một lượng 3` rồi `đặt [Điểm] thành 2`. Điểm là bao nhiêu?
2. Viết điều kiện: gà chạm chuồng **và** đã nhặt từ 10 hạt trở lên.
3. Muốn trò chơi dài 45 giây, phải sửa mấy chỗ?
4. Thóc đôi khi rơi trúng vũng nước. Sửa thế nào?
5. Thêm một quả tim: chạm vào thì được thêm 1 mạng, mỗi ván chỉ xuất hiện một lần.

### Đáp án

1. 2. Khối `đặt` bỏ qua giá trị cũ.
2. `<đang chạm [Chuồng]?> và <(Điểm) > 9>`. Scratch không có dấu ≥, nên "từ 10" viết là "lớn hơn 9".
3. Hai chỗ: số đặt cho `Thời gian` và số lần lặp.
4. Sau mỗi lần nhảy, còn trúng nước thì nhảy tiếp. Trong kịch bản của Thóc, thêm ngay sau **cả hai** khối `đi tới`:

```text
lặp lại cho đến khi <không phải <đang chạm [Vũng nước]?>>
    đi tới [vị trí ngẫu nhiên]
```

5. Kịch bản của Tim:

```text
Khi bấm vào cờ xanh
ẩn

khi nhận [bắt đầu]
đi tới [vị trí ngẫu nhiên]
hiện
đợi đến khi <đang chạm [Gà]?>
thay đổi [Mạng] một lượng 1
ẩn
```

## Tự kiểm tra

- [ ] Em phân biệt được `đặt` và `thay đổi`.
- [ ] Chơi hai ván liền, ván sau bắt đầu lại từ đầu.
- [ ] Em giải thích được vì sao mỗi lần chạm chỉ tính một lần.

Bài tiếp: [Âm thanh, kế hoạch và sản phẩm học phần 2](/tai-lieu/hp2-ke-hoach-san-pham).
