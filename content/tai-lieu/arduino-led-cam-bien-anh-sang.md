Trời tối thì đèn tự bật, trời sáng thì đèn tự tắt. Em sẽ làm đúng cái đèn đó với một mạch Arduino Uno, vài linh kiện nhỏ và khoảng 20 dòng code. Bài chia ba chặng: đèn nháy, đọc ánh sáng, rồi ghép hai thứ lại.

## Cần chuẩn bị

| Linh kiện | Số lượng | Ghi chú |
| --- | --- | --- |
| Arduino Uno và cáp USB | 1 | bản tương thích cũng được |
| Bo cắm dây (breadboard) | 1 | |
| Đèn LED 5 mm | 1 | màu nào cũng được |
| Điện trở 220 Ω | 1 | cho LED (330 Ω cũng ổn) |
| Quang trở (LDR) | 1 | hai chân, mặt có đường ngoằn ngoèo |
| Điện trở 10 kΩ | 1 | đi với quang trở |
| Dây cắm | khoảng 8 | |

Chưa có linh kiện thì em mô phỏng trên Tinkercad Circuits hoặc Wokwi, chạy ngay trên trình duyệt.

**An toàn:** chỉ dùng nguồn USB 5V. Không bao giờ nối mạch này vào ổ điện trong nhà. Rút cáp USB trước khi thay đổi dây.

## Chặng 1: đèn LED nháy

LED chỉ cho dòng điện đi một chiều. **Chân dài là cực dương (+)**, chân ngắn là cực âm (−).

| Từ | Tới |
| --- | --- |
| Chân số 9 của Arduino | một đầu điện trở 220 Ω |
| Đầu còn lại của điện trở | chân dài của LED |
| Chân ngắn của LED | chân GND |

Vì sao phải có điện trở? LED gần như không tự hạn chế dòng. Lấy LED đỏ khoảng 2V làm ví dụ: 5V trừ 2V còn 3V rơi trên điện trở, chia 220 Ω ra chừng 14 mA. Mức đó an toàn cho cả LED lẫn chân Arduino. Bỏ điện trở đi, dòng tăng vọt, có thể cháy LED hoặc hỏng chân mạch.

```arduino
const int CHAN_LED = 9;

void setup() {
  pinMode(CHAN_LED, OUTPUT);
}

void loop() {
  digitalWrite(CHAN_LED, HIGH);
  delay(500);
  digitalWrite(CHAN_LED, LOW);
  delay(500);
}
```

`setup()` chạy một lần khi cấp điện. `loop()` chạy đi chạy lại mãi mãi. `delay(500)` là chờ 500 mili giây, tức nửa giây.

Trong Arduino IDE: chọn **Tools → Board → Arduino Uno**, chọn cổng ở **Tools → Port**, rồi bấm nút mũi tên để nạp.

## Chặng 2: đọc ánh sáng

Quang trở là điện trở thay đổi theo ánh sáng: **sáng thì điện trở giảm, tối thì tăng**. Nhưng Arduino không đo được điện trở, nó chỉ đo điện áp. Nên ta ghép quang trở với một điện trở cố định thành **mạch chia áp**.

Giữ nguyên mạch LED, nối thêm:

| Từ | Tới |
| --- | --- |
| Chân 5V | một chân quang trở |
| Chân còn lại của quang trở | chân A0 |
| Chân A0 (cùng hàng trên bo cắm) | một đầu điện trở 10 kΩ |
| Đầu còn lại của điện trở 10 kΩ | chân GND |

`analogRead(A0)` cho số từ 0 (0V) tới 1023 (5V). Thử tính với vài giá trị của quang trở để đoán trước kết quả:

```python
for ten, r_ldr in [("rất tối", 200_000), ("trong phòng", 10_000), ("dưới đèn bàn", 1_000)]:
    dien_ap = 5 * 10_000 / (10_000 + r_ldr)
    print(f"{ten}: {dien_ap:.2f} V, đọc được khoảng {dien_ap / 5 * 1023:.0f}")
```

```text ket-qua
rất tối: 0.24 V, đọc được khoảng 49
trong phòng: 2.50 V, đọc được khoảng 512
dưới đèn bàn: 4.55 V, đọc được khoảng 930
```

Vậy với cách nối này, **càng sáng số càng lớn**. Các giá trị điện trở trên là ví dụ, quang trở của em sẽ khác. Phải đo thật:

```arduino
const int CHAN_ANH_SANG = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int anhSang = analogRead(CHAN_ANH_SANG);
  Serial.println(anhSang);
  delay(200);
}
```

Mở **Tools → Serial Monitor**, chọn tốc độ 9600. Ghi lại hai số: lúc để bình thường và lúc lấy tay che kín. Ví dụ em đọc được 600 và 150 thì chọn **ngưỡng** ở giữa, khoảng 375.

## Chặng 3: đèn tự bật khi trời tối

Cách đầu tiên ai cũng nghĩ ra là: nhỏ hơn ngưỡng thì bật, không thì tắt. Cách đó chạy được, nhưng lúc chập tối số đọc nhảy quanh ngưỡng, 374, 376, 373, 377, và đèn nhấp nháy liên tục.

Cách sửa: dùng **hai ngưỡng**. Tối hẳn mới bật, sáng hẳn mới tắt, ở giữa thì giữ nguyên.

```arduino
const int CHAN_LED = 9;
const int CHAN_ANH_SANG = A0;
const int NGUONG_TOI = 330;    // thay bằng số em đo được
const int NGUONG_SANG = 420;

bool denDangBat = false;

void setup() {
  pinMode(CHAN_LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int anhSang = analogRead(CHAN_ANH_SANG);

  if (anhSang < NGUONG_TOI) {
    denDangBat = true;
  } else if (anhSang > NGUONG_SANG) {
    denDangBat = false;
  }

  digitalWrite(CHAN_LED, denDangBat ? HIGH : LOW);
  Serial.print(anhSang);
  Serial.println(denDangBat ? "  BAT" : "  TAT");
  delay(100);
}
```

Che tay lên quang trở: đèn sáng. Bỏ tay ra: đèn tắt. Tủ lạnh và máy lạnh cũng dùng mẹo hai ngưỡng này để khỏi bật tắt liên tục.

Một điều nhỏ: đừng đặt LED chiếu thẳng vào quang trở. Đèn bật làm quang trở tưởng trời sáng, tắt đèn, rồi lại thấy tối.

## Nếu em dùng Yolo:Bit

Ý tưởng giữ nguyên, có ba điểm khác:

- Mạch có sẵn cảm biến ánh sáng và đèn, nên chặng này không cần nối dây.
- Lập trình bằng khối lệnh hoặc Python, không phải C++. Tìm khối đọc cường độ ánh sáng trong nhóm cảm biến.
- Thang số đọc được khác Arduino Uno. Đừng chép ngưỡng 330 và 420, hãy in ra màn hình rồi tự chọn. Nếu gắn cảm biến ngoài thì dùng mức điện áp 3,3V, đừng đưa 5V vào chân tín hiệu.

## Lỗi hay gặp

- **LED không sáng.** Mười lần thì phần lớn là cắm ngược chân. Đảo lại thử.
- **Số đọc luôn là 0 hoặc luôn 1023.** Thiếu một nhánh của mạch chia áp. Luôn 0: hở phía 5V. Luôn sát 1023: hở phía GND.
- **Số nhảy lung tung.** Chân A0 đang để hở, dây chưa chạm hàng với quang trở.
- **Serial Monitor hiện ký tự lạ.** Tốc độ ở góc cửa sổ khác với số trong `Serial.begin`.
- **Không nạp được code.** Sai cổng, hoặc cáp USB chỉ sạc chứ không truyền dữ liệu. Đổi cáp.
- **Đèn làm ngược ý.** Em nối quang trở và điện trở 10 kΩ đổi chỗ, nên càng sáng số càng nhỏ. Đổi dây hoặc đảo hai điều kiện.

## Bài tập

1. Cho LED nháy hai lần nhanh rồi nghỉ một giây, lặp lại.
2. Thêm LED thứ hai ở chân 10 sáng khi trời sáng, tắt khi trời tối (ngược với đèn kia).
3. Trời càng tối đèn càng sáng, thay đổi từ từ chứ không bật tắt. Gợi ý: `analogWrite` và `map`.
4. Đèn chỉ bật khi trời tối **liên tục 2 giây**, để bóng tay lướt qua không làm đèn sáng. Không dùng `delay(2000)`.

### Đáp án

**Bài 1.** Trong `loop()`, viết hai lần cụm bật, chờ 100, tắt, chờ 100, rồi `delay(1000);`. Dùng vòng `for` cho gọn cũng được.

**Bài 2.** Nối LED 2 giống LED 1, có điện trở 220 Ω riêng. Thêm `digitalWrite(10, denDangBat ? LOW : HIGH);` và `pinMode(10, OUTPUT);`.

**Bài 3.** Chân 9 trên Uno có dấu `~`, tức là điều chỉnh được độ sáng từ 0 tới 255. Thay 150 và 600 bằng số em đo.

```arduino
const int CHAN_LED = 9;

void setup() {
  pinMode(CHAN_LED, OUTPUT);
}

void loop() {
  int anhSang = analogRead(A0);
  int doSang = map(anhSang, 150, 600, 255, 0);
  analogWrite(CHAN_LED, constrain(doSang, 0, 255));
  delay(20);
}
```

`map` có thể trả số ngoài khoảng 0–255 khi trời tối hoặc sáng hơn mức em đo, nên cần `constrain` chặn lại.

**Bài 4.** `millis()` cho biết mạch đã chạy bao nhiêu mili giây. Ghi lại lần cuối thấy trời còn sáng, rồi xem đã qua bao lâu.

```arduino
const int CHAN_LED = 9;
const int NGUONG_TOI = 330;
unsigned long lanCuoiSang = 0;

void setup() {
  pinMode(CHAN_LED, OUTPUT);
}

void loop() {
  if (analogRead(A0) >= NGUONG_TOI) {
    lanCuoiSang = millis();
  }
  bool toiDuLau = millis() - lanCuoiSang >= 2000;
  digitalWrite(CHAN_LED, toiDuLau ? HIGH : LOW);
}
```
