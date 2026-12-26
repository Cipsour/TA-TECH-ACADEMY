Học xong bài này, em mở một bảng bán hàng và tự trả lời được: tháng này bán được bao nhiêu, ai bán nhiều nhất, đơn nào đáng thưởng, mã hàng này giá bao nhiêu. Tất cả chỉ cần 15 hàm. Mở Excel, gõ lại bảng dưới đây rồi làm theo, đừng chỉ đọc.

## Bảng dữ liệu dùng cho cả bài

Gõ vào ô A1 của một trang tính mới:

| | A | B | C | D | E |
|---|---|---|---|---|---|
| **1** | Mã đơn | Ngày | Nhân viên | Mã SP | Số lượng |
| **2** | DH01 | 02/12/2026 | Lan | SP01 | 3 |
| **3** | DH02 | 03/12/2026 | Minh | SP02 | 5 |
| **4** | DH03 | 05/12/2026 | Lan | SP03 | 2 |
| **5** | DH04 | 08/12/2026 | Hoa | SP01 | 10 |
| **6** | DH05 | 08/12/2026 | Minh | SP03 | 1 |
| **7** | DH06 | 12/12/2026 | Lan | SP02 | 4 |
| **8** | DH07 | 15/12/2026 | Hoa | SP02 | 8 |
| **9** | DH08 | 18/12/2026 | Minh | SP01 | 6 |

Bảng giá đặt ở cột H, I, J, bắt đầu từ H1:

| | H | I | J |
|---|---|---|---|
| **1** | Mã SP | Tên hàng | Đơn giá |
| **2** | SP01 | Bút bi | 5000 |
| **3** | SP02 | Vở | 12000 |
| **4** | SP03 | Bình nước | 85000 |

## Trước khi gõ: dấu phẩy hay dấu chấm phẩy?

Cùng một công thức, máy này chạy, máy kia báo lỗi. Lý do thường là dấu phân cách.

- Máy để vùng (Region) kiểu Mỹ: số lẻ viết `2.5`, các phần trong hàm cách nhau bằng dấu phẩy: `=ROUND(2.5,0)`.
- Máy để vùng Việt Nam: số lẻ viết `2,5`, các phần trong hàm cách nhau bằng dấu chấm phẩy: `=ROUND(2,5;0)`.

Muốn biết máy mình dùng dấu nào, gõ `=SUM(` rồi nhìn dòng gợi ý hiện bên dưới: `number1, [number2]` là dấu phẩy, `number1; [number2]` là chấm phẩy. Bài này viết dấu phẩy. Máy em dùng chấm phẩy thì đổi hết sang chấm phẩy.

## Bước 1: lấy giá về từng đơn bằng VLOOKUP hoặc XLOOKUP

Bảng đơn hàng chỉ có mã, chưa có tiền. Ta tra mã sang bảng giá. Gõ tiêu đề `Thành tiền` ở F1, rồi ở F2:

```text
=E2*VLOOKUP(D2,$H$2:$J$4,3,FALSE)
```

Đọc là: tìm D2 trong **cột đầu tiên** của vùng H2:J4, lấy giá trị ở cột thứ 3, và phải khớp chính xác (`FALSE`). Ô F2 ra 15000. Kéo công thức xuống F9.

Hai dấu `$` giữ bảng giá đứng yên khi kéo. Thiếu chúng, xuống tới dòng dưới vùng tra sẽ trôi thành H3:J5 và mất dòng SP01.

Nếu Excel của em có XLOOKUP (Microsoft 365, Excel 2021 trở lên), viết thế này dễ đọc hơn:

```text
=E2*XLOOKUP(D2,$H$2:$H$4,$J$2:$J$4)
```

| So sánh | VLOOKUP | XLOOKUP |
|---|---|---|
| Cột chứa mã | Phải nằm ngoài cùng bên trái vùng tra | Nằm đâu cũng được |
| Chỉ cột kết quả | Đếm số thứ tự: 3 | Chọn thẳng vùng J2:J4 |
| Chèn thêm cột vào giữa bảng | Số 3 không tự đổi, dễ lấy nhầm cột | Vùng tự dịch theo |
| Khớp chính xác | Phải ghi `FALSE` | Mặc định đã khớp chính xác |
| Không tìm thấy | Báo `#N/A` | Có thể ghi sẵn câu thay thế ở phần thứ 4 |
| Excel cũ (2019 về trước) | Dùng được | Không có |

Gửi file cho người dùng Excel cũ thì chọn VLOOKUP. Còn lại, thầy khuyên dùng XLOOKUP.

## Bước 2: năm hàm tổng kết

Sau bước 1, F2:F9 lần lượt là 15000, 60000, 170000, 50000, 85000, 48000, 96000, 30000.

| Việc cần biết | Công thức | Kết quả |
|---|---|---|
| Tổng doanh thu | `=SUM(F2:F9)` | 554000 |
| Trung bình một đơn | `=AVERAGE(F2:F9)` | 69250 |
| Đơn lớn nhất | `=MAX(F2:F9)` | 170000 |
| Đơn nhỏ nhất | `=MIN(F2:F9)` | 15000 |
| Có bao nhiêu đơn | `=COUNTA(A2:A9)` | 8 |

`COUNTA` đếm ô có nội dung bất kỳ. `COUNT` chỉ đếm ô chứa số, nên `=COUNT(A2:A9)` ra 0 vì mã đơn là chữ.

## Bước 3: tính có điều kiện

**SUMIFS** cộng theo điều kiện. Doanh thu của Lan:

```text
=SUMIFS(F2:F9,C2:C9,"Lan")
```

Kết quả 233000. Vùng cần cộng đứng đầu, sau đó là từng cặp *vùng điều kiện, điều kiện*. Thêm cặp thứ hai để chỉ lấy đơn từ 50000 trở lên của Lan:

```text
=SUMIFS(F2:F9,C2:C9,"Lan",F2:F9,">=50000")
```

Kết quả 170000.

**COUNTIFS** đếm theo cách tương tự. Số đơn của Minh: `=COUNTIFS(C2:C9,"Minh")` ra 3.

**IF** chọn một trong hai kết quả. Ở G2:

```text
=IF(F2>=60000,"Lớn","Nhỏ")
```

**AND** ghép nhiều điều kiện phải cùng đúng. Đơn của Lan *và* từ 40000 trở lên thì được thưởng:

```text
=IF(AND(C2="Lan",F2>=40000),"Thưởng","")
```

Kéo xuống, chỉ DH03 và DH06 hiện chữ Thưởng. Đổi `AND` thành `OR` thì chỉ cần một điều kiện đúng.

## Bước 4: làm gọn và làm sạch

**ROUND** làm tròn. Chiết khấu 7% của đơn DH06 là 3360. Muốn tròn tới hàng nghìn:

```text
=ROUND(F7*7%,-3)
```

Kết quả 3000. Số âm nghĩa là làm tròn về bên trái dấu thập phân: -3 là hàng nghìn. Số 2 là giữ hai chữ số lẻ.

**TRIM** xóa dấu cách thừa đầu, cuối và giữa các từ. `=TRIM("  Lan   Anh ")` ra `Lan Anh`. Dữ liệu chép từ web hay Zalo nên TRIM trước khi tra cứu.

**TEXT** biến số thành chữ theo mẫu, dùng khi ghép câu:

```text
="Tổng: "&TEXT(SUM(F2:F9),"#,##0")&" đồng"
```

Máy kiểu Mỹ hiện `Tổng: 554,000 đồng`. Máy vùng Việt Nam thì gõ mẫu `"#.##0"`. Kết quả của TEXT là chữ, đừng đem đi cộng tiếp.

**IFERROR** thay thông báo lỗi bằng câu dễ hiểu:

```text
=IFERROR(VLOOKUP("SP09",$H$2:$J$4,3,FALSE),"Chưa có giá")
```

Chỉ bọc IFERROR khi em đã hiểu vì sao có lỗi. Bọc ngay từ đầu thì công thức gõ sai cũng bị giấu mất.

## Lỗi hay gặp

- **Quên khóa vùng tra.** Dòng đầu đúng, các dòng dưới ra `#N/A`. Bôi đen vùng trong công thức rồi nhấn F4 để thêm `$`.
- **Bỏ `FALSE` trong VLOOKUP.** Excel chuyển sang tìm gần đúng, có thể trả về một con số sai mà không báo gì.
- **Gõ số kèm chữ.** Ô `15000đ` là chữ, SUM bỏ qua. Gõ 15000 rồi định dạng ô để hiện chữ đ.
- **Chữ trong công thức thiếu nháy kép.** `=COUNTIFS(C2:C9,Lan)` báo `#NAME?`.

## Bài tập

Dùng đúng bảng trên, viết công thức cho từng câu.

1. Tổng số lượng bán của mã SP02.
2. Hoa có bao nhiêu đơn từ 60000 trở lên?
3. Doanh thu của Minh chiếm bao nhiêu phần trăm tổng, làm tròn một chữ số lẻ của phần trăm?
4. Ở cột G, ghi "Ưu tiên" nếu số lượng từ 8 trở lên **hoặc** thành tiền từ 100000 trở lên, còn lại để trống. Đơn nào được ghi?
5. Lấy tên hàng của mã nằm ở ô D8.

### Đáp án

1. `=SUMIFS(E2:E9,D2:D9,"SP02")` ra 17 (5 + 4 + 8).
2. `=COUNTIFS(C2:C9,"Hoa",F2:F9,">=60000")` ra 1, là đơn DH07.
3. `=ROUND(SUMIFS(F2:F9,C2:C9,"Minh")/SUM(F2:F9),3)` ra 0,316, định dạng phần trăm một chữ số lẻ thành 31,6%. Minh bán 175000 trên 554000.
4. `=IF(OR(E2>=8,F2>=100000),"Ưu tiên","")` rồi kéo xuống. Có ba đơn: DH03, DH04, DH07.
5. `=VLOOKUP(D8,$H$2:$J$4,2,FALSE)` hoặc `=XLOOKUP(D8,$H$2:$H$4,$I$2:$I$4)`, ra Vở.
