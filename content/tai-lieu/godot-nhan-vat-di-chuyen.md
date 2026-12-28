Kết thúc bài này em có một nhân vật chạy trái phải, nhảy và đứng được trên bục trong Godot 4. Toàn bộ code dưới 30 dòng, viết bằng GDScript **có khai báo kiểu**. Em cần biết biến, `if` và hàm ở mức cơ bản; học qua Python thì GDScript trông rất quen.

Tải Godot tại godotengine.org, chọn bản thường (không phải .NET), từ 4.3 trở lên. Giải nén là chạy, không cần cài.

## Hiểu nhanh: nút và cảnh

Trong Godot mọi thứ là **nút** (node). Nút xếp thành cây cha con, lưu lại thành một **cảnh** (scene). Nhân vật của em là một cảnh nhỏ gồm ba nút:

| Nút | Việc của nó |
| --- | --- |
| `CharacterBody2D` | thân nhân vật, biết di chuyển và va chạm |
| `Sprite2D` | hình ảnh nhìn thấy |
| `CollisionShape2D` | vùng va chạm, **không** nhìn thấy khi chơi |

Hình vẽ và vùng va chạm là hai thứ tách rời. Có hình mà thiếu vùng va chạm thì nhân vật rơi xuyên sàn.

## Bước 1: dựng nhân vật

1. Tạo dự án mới. Ở khung **Scene**, bấm **Other Node**, tìm `CharacterBody2D` rồi bấm **Create**. Đổi tên nút thành `NhanVat`.
2. Bấm chuột phải vào `NhanVat`, chọn **Add Child Node**, thêm `Sprite2D`. Kéo file `icon.svg` có sẵn từ khung FileSystem vào ô **Texture**. Icon rộng 128 điểm ảnh; ở mục **Transform**, đặt **Scale** là 0.5 cả hai chiều.
3. Thêm tiếp nút con `CollisionShape2D`. Ở ô **Shape**, chọn **New RectangleShape2D**, đặt **Size** là 64 × 64 cho khớp hình.
4. Lưu cảnh (Ctrl+S) với tên `nhan_vat.tscn`.

## Bước 2: dựng sàn

1. Tạo cảnh mới, chọn **2D Scene**, đổi tên thành `ManChoi`, lưu là `man_choi.tscn`.
2. Thêm nút con `StaticBody2D`, đặt tên `San`. Đây là vật đứng yên.
3. Cho `San` hai nút con: `CollisionShape2D` có hình chữ nhật 1000 × 40, và `ColorRect` cùng kích thước để nhìn thấy sàn. Đặt **Position** của `ColorRect` là (−500, −20) để trùng với vùng va chạm, vì `ColorRect` tính từ góc trên trái còn vùng va chạm tính từ tâm.
4. Đặt **Position** của `San` là (576, 600).
5. Kéo `nhan_vat.tscn` từ FileSystem thả vào khung nhìn, đặt ở (576, 300).

Trong Godot 2D, trục y hướng **xuống**. Số y càng lớn thì càng thấp.

## Bước 3: khai báo phím

Vào **Project → Project Settings → Input Map**. Gõ tên hành động rồi bấm **Add**, sau đó bấm dấu + để gán phím:

| Hành động | Phím |
| --- | --- |
| `trai` | A và mũi tên trái |
| `phai` | D và mũi tên phải |
| `nhay` | phím cách |

Đặt tên hành động thay vì viết thẳng phím vào code thì sau này thêm tay cầm chơi game không phải sửa code.

## Bước 4: viết code

Mở cảnh `nhan_vat.tscn`, chọn nút `NhanVat`, bấm biểu tượng cuộn giấy để gắn script mới. Xóa hết code mẫu và viết:

```gdscript
extends CharacterBody2D

const TOC_DO: float = 300.0
const LUC_NHAY: float = -400.0

func _physics_process(delta: float) -> void:
	# 1. Trọng lực: đang ở trên không thì rơi nhanh dần
	if not is_on_floor():
		velocity += get_gravity() * delta

	# 2. Nhảy: chỉ khi vừa bấm và đang đứng trên sàn
	if Input.is_action_just_pressed("nhay") and is_on_floor():
		velocity.y = LUC_NHAY

	# 3. Chạy ngang: huong là -1, 0 hoặc 1
	var huong: float = Input.get_axis("trai", "phai")
	velocity.x = huong * TOC_DO

	# 4. Di chuyển và xử lý va chạm
	move_and_slide()
```

Mở lại `man_choi.tscn`, bấm F6 để chạy cảnh hiện tại. Nhân vật rơi xuống sàn, chạy và nhảy được.

## Đọc lại từng phần

**`: float` và `-> void`** là khai báo kiểu. Không viết thì game vẫn chạy. Viết ra thì Godot báo lỗi ngay lúc em gõ nhầm, thay vì để game hỏng lúc đang chơi. Trình soạn thảo cũng gợi ý lệnh chính xác hơn.

**`_physics_process`** được Godot gọi đều đặn, mặc định 60 lần mỗi giây. `delta` là thời gian giữa hai lần gọi, khoảng 0,0167 giây.

**`velocity`** là vận tốc, có sẵn trong `CharacterBody2D`, tính bằng điểm ảnh mỗi giây. `TOC_DO = 300` nghĩa là một giây đi được 300 điểm ảnh.

**Vì sao `LUC_NHAY` âm?** Vì y hướng xuống, đi lên là số âm.

**Vì sao trọng lực nhân `delta` mà chạy ngang thì không?** Trọng lực làm *vận tốc thay đổi* từng chút theo thời gian, nên phải nhân `delta`. Còn chạy ngang ta đặt thẳng vận tốc. Bên trong, `move_and_slide()` đã tự nhân thời gian giúp rồi; em nhân thêm lần nữa thì nhân vật gần như đứng yên.

**Nhảy cao bao nhiêu?** Trọng lực mặc định là 980. Công thức vật lý: v² / (2g) = 400² / 1960, khoảng 82 điểm ảnh. Đo thật trong game sẽ nhỉnh hơn một chút, vì máy tính từng nhịp 1/60 giây. Nhớ con số này khi đặt bục: cao quá chừng đó thì nhảy không tới.

## Bước 5: chạy mượt hơn

Hiện giờ nhân vật đạt tốc độ tối đa tức thì và phanh cứng đờ. Thêm hằng số `GIA_TOC` rồi thay phần 3 bằng `move_toward`, hàm tiến dần tới đích với bước nhảy cho trước:

```gdscript
const GIA_TOC: float = 1500.0

func chay_ngang(delta: float) -> void:
	var huong: float = Input.get_axis("trai", "phai")
	velocity.x = move_toward(velocity.x, huong * TOC_DO, GIA_TOC * delta)
```

Trong `_physics_process`, gọi `chay_ngang(delta)` ở chỗ phần 3 cũ. Với 1500, nhân vật mất 300 / 1500 = 0,2 giây để đạt tốc độ tối đa. Đặt 400 thì có cảm giác trượt trên băng.

## Lỗi hay gặp

- **Nhân vật rơi xuyên sàn.** Một trong hai bên thiếu `CollisionShape2D`, hoặc có nút mà ô Shape còn trống. Bật **Debug → Visible Collision Shapes** để nhìn thấy các vùng va chạm.
- **Báo lỗi `The InputMap action "trai" doesn't exist`.** Tên trong code và trong Input Map không khớp từng chữ.
- **Nhảy được giữa không trung.** Quên `and is_on_floor()`.
- **Màn hình trống khi bấm F5.** F5 chạy cảnh chính của dự án, F6 chạy cảnh đang mở. Lần đầu bấm F5, Godot sẽ hỏi chọn cảnh chính: chọn `man_choi.tscn`.
- **Lỗi thụt lề.** GDScript phân khối bằng thụt lề như Python. Đừng trộn dấu Tab với dấu cách trong cùng một file.
- **`get_gravity` báo không tồn tại.** Em đang dùng bản trước 4.3. Cập nhật Godot.

## Bài tập

1. Tìm giá trị `LUC_NHAY` để nhân vật nhảy cao khoảng 160 điểm ảnh. Tính trước rồi mới thử.
2. Cho hình quay mặt theo hướng chạy.
3. Nếu rơi khỏi màn hình (y lớn hơn 1000), đưa nhân vật về chỗ xuất phát.
4. Cho nhảy hai lần: đang ở trên không vẫn nhảy thêm được đúng một lần.

### Đáp án

**Bài 1.** v² = 2 × 980 × 160 = 313 600, nên v = 560. Đặt `LUC_NHAY = -560.0`. Cao gấp đôi không có nghĩa là lực gấp đôi.

**Bài 2.** Thêm dòng khai báo ở đầu, phần còn lại đặt sau khi tính `huong`:

```gdscript
@onready var hinh: Sprite2D = $Sprite2D

func quay_mat(huong: float) -> void:
	if huong != 0.0:
		hinh.flip_h = huong < 0.0
```

Kiểm tra khác 0 để khi thả phím, nhân vật giữ nguyên hướng đang nhìn.

**Bài 3.** Nhớ vị trí ban đầu lúc cảnh sẵn sàng. Đặt lại cả vận tốc, nếu không nhân vật quay về nhưng vẫn đang lao xuống.

```gdscript
var vi_tri_dau: Vector2

func _ready() -> void:
	vi_tri_dau = global_position

func kiem_tra_roi() -> void:
	if global_position.y > 1000.0:
		global_position = vi_tri_dau
		velocity = Vector2.ZERO
```

**Bài 4.** Đếm số lần nhảy còn lại, chạm sàn thì nạp lại.

```gdscript
const SO_LAN_NHAY: int = 2
var con_nhay: int = SO_LAN_NHAY

func xu_ly_nhay() -> void:
	if is_on_floor():
		con_nhay = SO_LAN_NHAY
	if Input.is_action_just_pressed("nhay") and con_nhay > 0:
		velocity.y = LUC_NHAY
		con_nhay -= 1
```

Thử thêm: bước hụt khỏi bục rồi mới bấm nhảy thì em được mấy lần? Vẫn là hai. Muốn chỉ còn một lần thì phải trừ bớt khi vừa rời sàn, em tự nghĩ tiếp nhé.
