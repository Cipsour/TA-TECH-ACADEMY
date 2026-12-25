Phim hoạt hình là nhiều bức hình gần giống nhau, chiếu nối tiếp thật nhanh. Scratch gọi mỗi bức hình là một **trang phục**. Bài này giúp em làm nhân vật cử động và biết nghe lệnh từ bàn phím, chuột. Tài liệu đi kèm buổi 13 và buổi 14 của học phần 2.

## Trang phục là gì

Chọn một nhân vật, mở thẻ trang phục ở phía trên. Em sẽ thấy danh sách hình của nhân vật đó. Nhân vật chỉ mặc **một** trang phục mỗi lúc.

Con vẹt trong thư viện (`Parrot`) có hai trang phục: cánh giơ lên và cánh hạ xuống. Đổi qua đổi lại thì vẹt vỗ cánh:

```text
Khi bấm vào cờ xanh
liên tục
    trang phục kế tiếp
    đợi 0.2 giây
```

Sau trang phục cuối cùng, khối `trang phục kế tiếp` tự quay về trang phục đầu tiên.

### Chỉnh nhịp

| Thời gian đợi | Cảm giác |
| --- | --- |
| 0.05 giây | Rất nhanh, như chuồn chuồn |
| 0.2 giây | Vỗ cánh bình thường |
| 0.6 giây | Chậm, uể oải |

Trong Scratch, số lẻ viết bằng dấu **chấm**: 0.2.

## Tự vẽ trang phục

1. Vẽ trang phục đầu tiên bằng chế độ **vector**. Hình vector phóng to không bị vỡ, và em kéo sửa từng phần được.
2. Vẽ tay, chân, đầu thành các phần **riêng**, không vẽ dính một khối.
3. Nhấp chuột phải vào trang phục, chọn **nhân bản**.
4. Ở bản mới, chỉ dời một phần nhỏ, ví dụ nâng cánh tay lên một chút.
5. Lặp lại bước 3 và 4 cho hình tiếp theo.

Nhân bản rồi sửa thì các hình khớp nhau. Vẽ lại từ đầu mỗi lần, nhân vật sẽ giật và đổi cỡ.

Hãy để **tâm** của mọi trang phục nằm cùng một chỗ trên thân nhân vật. Tâm là dấu cộng nhỏ giữa khung vẽ. Tâm lệch thì nhân vật nhảy qua nhảy lại khi đổi hình.

## Vừa bay vừa vỗ cánh

Một nhân vật có thể chạy **nhiều kịch bản cùng lúc**. Giữ kịch bản vỗ cánh ở trên, thêm kịch bản thứ hai:

```text
Khi bấm vào cờ xanh
đặt kiểu xoay [trái - phải]
liên tục
    di chuyển 4 bước
    bật lại nếu chạm cạnh
```

Nếu gộp chung vào một vòng, khối `đợi 0.2 giây` sẽ làm vẹt vừa bay vừa khựng. Tách ra thì cánh vỗ theo nhịp riêng, đường bay vẫn mượt.

## Sự kiện: khi nào thì chạy

Kịch bản nào cũng cần một khối mở đầu, trả lời câu hỏi "khi nào?".

| Khối | Chạy khi |
| --- | --- |
| `Khi bấm vào cờ xanh` | Bắt đầu chương trình |
| `khi bấm phím [phím trắng]` | Người chơi nhấn phím cách |
| `Khi bấm vào nhân vật này` | Người chơi nhấp chuột vào nhân vật |
| `khi phông nền chuyển thành […]` | Cảnh thay đổi |

Khối lệnh nằm rời, không có khối mở đầu, sẽ không tự chạy.

Ví dụ: bấm vào cái trống thì trống phình ra rồi trở lại:

```text
Khi bấm vào nhân vật này
bắt đầu âm thanh [High Tom]
đặt kích thước thành 120 %
đợi 0.1 giây
đặt kích thước thành 100 %
```

## Hai cách điều khiển bằng phím

**Cách 1: khối sự kiện**

```text
khi bấm phím [mũi tên phải]
thay đổi x một lượng 10
```

**Cách 2: hỏi liên tục**

```text
Khi bấm vào cờ xanh
liên tục
    nếu <phím [mũi tên phải] được bấm?> thì
        thay đổi x một lượng 5
```

| | Cách 1 | Cách 2 |
| --- | --- | --- |
| Giữ phím | Nhích một cái, khựng, rồi mới đi tiếp | Đi mượt ngay |
| Bấm hai phím cùng lúc | Thường chỉ nhận một phím | Đi chéo được |
| Hợp với | Nhảy, bắn, đổi hình, mở quà | Đi lại |

Cách 1 khựng vì nó chờ bàn phím lặp lại phím, giống lúc em giữ một chữ trong ô nhập văn bản. Cách 2 hỏi khoảng 30 lần mỗi giây, nên phản ứng ngay.

## Lỗi hay gặp

- **Đổi trang phục mà không thấy gì.** Thiếu khối `đợi`, hình đổi nhanh quá mắt không kịp nhìn.
- **Nhân vật chỉ đổi hình một lần.** Thiếu vòng `liên tục`.
- **Nhân vật giật qua lại khi cử động.** Tâm các trang phục không trùng nhau.
- **Bấm phím mà không đi.** Em đang gõ trong ô chữ. Nhấp vào sân khấu rồi thử lại.
- **Khối `nếu` nằm ngoài vòng `liên tục`.** Máy chỉ hỏi đúng một lần lúc bấm cờ.

## Bài tập

1. Nhân vật có 4 trang phục, mỗi lần đợi 0.1 giây. Khoảng bao lâu thì đi hết một lượt?
2. Muốn nhân vật chỉ bước chân **khi đang đi**, đứng yên khi không bấm phím. Đặt khối `trang phục kế tiếp` ở đâu?
3. Chọn cách 1 hay cách 2 cho: (a) xe đua chạy trái phải; (b) nhấn phím cách để chụp ảnh.
4. Làm cây đèn: bấm vào đèn thì sáng, bấm lần nữa thì tắt. Đèn có hai trang phục `tắt` và `sáng`.
5. Bạn Bình ghép `khi bấm phím [mũi tên lên]` rồi `liên tục`, bên trong là `thay đổi y một lượng 5`. Thả phím ra, nhân vật vẫn bay. Vì sao?

### Đáp án

1. Khoảng 0.4 giây.
2. Trong nhánh `nếu <phím … được bấm?>`, ngay cạnh khối di chuyển:

```text
Khi bấm vào cờ xanh
liên tục
    nếu <phím [mũi tên phải] được bấm?> thì
        thay đổi x một lượng 5
        trang phục kế tiếp
```

3. (a) cách 2; (b) cách 1.
4. Có hai trang phục nên chỉ cần đổi qua lại:

```text
Khi bấm vào nhân vật này
trang phục kế tiếp
```

5. Khối mở đầu chỉ cho biết lúc **bắt đầu**. Vòng `liên tục` chạy mãi, không quan tâm phím đã thả. Dùng cách 2.

## Tự kiểm tra

- [ ] Nhân vật của em cử động mà không bị giật.
- [ ] Em giải thích được vì sao cách 2 mượt hơn.
- [ ] Em tách được chuyển động và cử động thành hai kịch bản.

Bài tiếp: [Vòng lặp và Bút vẽ](/tai-lieu/hp2-vong-lap-but-ve).
