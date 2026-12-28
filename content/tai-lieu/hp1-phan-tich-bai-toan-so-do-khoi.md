Máy tính làm rất nhanh nhưng không biết đoán ý. Em viết thiếu một bước, nó bỏ qua luôn bước đó. Bài này giúp em tập nói cho máy hiểu: tìm **đầu vào**, **đầu ra**, viết các bước rõ ràng, rồi vẽ thành sơ đồ khối chạy được. Tài liệu đi kèm buổi 1 và buổi 2 của học phần 1.

## Ba câu hỏi trước khi làm

| Câu hỏi | Tên gọi | Ví dụ: nấu mì gói |
| --- | --- | --- |
| Có gì trong tay? | Đầu vào | 1 gói mì, 400 ml nước, tô, ấm đun |
| Cần ra cái gì? | Đầu ra | 1 tô mì chín |
| Làm thế nào? | Các bước xử lý | Đun nước, cho mì vào tô, chế nước, đậy nắp, chờ 3 phút |

Thử với một bài toán số: *"Mẹ đưa 50 000 đồng, em mua 3 quyển vở, mỗi quyển 12 000 đồng. Còn lại bao nhiêu?"*

- Đầu vào: số tiền mang theo, số quyển, giá một quyển.
- Đầu ra: số tiền còn lại.
- Xử lý: tiền mua = số quyển × giá; còn lại = tiền mang theo − tiền mua.

Với số liệu trên: 3 × 12 000 = 36 000, còn lại 14 000 đồng. Nhưng điều quan trọng là cách làm dùng được cho **mọi** số tiền, không chỉ 50 000.

## Viết bước cho robot

Robot chỉ làm đúng chữ đã viết. So hai cách viết:

| Mơ hồ | Rõ ràng |
| --- | --- |
| Cho ít đường | Cho 2 thìa cà phê đường |
| Khuấy đều | Khuấy 10 vòng |
| Chờ một lát | Chờ 3 phút |
| Lấy cái ly | Lấy ly thủy tinh trên bàn |

Một bước tốt có đủ ba điều:

1. Bắt đầu bằng động từ: lấy, đổ, tính, ghi.
2. Chỉ có **một** việc.
3. Có số đo hoặc dấu hiệu để biết đã xong.

Thứ tự cũng quan trọng. "Đậy nắp" rồi mới "chế nước" thì nước đổ hết ra ngoài, dù từng bước đều viết rõ.

## Bốn ký hiệu của sơ đồ khối

Sơ đồ khối là các bước được vẽ ra hình. Nhìn hình dễ thấy việc nào trước, việc nào sau.

| Ký hiệu | Ý nghĩa | Ví dụ |
| --- | --- | --- |
| Hình bầu dục | Bắt đầu, kết thúc | Bắt đầu |
| Hình bình hành | Nhập hoặc xuất | Nhập dài, rộng |
| Hình chữ nhật | Xử lý, tính toán | chuvi = (dai + rong) * 2 |
| Mũi tên | Đi tiếp tới đâu | ↓ |

Sang buổi 5 em sẽ gặp thêm hình thoi, dùng để hỏi đúng hay sai.

Sơ đồ tính chu vi và diện tích hình chữ nhật:

```text
      ( Bắt đầu )
           ↓
   / Nhập dai, rong /
           ↓
 [ chuvi = (dai + rong) * 2 ]
           ↓
 [ dientich = dai * rong ]
           ↓
 / Xuất chuvi, dientich /
           ↓
      ( Kết thúc )
```

Các bước chạy lần lượt từ trên xuống, không bỏ bước nào. Kiểu này gọi là **cấu trúc tuần tự**.

## Chạy thử trên Flowgorithm

1. Mở Flowgorithm. Màn hình có sẵn khối `Main` và `End`.
2. Bấm vào mũi tên giữa hai khối, chọn **Declare** (khai báo). Tạo biến `dai`, kiểu Integer. Làm tương tự với `rong`, `chuvi`, `dientich`.
3. Thêm hai khối **Input**: một cho `dai`, một cho `rong`.
4. Thêm hai khối **Assign** (gán) cho `chuvi` và `dientich`.
5. Thêm hai khối **Output** để xuất kết quả.
6. Bấm nút chạy (hình tam giác) rồi nhập số.

Đặt tên biến không dấu, không khoảng trắng: `dientich`, không phải `diện tích`.

Thử với ba bộ số. Hãy tự tính tay **trước** khi bấm chạy:

| dai | rong | chuvi | dientich |
| --- | --- | --- | --- |
| 5 | 3 | 16 | 15 |
| 10 | 10 | 40 | 100 |
| 7 | 1 | 16 | 7 |

Bộ 1 và bộ 3 có cùng chu vi 16 nhưng diện tích khác nhau. Nếu chỉ thử một bộ số, em có thể không phát hiện mình viết nhầm công thức.

## Lỗi hay gặp

- **Xuất trước khi tính.** Khối Output nằm trên khối Assign thì chưa có kết quả để xuất.
- **Quên nhập.** Có biến `rong` nhưng thiếu khối Input cho nó.
- **Quên dấu ngoặc.** `dai + rong * 2` với 5 và 3 ra 11, không phải 16, vì phép nhân làm trước.
- **Gộp nhiều việc vào một bước.** "Nhập số rồi tính và in ra" nên tách thành ba khối.

## Bài tập

1. Ghi đầu vào và đầu ra: *"Một xe chạy 40 km mỗi giờ. Sau một số giờ thì đi được bao xa?"*
2. Viết lại cho rõ: "Rửa tay sạch sẽ". Dùng 4 đến 6 bước.
3. Các bước sau bị xáo trộn, hãy xếp lại: (a) Xuất tổng. (b) Tính tổng = a + b. (c) Nhập a, b.
4. Vẽ sơ đồ nhập cạnh hình vuông, xuất chu vi và diện tích. Thử với cạnh 4 và 9.
5. Bạn Nam vẽ: Nhập tuổi → Xuất tuổi sau 5 năm → Tính tuoimoi = tuoi + 5. Sai ở đâu?

### Đáp án

1. Đầu vào: số giờ đi (và vận tốc, nếu muốn đổi được vận tốc). Đầu ra: quãng đường. Quãng đường = 40 × số giờ.
2. Một cách viết: Mở vòi nước. Làm ướt hai bàn tay. Lấy 1 lần nhấn xà phòng. Chà hai tay trong 20 giây. Xả nước tới khi hết bọt. Lau khô bằng khăn. Cách của em có thể khác, miễn là người khác làm theo được mà không phải hỏi lại.
3. (c) → (b) → (a).
4. chuvi = canh * 4, dientich = canh * canh. Cạnh 4: chu vi 16, diện tích 16. Cạnh 9: chu vi 36, diện tích 81.
5. Xuất trước khi tính. Đổi chỗ hai khối cuối.

## Tự kiểm tra

- [ ] Em nói được đầu vào và đầu ra của một bài toán trước khi vẽ.
- [ ] Em phân biệt được hình bình hành và hình chữ nhật.
- [ ] Em tính tay ít nhất 3 bộ số trước khi chạy.

Bài tiếp: [Biến, kiểu dữ liệu và phép chia lấy dư](/tai-lieu/hp1-bien-kieu-du-lieu-bieu-thuc).
