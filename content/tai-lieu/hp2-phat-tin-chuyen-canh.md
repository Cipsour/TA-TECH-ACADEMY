Trong một vở kịch, diễn viên biết tới lượt mình nhờ nghe câu thoại của bạn diễn. Trong Scratch, các nhân vật nhắc nhau bằng **tin nhắn**. Bài này giúp em cho nhân vật phối hợp đúng lúc và chuyển cảnh gọn gàng. Tài liệu đi kèm buổi 16 của học phần 2.

## Vì sao không nên đếm giây

Bạn An cho Mèo nói 2 giây, còn Chó thì `đợi 2 giây` rồi trả lời. Chạy đúng. Hôm sau An sửa câu của Mèo thành 4 giây. Chó vẫn trả lời sau 2 giây và nói chen vào.

Sửa một chỗ phải đi sửa mọi chỗ khác. Với 10 câu thoại thì rất dễ sai. Thay vì đếm giây, hãy để Mèo **báo** cho Chó khi nói xong.

## Phát tin và nhận tin

Trong nhóm **Sự kiện**, bấm vào ô tên của khối `phát tin […]`, chọn **Thông báo mới**, rồi đặt tên.

Đèn giao thông báo cho xe buýt:

Kịch bản của **Đèn**:

```text
Khi bấm vào cờ xanh
chuyển sang trang phục [đỏ]
đợi 3 giây
chuyển sang trang phục [xanh]
phát tin [đèn xanh]
```

Kịch bản của **Xe buýt**:

```text
Khi bấm vào cờ xanh
đi tới điểm x: -180 y: -100

khi nhận [đèn xanh]
lướt trong 2 giây tới điểm x: 180 y: -100
```

Đổi 3 giây thành 5 giây, xe vẫn chạy đúng lúc. Em chỉ sửa **một** chỗ.

Tin nhắn được gửi cho **tất cả** nhân vật và cả sân khấu. Ai có khối `khi nhận` đúng tên thì làm, ai không có thì bỏ qua. Thêm người đi bộ và xe đạp cùng nghe `đèn xanh` cũng được.

Đặt tên tin theo **chuyện vừa xảy ra**, ví dụ `đèn xanh`, `mở cửa`. Tên như `tin nhắn1` thì vài hôm sau chính em cũng quên.

## Phát tin, và phát tin rồi đợi

| Khối | Người gửi làm gì tiếp |
| --- | --- |
| `phát tin [x]` | Làm tiếp ngay, không chờ ai |
| `phát tin [x] và đợi` | Chờ mọi kịch bản nhận tin `x` chạy xong rồi mới làm tiếp |

Người dẫn chương trình giới thiệu, ca sĩ hát xong thì mới cảm ơn. Kịch bản của **Người dẫn**:

```text
Khi bấm vào cờ xanh
nói [Mời ca sĩ!] trong 2 giây
phát tin [hát] và đợi
nói [Cảm ơn ca sĩ!] trong 2 giây
```

Kịch bản của **Ca sĩ**:

```text
khi nhận [hát]
nói [Là la la...] trong 3 giây
nói [Hết rồi!] trong 1 giây
```

Bỏ chữ "và đợi", người dẫn sẽ cảm ơn khi ca sĩ vừa mở miệng.

Cẩn thận: nếu kịch bản nhận tin có vòng `liên tục` thì nó không bao giờ xong, và người gửi sẽ **chờ mãi**.

## Chuyển cảnh bằng phông nền

Mỗi cảnh là một phông nền. Đặt tên rõ ràng: `sân trường`, `lớp học`.

Để Sân khấu lo việc đổi cảnh:

```text
Khi bấm vào cờ xanh
đổi phông nền thành [sân trường]

khi nhận [vào lớp]
đổi phông nền thành [lớp học]
```

Nhân vật nào có mặt ở cảnh nào thì tự hiện, tự ẩn. Ví dụ Cô giáo chỉ có trong lớp học:

```text
Khi bấm vào cờ xanh
ẩn

khi nhận [vào lớp]
đi tới điểm x: 100 y: -50
hiện
nói [Chào cả lớp!] trong 2 giây
```

Đổi phông nền **không** tự giấu nhân vật của cảnh cũ. Nhân vật nào rời cảnh phải có khối `ẩn`.

## Lập bảng trước khi ghép khối

| Tin nhắn | Ai gửi | Gửi khi nào | Ai nhận, làm gì |
| --- | --- | --- | --- |
| vào lớp | Trống trường | sau khi kêu xong | Sân khấu đổi nền; Cô giáo hiện; Bóng ẩn |
| hết giờ | Đồng hồ | khi về 0 | Cô giáo chào; Học sinh chạy ra |

Bảng này giúp em thấy ngay tin nào gửi mà không ai nhận.

## Lỗi hay gặp

- **Gửi `mở cửa` nhưng nhận `mo cua`.** Hai tên khác nhau là hai tin khác nhau. Chọn tên trong danh sách, đừng tạo tin mới.
- **Nhân vật cảnh trước vẫn đứng đó.** Thiếu `ẩn`.
- **Chạy lại thì nhân vật biến mất luôn.** Có `ẩn` mà lúc bấm cờ không có `hiện`.
- **Kịch bản bị ngắt giữa chừng.** Tin được gửi lần nữa khi kịch bản nhận chưa xong, nên nó chạy lại từ đầu.
- **Người gửi đứng im.** Đang dùng `và đợi` với một kịch bản không bao giờ kết thúc.

## Bài tập

1. Dùng `phát tin` hay `phát tin … và đợi`: (a) bấm công tắc, nhạc nổi lên trong khi nhân vật vẫn đi; (b) cửa mở xong thì nhân vật mới bước vào.
2. Nhân vật A phát tin `chạy`. B và C đều có khối `khi nhận [chạy]`. Ai chạy?
3. Kịch bản nhận tin mất 5 giây. Sau `phát tin … và đợi`, bao lâu thì người gửi làm tiếp?
4. Viết kịch bản: bấm vào Chuông thì chuông kêu, sau đó Chim bay từ bên trái sang bên phải.
5. Bạn Lan có 3 nhân vật cùng gửi tin `bắt đầu` khi bấm cờ. Điều gì có thể xảy ra?

### Đáp án

1. (a) `phát tin`; (b) `phát tin … và đợi`.
2. Cả hai.
3. Khoảng 5 giây.
4. Của Chuông:

```text
Khi bấm vào nhân vật này
phát âm thanh [Bell Toll] đến hết
phát tin [chim bay]
```

Của Chim:

```text
khi nhận [chim bay]
đi tới điểm x: -200 y: 80
lướt trong 3 giây tới điểm x: 200 y: 80
```

5. Tin được gửi ba lần, kịch bản nhận có thể bị chạy lại từ đầu. Mỗi tin nên chỉ có một nhân vật gửi.

## Tự kiểm tra

- [ ] Em sửa độ dài một câu thoại mà không phải sửa nhân vật khác.
- [ ] Em nói được khi nào cần "và đợi".
- [ ] Em có bảng tin nhắn trước khi ghép khối.

Bài tiếp: [Va chạm, điểm và đồng hồ](/tai-lieu/hp2-va-cham-diem-dong-ho).
