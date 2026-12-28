Táo rơi từ trên trời xuống, em kéo cái bát qua lại để hứng. Hứng được thì cộng điểm, để rơi thì mất mạng, hết 3 mạng thì thua. Em làm từng bước dưới đây, **sau mỗi bước đều bấm cờ xanh chạy thử** rồi mới đi tiếp.

Mở scratch.mit.edu, bấm **Tạo**, chọn ngôn ngữ Tiếng Việt bằng biểu tượng quả địa cầu. Tên khối lệnh trong bài lấy theo bản Scratch 3 tiếng Việt.

## Chuẩn bị nhân vật

1. Xóa chú mèo.
2. Bấm **Chọn một nhân vật**, tìm `Bowl` (cái bát) và `Apple` (quả táo).
3. Chọn một phông nền ngoài trời tùy thích.
4. Trong nhóm **Các biến số**, tạo hai biến `Điểm` và `Mạng`, để chế độ "Cho tất cả nhân vật".

Nhớ kích thước sân khấu: x từ −240 (mép trái) tới 240 (mép phải), y từ −180 (đáy) tới 180 (đỉnh).

## Bước 1: bát chạy qua lại

Chọn nhân vật Bowl, ghép:

```text
Khi bấm vào cờ xanh
đi tới điểm x: 0 y: -140
liên tục
    nếu <phím [mũi tên phải] được bấm?> thì
        thay đổi x một lượng 10
    nếu <phím [mũi tên trái] được bấm?> thì
        thay đổi x một lượng -10
```

Sao không dùng khối "khi bấm phím mũi tên phải"? Vì khối đó giật: bấm giữ thì bát nhích một cái, khựng lại, rồi mới chạy. Đặt câu hỏi "phím đang được bấm không?" trong vòng `liên tục` thì mượt hơn nhiều.

**Thử:** bát chạy sang hai bên, không lên xuống.

## Bước 2: một quả táo rơi

Chọn nhân vật Apple. Làm cho một quả rơi trước đã.

```text
Khi bấm vào cờ xanh
đi tới điểm x: (lấy ngẫu nhiên từ -220 đến 220) y: 170
lặp lại cho đến khi <(tọa độ y) < -160>
    thay đổi y một lượng -5
```

**Thử:** mỗi lần bấm cờ, táo rơi từ một chỗ khác nhau rồi nằm lại dưới đáy.

## Bước 3: thật nhiều táo bằng bản sao

Tạo mười nhân vật Apple thì mệt và khó sửa. Scratch có **bản sao**: một quả táo gốc đẻ ra bao nhiêu quả cũng được, quả nào cũng làm theo cùng một kịch bản.

Gỡ đoạn ở bước 2, thay bằng **hai** kịch bản trong Apple.

Kịch bản thứ nhất, quả táo gốc chỉ lo việc sinh bản sao:

```text
Khi bấm vào cờ xanh
đặt [Điểm] thành 0
đặt [Mạng] thành 3
ẩn
liên tục
    tạo bản sao của [bản thân tôi]
    đợi 1 giây
```

Kịch bản thứ hai, việc của từng bản sao:

```text
khi tôi bắt đầu là một bản sao
đi tới điểm x: (lấy ngẫu nhiên từ -220 đến 220) y: 170
hiện
lặp lại cho đến khi <(tọa độ y) < -160>
    thay đổi y một lượng -5
xóa bản sao này
```

Quả gốc bị ẩn, nên bản sao sinh ra cũng đang ẩn. Vì vậy phải có khối `hiện`, đặt **sau** khi đã đi lên đỉnh. Đảo thứ tự hai khối này, em sẽ thấy táo chớp ở chỗ lạ trước khi rơi.

**Thử:** cứ một giây lại có một quả rơi.

## Bước 4: hứng được thì cộng điểm

Sửa kịch bản bản sao, thêm phần kiểm tra vào **trong** vòng lặp rơi:

```text
khi tôi bắt đầu là một bản sao
đi tới điểm x: (lấy ngẫu nhiên từ -220 đến 220) y: 170
hiện
lặp lại cho đến khi <(tọa độ y) < -160>
    thay đổi y một lượng -5
    nếu <đang chạm [Bowl]?> thì
        thay đổi [Điểm] một lượng 1
        bắt đầu âm thanh [pop]
        xóa bản sao này
thay đổi [Mạng] một lượng -1
xóa bản sao này
```

Đọc kỹ hai dòng cuối. Bản sao nào bị hứng thì đã bị xóa ngay trong vòng lặp, không chạy tới đây nữa. Chỉ quả rơi chạm đáy mới đi tới dòng trừ mạng.

**Thử:** hứng 3 quả, bỏ 2 quả. Điểm phải là 3, Mạng phải là 1.

## Bước 5: hết mạng thì thua

Vẽ thêm một phông nền có chữ "Thua rồi!", đặt tên `ket-thuc`. Trong kịch bản bản sao, ngay sau dòng trừ mạng, thêm:

```text
nếu <(Mạng) < 1> thì
    phát tin [thua]
```

Chọn **Sân khấu** và ghép hai kịch bản (thay `troi-xanh` bằng tên phông nền em đã chọn):

```text
Khi bấm vào cờ xanh
đổi phông nền thành [troi-xanh]

khi nhận [thua]
đổi phông nền thành [ket-thuc]
dừng lại [tất cả]
```

Vì sao không để Sân khấu tự chờ bằng `đợi đến khi <(Mạng) < 1>`? Vì khi chơi ván thứ hai, `Mạng` vẫn còn là 0 của ván trước. Nếu Sân khấu xem biến trước khi Apple kịp đặt lại 3, game thua ngay lúc vừa bắt đầu. Gửi tin nhắn đúng lúc mất mạng thì tránh được chuyện đó.

## Bước 6: càng chơi càng khó

Tạo biến `Tốc độ`. Trong kịch bản quả gốc, thêm `đặt [Tốc độ] thành 5` trước khối `ẩn`. Trong vòng rơi, đổi −5 thành phép tính `(0 - (Tốc độ))`. Rồi trong nhánh hứng được, ngay **trước** khối `xóa bản sao này`, thêm:

```text
nếu <((Điểm) chia lấy dư 10) = 0> thì
    thay đổi [Tốc độ] một lượng 1
```

Cứ đủ 10, 20, 30... điểm thì táo rơi nhanh hơn một chút.

## Lỗi hay gặp

- **Một quả táo cho mấy điểm liền.** Thiếu `xóa bản sao này` ngay sau khi cộng điểm, nên quả táo tiếp tục chạm bát ở các vòng sau.
- **Táo nhân lên đầy màn hình rồi đứng máy.** Em đặt `tạo bản sao` trong kịch bản "khi tôi bắt đầu là một bản sao". Mỗi bản sao lại đẻ bản sao. Scratch chặn ở 300 bản sao.
- **Quả táo to đùng đứng yên một chỗ.** Quả gốc chưa `ẩn`.
- **Tốc độ quá lớn thì táo xuyên qua bát.** Mỗi bước táo nhảy 30 ô nên có thể vượt qua cả cái bát mỏng. Giới hạn tốc độ tối đa khoảng 15.
- **Chỉ hiện điểm ở một nhân vật.** Lúc tạo biến em chọn nhầm "Chỉ nhân vật này".

## Bài tập

1. Làm bát không trượt ra ngoài mép màn hình.
2. Thêm giới hạn 60 giây: hết giờ thì chuyển sang màn "Hết giờ".
3. Thêm quả bom rơi xen kẽ. Chạm bom thì mất một mạng, để bom rơi xuống đất thì không sao.
4. Lưu kỷ lục: điểm cao nhất được giữ lại qua các ván.

### Đáp án

**Bài 1.** Thêm vào cuối vòng `liên tục` của Bowl: `nếu <(tọa độ x) > 210> thì đặt x bằng 210`, và tương tự cho −210.

**Bài 2.** Tạo biến `Thời gian`. Thêm một kịch bản riêng trong Sân khấu:

```text
Khi bấm vào cờ xanh
đặt [Thời gian] thành 60
lặp lại 60
    đợi 1 giây
    thay đổi [Thời gian] một lượng -1
phát tin [het-gio]
```

Khi nhận `het-gio` thì đổi phông nền và dừng tất cả, giống lúc thua.

**Bài 3.** Nhân đôi nhân vật Apple, đổi hình thành bom. Trong kịch bản sinh bản sao, bỏ hai dòng đặt lại `Điểm` và `Mạng` (chỉ một nhân vật nên lo việc đó), đổi thời gian chờ thành `lấy ngẫu nhiên từ 2 đến 5`. Trong nhánh chạm bát: trừ mạng thay vì cộng điểm, rồi kiểm tra hết mạng trước khi xóa bản sao. Phần sau vòng lặp chỉ còn `xóa bản sao này`.

**Bài 4.** Tạo biến `Kỷ lục` và **không** đặt lại về 0 khi bấm cờ. Trong Sân khấu, khi nhận `thua`, trước khối dừng: `nếu <(Điểm) > (Kỷ lục)> thì đặt [Kỷ lục] thành (Điểm)`. Kỷ lục được giữ tới khi em đóng dự án; muốn giữ lâu hơn thì bấm lưu dự án sau khi chơi.
