Xong bài này, em đổi được qua lại giữa thập phân, nhị phân và thập lục phân bằng giấy bút, cộng hai số nhị phân 8 bit và phát hiện tràn số. Phần này có trong IGCSE Computer Science (chủ đề Data representation) và phần nhị phân cũng có trong AP CSP. Lấy giấy ra, vì đổi hệ số đọc thì hiểu mà không viết thì quên.

## Vì sao máy tính dùng hệ 2?

Mạch điện tử phân biệt hai trạng thái, điện áp cao và thấp, dễ và chắc hơn nhiều so với mười mức. Hai trạng thái ghi là 1 và 0. Mỗi chữ số 0 hoặc 1 là một **bit**, 8 bit là một **byte**.

Hệ thập phân em dùng hằng ngày cũng chạy theo cùng quy tắc, chỉ khác cơ số:

- 347 = 3 × 100 + 4 × 10 + 7 × 1 (mỗi cột gấp 10 cột bên phải)
- Nhị phân: mỗi cột gấp **2** cột bên phải

Bảng tám cột này dùng suốt bài, em nên thuộc:

| 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|

## Nhị phân sang thập phân: cộng các cột có số 1

Đổi `01011010`:

| 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |

64 + 16 + 8 + 2 = **90**.

Mẹo kiểm tra: bit cuối cùng là 1 thì số lẻ, là 0 thì số chẵn.

## Thập phân sang nhị phân: trừ dần từ cột lớn

Đổi 181:

| Cột | Còn lại | Trừ được không? | Bit |
|---|---|---|---|
| 128 | 181 | Được, còn 53 | 1 |
| 64 | 53 | Không | 0 |
| 32 | 53 | Được, còn 21 | 1 |
| 16 | 21 | Được, còn 5 | 1 |
| 8 | 5 | Không | 0 |
| 4 | 5 | Được, còn 1 | 1 |
| 2 | 1 | Không | 0 |
| 1 | 1 | Được, còn 0 | 1 |

Kết quả `10110101`. Còn lại phải bằng 0, nếu không thì em trừ sai ở đâu đó.

Một cách khác là chia liên tiếp cho 2 và ghi số dư, rồi đọc số dư **từ dưới lên**. Chọn một cách và dùng cho quen.

8 bit chứa được các số từ 0 tới 255, tổng cộng 256 giá trị. Tổng quát, n bit có 2ⁿ giá trị, số lớn nhất là 2ⁿ − 1. Nhiều bạn mất điểm vì lẫn 255 với 256.

## Thập lục phân: cách viết gọn của nhị phân

`10110101` dài và dễ chép nhầm. Hệ 16 dùng 16 ký hiệu, từ 0 tới 9 rồi A tới F:

| Hex | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| Thập phân | 10 | 11 | 12 | 13 | 14 | 15 |
| Nhị phân | 1010 | 1011 | 1100 | 1101 | 1110 | 1111 |

Vì 16 = 2⁴, **một chữ số hex đúng bằng bốn bit**. Đổi nhị phân sang hex chỉ là cắt nhóm bốn từ phải sang trái:

```text
1011 0101
  B    5      →  B5
```

Hex sang thập phân: chữ số bên trái nhân 16. B5 = 11 × 16 + 5 = 181. Khớp với kết quả ở trên.

Thập phân sang hex: chia cho 16. 90 chia 16 được 5 dư 10, vậy 90 = `5A`.

Số nhị phân không đủ nhóm bốn thì thêm 0 vào **bên trái**: `110110` → `0011 0110` → `36`.

Em gặp hex ở mã màu (`#FF8000`: đỏ 255, xanh lá 128, xanh dương 0), địa chỉ MAC, địa chỉ IPv6 và thông báo lỗi. Người ta dùng hex vì ngắn, ít nhầm hơn. Máy tính **không** lưu bằng hex, nó vẫn lưu nhị phân. Đây là câu hỏi lý thuyết hay ra.

## Cộng nhị phân và tràn số

Bốn quy tắc:

- 0 + 0 = 0
- 0 + 1 = 1
- 1 + 1 = 0 nhớ 1
- 1 + 1 + 1 = 1 nhớ 1

Cộng 90 và 53:

```text
nhớ:  111
      01011010    (90)
    + 00110101    (53)
      --------
      10001111    (143)
```

Đổi lại để kiểm tra: 128 + 8 + 4 + 2 + 1 = 143. Đúng.

Cộng 181 và 90 thì sao? Tổng là 271, lớn hơn 255. Kết quả cần bit thứ chín: `1 0000 1111`. Thanh ghi 8 bit chỉ giữ được `00001111`, tức 15. Đó là **tràn số (overflow)**: kết quả lớn hơn giá trị lớn nhất mà số bit cho phép biểu diễn.

## Số âm bằng bù hai

Cột cao nhất đổi dấu, từ 128 thành −128:

| −128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 0 | 1 | 1 | 0 | 0 |

−128 + 64 + 32 + 8 + 4 = −20.

Cách viết −20: lấy 20 là `00010100`, đảo mọi bit thành `11101011`, cộng 1 thành `11101100`. Khoảng biểu diễn với 8 bit là từ −128 tới 127.

## Kiểm tra bài bằng Python

Làm tay xong thì để máy chấm:

```python
print(int("01011010", 2), int("B5", 16))
print(format(181, "08b"), format(90, "X"))
print(format(90 + 53, "08b"), (181 + 90) % 256)
print(format(-20 % 256, "08b"))
```

```text ket-qua
90 181
10110101 5A
10001111 15
11101100
```

Trong `format`, `08b` là nhị phân đủ 8 chữ số, `X` là hex viết hoa. Ở phòng thi không có Python, nên chỉ dùng để tự chấm.

## Lỗi hay gặp

- **Quên số 0 ở đầu.** Đề yêu cầu 8 bit thì 5 phải viết `00000101`, không phải `101`.
- **Cắt nhóm bốn từ bên trái.** Với `110110`, cắt trái ra `1101 10`, sai. Luôn cắt từ phải.
- **Không ghi hàng nhớ.** Đề bắt trình bày thì hàng nhớ có điểm.
- **Đọc bù hai như số thường.** `11101100` là 236 nếu không dấu, là −20 nếu bù hai. Đọc kỹ đề.

## Bài tập

1. Đổi sang thập phân: (a) `00101101`, (b) `11001000`.
2. Đổi sang nhị phân 8 bit: (a) 77, (b) 203.
3. Đổi: (a) `3F` sang thập phân, (b) `11101001` sang hex, (c) 172 sang hex.
4. Cộng `01101110` + `01000111`, đổi cả ba số sang thập phân để kiểm tra.
5. Cộng `11010000` + `01010000` trong thanh ghi 8 bit. Kết quả lưu lại là gì? Gọi tên hiện tượng.
6. Viết −45 theo bù hai 8 bit.
7. Vì sao lập trình viên viết màu là `#1E90FF` thay vì 24 chữ số nhị phân? Trả lời hai ý.

### Đáp án

1. (a) 32 + 8 + 4 + 1 = 45. (b) 128 + 64 + 8 = 200.
2. (a) 77 = 64 + 8 + 4 + 1 → `01001101`. (b) 203 = 128 + 64 + 8 + 2 + 1 → `11001011`.
3. (a) 3 × 16 + 15 = 63. (b) `1110 1001` → `E9`. (c) 172 = 10 × 16 + 12 → `AC`.
4. 110 + 71 = 181 → `10110101`.
5. 208 + 80 = 288, vượt 255. Lưu lại `00100000` (32) và mất bit nhớ. Đó là tràn số.
6. 45 = `00101101`, đảo thành `11010010`, cộng 1 thành `11010011`. Kiểm tra: −128 + 64 + 16 + 2 + 1 = −45.
7. Ngắn hơn, chỉ 6 ký tự; và dễ đọc, dễ chép, ít nhầm hơn. Đổi qua nhị phân cũng nhanh vì mỗi chữ số là 4 bit. Trả lời "máy chạy nhanh hơn" là sai.
