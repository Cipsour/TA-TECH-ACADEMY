Có 12 dòng bán hàng, sếp hỏi: "Chi nhánh nào bán khá nhất, mặt hàng nào kéo doanh thu?" Viết SUMIFS cho từng ô cũng được, nhưng mỗi lần sếp đổi câu hỏi em lại viết lại. PivotTable trả lời bằng cách kéo thả, không cần công thức. Bài này đi từ bảng thô tới báo cáo có biểu đồ, làm theo mất khoảng 20–30 phút.

## Dữ liệu mẫu

Gõ bảng này vào A1:E13.

| Ngày | Chi nhánh | Mặt hàng | Số lượng | Doanh thu |
|---|---|---|---|---|
| 05/10/2026 | Thủ Đức | Vở | 40 | 480000 |
| 09/10/2026 | Gò Vấp | Bút | 60 | 300000 |
| 14/10/2026 | Thủ Đức | Balo | 3 | 1050000 |
| 21/10/2026 | Gò Vấp | Vở | 25 | 300000 |
| 03/11/2026 | Thủ Đức | Bút | 90 | 450000 |
| 07/11/2026 | Gò Vấp | Balo | 5 | 1750000 |
| 12/11/2026 | Thủ Đức | Vở | 30 | 360000 |
| 25/11/2026 | Gò Vấp | Bút | 40 | 200000 |
| 02/12/2026 | Thủ Đức | Balo | 2 | 700000 |
| 08/12/2026 | Gò Vấp | Vở | 50 | 600000 |
| 15/12/2026 | Thủ Đức | Bút | 70 | 350000 |
| 20/12/2026 | Gò Vấp | Balo | 4 | 1400000 |

Dữ liệu dùng được cho PivotTable phải đạt bốn điều:

1. Mỗi cột có đúng một tiêu đề, không ô tiêu đề nào trống.
2. Mỗi dòng là một lần bán, không có dòng "Tổng" xen giữa.
3. Không trộn ô (Merge), không có dòng trống.
4. Cùng một thứ viết cùng một kiểu. `Gò Vấp` và `Go Vap` sẽ thành hai chi nhánh.

## Bước 1: biến vùng thành Bảng

Bấm vào một ô bất kỳ trong dữ liệu, nhấn **Ctrl + T**, kiểm tra ô "My table has headers" đã được đánh dấu rồi OK. Ở tab Table Design, đặt tên bảng là `BanHang`.

Bước này nhiều người bỏ qua. Làm nó thì sau này thêm dòng 14, 15… bảng tự nới ra, PivotTable chỉ cần làm mới là thấy dữ liệu mới.

## Bước 2: chèn PivotTable

Vẫn đứng trong bảng, chọn **Insert → PivotTable**. Nguồn đã là `BanHang`, chọn New Worksheet rồi OK. Bên phải hiện danh sách tên cột và bốn khung:

| Khung | Dùng để |
|---|---|
| Rows | Mỗi giá trị thành một dòng |
| Columns | Mỗi giá trị thành một cột |
| Values | Con số cần cộng, đếm, tính trung bình |
| Filters | Lọc cho cả báo cáo |

## Bước 3: trả lời câu hỏi đầu tiên

Kéo `Chi nhánh` vào Rows, `Doanh thu` vào Values. Kết quả:

| Chi nhánh | Tổng doanh thu |
|---|---|
| Gò Vấp | 4550000 |
| Thủ Đức | 3390000 |
| **Tổng** | **7940000** |

Kéo thêm `Mặt hàng` vào Columns:

| Chi nhánh | Balo | Bút | Vở | Tổng |
|---|---|---|---|---|
| Gò Vấp | 3150000 | 500000 | 900000 | 4550000 |
| Thủ Đức | 1750000 | 800000 | 840000 | 3390000 |
| **Tổng** | **4900000** | **1300000** | **1740000** | **7940000** |

Giờ em có câu trả lời đầy đủ hơn "Gò Vấp bán khá nhất": Gò Vấp hơn chủ yếu nhờ balo, còn bút thì Thủ Đức bán tốt hơn.

Để số dễ đọc, bấm chuột phải vào một con số, chọn **Number Format → Number**, bật dấu phân cách hàng nghìn, 0 chữ số lẻ. Dùng Number Format chứ không dùng Format Cells, vì định dạng sẽ giữ nguyên khi báo cáo đổi hình.

## Bước 4: xem theo tháng

Kéo `Mặt hàng` ra khỏi Columns để bỏ nó. Chuyển `Chi nhánh` từ Rows sang Columns, rồi kéo `Ngày` vào Rows. Excel bản mới thường tự gom theo tháng. Nếu chưa, bấm chuột phải vào một ngày → **Group** → chọn Months. Dữ liệu nhiều năm thì chọn cả Months và Years, không thì tháng 10 của hai năm bị cộng chung.

| Tháng | Gò Vấp | Thủ Đức | Tổng |
|---|---|---|---|
| 10 | 600000 | 1530000 | 2130000 |
| 11 | 1950000 | 810000 | 2760000 |
| 12 | 2000000 | 1050000 | 3050000 |

## Bước 5: đổi cách tính

Bấm chuột phải vào một con số:

- **Summarize Values By** → Sum, Count, Average, Max, Min.
- **Show Values As → % of Grand Total** để xem tỉ trọng. Balo chiếm 61,7% doanh thu, vở 21,9%, bút 16,4%.

Muốn thấy cả tiền lẫn phần trăm, kéo `Doanh thu` vào Values hai lần rồi đổi cách hiện của lần thứ hai.

## Bước 6: thêm nút lọc và biểu đồ

- **PivotTable Analyze → Insert Slicer**, chọn `Mặt hàng`. Bấm nút Balo thì cả báo cáo chỉ còn balo.
- **PivotTable Analyze → PivotChart**, chọn cột (Column) để so sánh chi nhánh. Đặt tiêu đề nói rõ nội dung: "Doanh thu quý 4/2026 theo chi nhánh (đồng)".

Một trang có hai PivotTable, một biểu đồ và vài nút Slicer đã là một dashboard dùng được. Muốn một Slicer điều khiển cả hai bảng, bấm chuột phải vào Slicer → Report Connections và đánh dấu cả hai.

## Lỗi hay gặp

**Sửa dữ liệu gốc mà báo cáo không đổi.** PivotTable không tự cập nhật như công thức. Bấm chuột phải → **Refresh**, hoặc Data → Refresh All.

**Kéo doanh thu vào mà ra số đếm.** Excel hiện "Count of Doanh thu" vì cột có ô trống hoặc ô chứa chữ. Sửa dữ liệu, Refresh, rồi đổi lại thành Sum.

**Không Group được theo tháng.** Trong cột ngày có ô là chữ. Lọc cột ngày ở bảng gốc, các ô chữ thường nằm cuối danh sách.

**Gõ đè lên số trong PivotTable.** Excel không cho, và như vậy là đúng. Số sai thì sửa ở bảng gốc.

## Bài tập

1. Lập PivotTable cho biết **tổng số lượng** từng mặt hàng. Mặt hàng nào bán nhiều cái nhất?
2. So với câu 1, mặt hàng nào có doanh thu cao nhất? Viết một câu giải thích cho sếp.
3. Thêm dòng `22/12/2026 | Thủ Đức | Balo | 6 | 2100000`, Refresh. Tổng doanh thu mới của Thủ Đức là bao nhiêu? Chi nhánh nào dẫn đầu?
4. Tính doanh thu **trung bình mỗi lần bán** của từng chi nhánh (dữ liệu gốc, chưa thêm dòng ở câu 3).

### Đáp án

1. Rows: Mặt hàng, Values: Số lượng (Sum). Bút 260, Vở 145, Balo 14. Bút nhiều nhất.
2. Balo, 4900000. Có thể viết: "Balo chỉ bán 14 cái nhưng chiếm 61,7% doanh thu vì đơn giá cao, nên hết hàng balo ảnh hưởng nhiều hơn hết bút."
3. Thủ Đức thành 5490000, vượt Gò Vấp (4550000). Nếu số không đổi, em chưa Refresh hoặc chưa làm Bước 1.
4. Đổi Summarize Values By thành Average. Gò Vấp khoảng 758333, Thủ Đức 565000. Mỗi chi nhánh có 6 lần bán.
