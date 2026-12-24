Create Performance Task (CPT) là phần em tự làm một chương trình trong năm học AP Computer Science Principles, rồi trả lời câu hỏi viết về chính chương trình đó trong ngày thi. Bài này giúp em chọn đề tài vừa sức, viết code đủ yêu cầu và tập trả lời, đi kèm một chương trình mẫu nhỏ.

## Kiểm tra năm thi trước

Thông tin dưới đây theo tài liệu College Board cho **năm học 2026–27, thi tháng 5/2027**. College Board đã công bố bản thiết kế lại của môn, áp dụng từ năm học 2027–28: CPT được thay bằng AI Create Project. Em thi từ 2028 thì đừng chuẩn bị theo bài này, hãy đọc trang "AP Computer Science Principles Redesign" trên AP Central.

| Phần | Nội dung | Tỉ trọng |
|---|---|---|
| Trắc nghiệm | 70 câu, 120 phút | 70% |
| Create Performance Task và câu viết | Nộp chương trình, video, PPR trước; vào phòng thi viết 60 phút | 30% |

Hạn nộp bản cuối trên AP Digital Portfolio là 30/04/2027, 11:59 p.m. **giờ miền Đông nước Mỹ**. Quy ra giờ Việt Nam là 10:59 sáng 01/05. Trường em có thể đặt hạn sớm hơn, nên hãy theo hạn của thầy cô. Đừng để sát giờ.

## Ba thứ phải nộp

1. **Mã nguồn** (Program Code), nộp thành một file PDF.
2. **Video** chạy chương trình: tối đa 1 phút, tối đa 30 MB, thấy được đầu vào, ít nhất một chức năng và đầu ra. Không thuyết minh bằng giọng nói, không để lộ tên. Dùng phụ đề nếu cần.
3. **Personalized Project Reference (PPR)**: ảnh chụp các đoạn code có danh sách và thủ tục của em. Ảnh PPR **không được có ghi chú (comment)**. Em được xem PPR khi viết trong phòng thi, nhưng phải nộp đúng hạn mới có.

Lớp có ít nhất 9 giờ học dành cho dự án. Phần code có thể hợp tác theo quy định, còn video và PPR phải tự làm một mình.

## Chương trình cần có gì?

- Đầu vào từ người dùng, thiết bị, file… và đầu ra dựa trên đầu vào đó.
- Ít nhất một **danh sách** (hoặc kiểu tập hợp khác) giúp chương trình gọn, dễ quản lý hơn.
- Ít nhất một **thủ tục em tự viết**, có tham số ảnh hưởng tới kết quả.
- Trong thủ tục đó có thuật toán gồm **tuần tự, rẽ nhánh và lặp**.
- Có lời gọi tới thủ tục đó.

## Chọn đề tài: nhỏ mà có lý do

Hỏi ba câu:

1. Ai sẽ dùng? "Em gái em, học lớp 4, hay quên từ vựng" tốt hơn "mọi người".
2. Danh sách chứa gì? Không trả lời được ngay thì đổi đề tài.
3. Bản chạy được đầu tiên có xong trong 2 giờ không?

Đề tài vừa sức: thẻ học từ vựng, gợi ý món ăn theo nguyên liệu, theo dõi chi tiêu tuần, đố nhanh thủ đô. Game nhiều màn, mạng xã hội, ứng dụng cần đăng nhập thì dễ dở dang.

## Chương trình mẫu: gợi ý sách theo thời gian rảnh

```text nhap
30
truyện
```

```python
sach = [
    ["Dế Mèn phiêu lưu ký", "truyện", 25],
    ["Đất rừng phương Nam", "truyện", 40],
    ["Vũ trụ quanh em", "khoa học", 20],
    ["Góc sân và khoảng trời", "thơ", 10],
    ["Kính vạn hoa", "truyện", 30],
]

def goi_y(the_loai, so_phut):
    ket_qua = []
    for cuon in sach:
        if cuon[1] == the_loai and cuon[2] <= so_phut:
            ket_qua.append(cuon[0])
    return ket_qua

phut = int(input())
loai = input()
phu_hop = goi_y(loai, phut)
if len(phu_hop) == 0:
    print("Chưa có sách phù hợp")
else:
    print("Đọc được một chương:", ", ".join(phu_hop))
```

```text ket-qua
Đọc được một chương: Dế Mèn phiêu lưu ký, Kính vạn hoa
```

*(Số phút mỗi chương là số giả định.)*

Đối chiếu yêu cầu:

| Yêu cầu | Ở đâu |
|---|---|
| Đầu vào, đầu ra | Số phút, thể loại; câu gợi ý |
| Danh sách | `sach` |
| Thủ tục có tham số | `goi_y(the_loai, so_phut)` |
| Tuần tự, lặp, rẽ nhánh | Trong `goi_y`: tạo danh sách rỗng, `for`, `if`, `return` |
| Lời gọi | `phu_hop = goi_y(loai, phut)` |

Đây chỉ là mẫu để hiểu. Chép về nộp là đạo văn, và ngày thi em sẽ không giải thích được.

## Tập viết câu trả lời

Phòng thi có bốn câu hỏi nhỏ, chia thành Written Response 1, 2(a), 2(b), 2(c). Chủ đề lần lượt là thiết kế, chức năng, mục đích; phát triển thuật toán; lỗi và kiểm thử; trừu tượng hóa dữ liệu và thủ tục. Câu chữ mỗi năm khác nhau, nên luyện ý chứ đừng học thuộc bài văn. Em viết bằng tiếng Anh.

**Hỏi:** *Chọn hai lời gọi thủ tục làm chạy hai nhánh khác nhau. Kết quả mỗi lần là gì?*

**Trả lời yếu:** "Gọi với số lớn thì ra nhiều sách, số nhỏ ra ít sách."

**Trả lời tốt:** "`goi_y("thơ", 15)`: với cuốn Góc sân và khoảng trời, cả hai điều kiện đều đúng, nên tên sách được thêm vào và thủ tục trả về danh sách một phần tử. `goi_y("thơ", 5)`: điều kiện `10 <= 5` sai với cuốn duy nhất thuộc thể loại thơ, nên không có gì được thêm và thủ tục trả về danh sách rỗng."

Khác nhau ở chỗ có giá trị cụ thể, chỉ rõ điều kiện nào đúng, sai và kết quả là gì.

**Hỏi:** *Danh sách làm chương trình dễ quản lý hơn thế nào?*

**Trả lời tốt:** "Không có `sach`, em phải tạo riêng biến cho từng cuốn và viết một câu `if` cho mỗi cuốn. Với danh sách, vòng `for` xử lý mọi cuốn, thêm cuốn thứ sáu chỉ cần thêm một dòng dữ liệu và không sửa thủ tục."

## AI và đạo văn

College Board cho phép dùng AI tạo sinh như công cụ hỗ trợ: hiểu khái niệm, phát triển code, gỡ lỗi. Phần nào do người khác hoặc AI làm phải ghi nhận rõ; không ghi nhận là đạo văn và bị 0 điểm phần này. Lời khuyên của thầy: riêng thủ tục và danh sách đưa vào PPR, hãy tự viết từng dòng. Em sẽ ngồi một mình với nó trong 60 phút.

## Kế hoạch sáu tuần

| Tuần | Việc | Xong khi |
|---|---|---|
| 1 | Chọn đề tài, vẽ giao diện, liệt kê danh sách | Trả lời được ba câu hỏi chọn đề tài |
| 2 | Bản chạy tối thiểu | Có đầu vào, đầu ra |
| 3 | Viết thủ tục chính, kiểm thử | Chạy đúng 5 trường hợp |
| 4 | Hoàn thiện, nhờ người thử | Sửa xong ít nhất 2 góp ý |
| 5 | Quay video, làm PPR, xuất PDF | Đủ ba file đúng giới hạn |
| 6 | Tập viết 60 phút hai lần, nộp | Trạng thái đã nộp bản cuối |

## Bài tập

1. Viết 5 trường hợp kiểm thử cho `goi_y`, gồm ít nhất hai trường hợp biên. Ghi kết quả mong đợi.
2. Bạn em có thủ tục `chao(ten)` chỉ in "Chào" và tên. Thủ tục này thiếu gì so với yêu cầu?
3. Đổi `<=` thành `<` trong `goi_y` thì lần gọi nào cho kết quả khác?
4. Lập bảng đối chiếu yêu cầu như trên cho ý tưởng của em.

### Đáp án

1. Ví dụ: `("truyện", 30)` → Dế Mèn, Kính vạn hoa (biên, 30 bằng đúng 30); `("truyện", 24)` → rỗng (sát dưới 25); `("khoa học", 20)` → Vũ trụ quanh em; `("thơ", 0)` → rỗng; `("kịch", 60)` → rỗng vì không có thể loại này.
2. Không có rẽ nhánh và không có lặp, thuật toán chỉ có tuần tự.
3. Những lần gọi có số phút đúng bằng số phút của một cuốn, như `goi_y("truyện", 30)`: mất cuốn Kính vạn hoa.
4. Hàng nào còn trống thì ý tưởng chưa đủ. Sửa ý tưởng trước khi viết code.
