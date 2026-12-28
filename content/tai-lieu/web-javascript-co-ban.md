HTML cho trang web nội dung, CSS cho vẻ ngoài, còn JavaScript cho nó biết **làm việc**: bấm nút thì tính, gõ sai thì nhắc. Hết bài này em có một trang tính điểm trung bình chạy được. Em cần biết tạo một trang HTML đơn giản trước đã.

## Chỗ để thử code

Mở trình duyệt, bấm F12, chọn tab **Console**. Gõ từng dòng rồi Enter là thấy kết quả. Đoạn dài thì viết vào file `bai.js`, nối vào trang bằng `<script src="bai.js"></script>` đặt ngay trước `</body>`.

`console.log(...)` in ra Console, giống `print` của Python.

## Biến

```js
const ten = "Lan";
let diem = 7.5;
diem = diem + 1;
console.log(`Bạn ${ten} được ${diem} điểm`);
console.log(typeof ten, typeof diem);
```

```text ket-qua
Bạn Lan được 8.5 điểm
string number
```

- `const`: không gán lại được. Cứ dùng `const` trước.
- `let`: khi biết chắc giá trị sẽ đổi.
- `var`: cách viết cũ, em sẽ gặp trong code trên mạng nhưng không cần dùng.

Dấu huyền `` ` `` (phím ngay dưới Esc) cho phép chèn biến vào chuỗi bằng `${...}`.

## Cái bẫy đầu tiên: số hay chữ?

```js
console.log("5" + 3);
console.log("5" * 3);
console.log(Number("5") + 3);
console.log(5 == "5", 5 === "5");
```

```text ket-qua
53
15
8
true false
```

Ô nhập trên trang web **luôn trả về chuỗi**, kể cả khi người dùng gõ số. Cộng hai chuỗi là nối chúng lại. Nên trước khi tính, đổi sang số bằng `Number(...)`.

Khi so sánh, dùng `===` và `!==`. Hai dấu bằng `==` tự đổi kiểu trước khi so, đôi khi ra kết quả không ngờ.

## Điều kiện và hàm

```js
function xepLoai(diem) {
  if (diem >= 8) return "Giỏi";
  if (diem >= 6.5) return "Khá";
  if (diem >= 5) return "Đạt";
  return "Cần cố gắng";
}

console.log(xepLoai(8.2));
console.log(xepLoai(6.4));
```

```text ket-qua
Giỏi
Đạt
```

Gặp `return` là hàm kết thúc ngay, vì thế không cần `else`.

Em sẽ hay thấy kiểu viết hàm mũi tên: `const gapDoi = (x) => x * 2;`. Nó là hàm, chỉ viết gọn hơn.

## Mảng và vòng lặp

```js
const diem = [8, 6.5, 9, 4];

let tong = 0;
for (const d of diem) {
  tong += d;
}
console.log("Trung bình:", tong / diem.length);

const dat = diem.filter((d) => d >= 5);
const congMot = diem.map((d) => Math.min(d + 1, 10));
console.log(dat, congMot);

diem.push(10);
console.log(diem.length, diem[0], diem.at(-1));
```

```text ket-qua
Trung bình: 6.875
[ 8, 6.5, 9 ] [ 9, 7.5, 10, 5 ]
5 8 10
```

`filter` giữ lại phần tử thỏa điều kiện. `map` biến đổi từng phần tử, tạo mảng mới có cùng độ dài. Mảng gốc không đổi. (Console của trình duyệt có thể trình bày mảng hơi khác một chút.)

## Đối tượng: gom thông tin về một thứ

```js
const lop = [
  { ten: "Lan", diem: 9 },
  { ten: "Minh", diem: 6 },
  { ten: "An", diem: 7.5 },
];

lop.sort((a, b) => b.diem - a.diem);
for (const { ten, diem } of lop) {
  console.log(ten, diem);
}
```

```text ket-qua
Lan 9
An 7.5
Minh 6
```

Hàm trong `sort` trả số âm nếu `a` đứng trước, số dương nếu `b` đứng trước. `b.diem - a.diem` cho thứ tự giảm dần.

## Nối vào trang web

Tạo file `diem.html`:

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Tính điểm</title>
</head>
<body>
  <h1>Tính điểm trung bình</h1>
  <form id="bieu-mau">
    <label>Toán <input id="toan" type="number" min="0" max="10" step="0.1"></label>
    <label>Văn <input id="van" type="number" min="0" max="10" step="0.1"></label>
    <button>Tính</button>
  </form>
  <p id="ket-qua"></p>
  <script src="diem.js"></script>
</body>
</html>
```

Và file `diem.js` cùng thư mục:

```js
const form = document.querySelector("#bieu-mau");
const oToan = document.querySelector("#toan");
const oVan = document.querySelector("#van");
const ketQua = document.querySelector("#ket-qua");

form.addEventListener("submit", (suKien) => {
  suKien.preventDefault();
  if (oToan.value === "" || oVan.value === "") {
    ketQua.textContent = "Em nhập đủ hai môn đã nhé.";
    return;
  }
  const tb = (Number(oToan.value) + Number(oVan.value)) / 2;
  ketQua.textContent = `Trung bình: ${tb.toFixed(2)}`;
});
```

Ba bước này lặp lại trong hầu hết mọi trang web:

1. **Tìm** phần tử bằng `querySelector` (dấu `#` là tìm theo `id`).
2. **Nghe** sự kiện bằng `addEventListener`.
3. **Thay đổi** trang, ở đây qua `textContent`.

`preventDefault()` cần có vì mặc định, gửi biểu mẫu sẽ tải lại trang và kết quả biến mất ngay.

## Lỗi hay gặp

- **`Cannot read properties of null`.** `querySelector` không tìm thấy phần tử. Có thể sai `id`, hoặc thẻ `<script>` nằm trên đầu trang nên chạy trước khi phần tử kịp xuất hiện.
- **Kết quả là `NaN`.** Có một giá trị không đổi được thành số. In từng biến ra Console để tìm.
- **`Assignment to constant variable`.** Em gán lại một biến `const`. Đổi thành `let`.
- **`0.1 + 0.2` ra `0.30000000000000004`.** Không phải lỗi của em, máy tính lưu số thực gần đúng. Khi hiển thị thì dùng `toFixed`.
- **Sắp xếp số sai.** `[10, 9, 2].sort()` cho ra `[10, 2, 9]` vì mặc định so như chữ. Viết `sort((a, b) => a - b)`.
- **Dùng `innerHTML` với chữ người dùng gõ.** Kẻ xấu có thể chèn mã vào. Chỉ hiện chữ thì luôn dùng `textContent`.

## Bài tập

1. Viết hàm `doiNhietDo(c)` đổi độ C sang độ F: F = C × 9/5 + 32. Thử với 0, 37, 100.
2. Viết hàm `demNguyenAm(s)` đếm số chữ cái a, e, i, o, u trong chuỗi không dấu, không phân biệt hoa thường.
3. Cho mảng `[3, 8, 3, 1, 8, 3]`. Tạo đối tượng đếm số lần xuất hiện của mỗi số.
4. Làm trang có nút "Thích" và con số bên cạnh. Mỗi lần bấm, số tăng 1. Tải lại trang số **không** về 0. Gợi ý: tìm hiểu `localStorage`.

### Đáp án

**Bài 1, 2, 3.**

```js
const doiNhietDo = (c) => (c * 9) / 5 + 32;
console.log(doiNhietDo(0), doiNhietDo(37), doiNhietDo(100));

function demNguyenAm(s) {
  let dem = 0;
  for (const kyTu of s.toLowerCase()) {
    if ("aeiou".includes(kyTu)) dem++;
  }
  return dem;
}
console.log(demNguyenAm("Hoc Lap Trinh"));

const dem = {};
for (const x of [3, 8, 3, 1, 8, 3]) {
  dem[x] = (dem[x] ?? 0) + 1;
}
console.log(dem);
```

```text ket-qua
32 98.6 212
3
{ '1': 1, '3': 3, '8': 2 }
```

`dem[x] ?? 0` nghĩa là: nếu `dem[x]` chưa có thì lấy 0.

**Bài 4.** Trong HTML có `<button id="thich">Thích</button> <span id="so"></span>`. File JS:

```js
const nut = document.querySelector("#thich");
const o = document.querySelector("#so");
let so = Number(localStorage.getItem("so-thich") ?? 0);
o.textContent = so;

nut.addEventListener("click", () => {
  so++;
  o.textContent = so;
  localStorage.setItem("so-thich", so);
});
```

`localStorage` cất dữ liệu trong trình duyệt của chính máy đó. Bạn em mở trang ở máy khác sẽ thấy số 0. Muốn mọi người thấy chung một con số thì cần máy chủ, em sẽ gặp ở chặng sau.
