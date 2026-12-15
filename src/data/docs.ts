export type DocBlock =
  | { kind: 'h2'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'code'; title: string; lang: 'gdscript' | 'json' | 'text'; code: string; explain?: string[] }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'callout'; tone: 'tip' | 'warn'; title: string; text: string }
  | { kind: 'checklist'; title: string; items: string[] };

export interface DocArticle {
  slug: string;
  title: string;
  summary: string;
  level: string;
  duration: string;
  tags: string[];
  blocks: DocBlock[];
}

const WORSE_AND_WORSE: DocArticle = {
  slug: 'lap-trinh-game-2d-worse-and-worse',
  title: 'Làm game 2D từ tranh vẽ tay: dự án Worse and Worse',
  summary:
    'Lộ trình 16 buổi học Godot 4 và GDScript để biến tranh chì của chính bạn thành game đi lại, nói chuyện, có thanh chỉ số và kết thúc. Tự gõ mọi dòng code, không dùng AI viết hộ.',
  level: 'Mới bắt đầu, từ lớp 6',
  duration: '16 buổi × 90 phút',
  tags: ['Godot 4', 'GDScript', 'Game 2D'],
  blocks: [
    { kind: 'h2', text: 'Bạn sẽ làm ra gì?' },
    {
      kind: 'p',
      text: 'Sau 16 buổi (1 buổi/tuần, khoảng 4 tháng), bạn có một bản demo chơi được 10–15 phút: nhân vật đi bằng WASD, nói chuyện với NPC có chân dung, 3 thanh chỉ số, vòng ngày – đêm, một giấc mơ kỳ lạ và một cái kết. Mọi hình ảnh đều do bạn vẽ bằng bút chì rồi chụp lại.',
    },
    {
      kind: 'list',
      items: [
        'Mỗi buổi chỉ thêm 10–30 dòng code mới, và cuối buổi luôn có một thứ chơi được.',
        'Thầy giải thích và gợi ý, bạn là người gõ. Khi gặp lỗi, thầy hỏi "dòng đỏ nói gì?" thay vì sửa hộ.',
        'Học 2 buổi/tuần thì lộ trình rút còn khoảng 2 tháng.',
        'Cần: máy Windows, điện thoại để chụp tranh, bút chì 2B–4B, giấy A4 trắng trơn.',
      ],
    },

    { kind: 'h2', text: 'Vì sao chọn Godot 4?' },
    {
      kind: 'p',
      text: 'Godot miễn phí, báo lỗi rõ dòng nào sai, và làm tốt kiểu game đi lại góc nhìn từ trên xuống có hội thoại và chỉ số (như Omori). GDScript là code thật, cú pháp gần Python, nên biến, if, vòng lặp, hàm bạn học ở đây dùng tiếp được khi học Python.',
    },
    {
      kind: 'table',
      head: ['Công cụ', 'Cách lập trình', 'Hợp game kiểu Omori', 'Điểm vướng'],
      rows: [
        ['Godot 4 (chọn)', 'Gõ code GDScript', 'Tốt', 'Phải gõ tiếng Anh, 3–4 buổi đầu chậm'],
        ['Scratch', 'Kéo thả khối lệnh', 'Kém: hội thoại dài, nhiều cảnh, lưu chỉ số rất rối', 'Nhanh chạm trần, không học được code thật'],
        ['GDevelop', 'Bảng sự kiện, không gõ code', 'Khá', 'Học logic nhưng khó chuyển lên ngôn ngữ thật'],
        ['RPG Maker MZ', 'Chọn sự kiện từ menu', 'Rất tốt', 'Trả phí, phải theo khung ô vuông, ít lập trình'],
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Mẹo cho người mới',
      text: 'Đọc thẻ code giấy rồi tự gõ, đừng copy-paste. Đặt tên biến tiếng Anh ngắn (speed, day, tired, talk, lines) và dán bảng từ vựng cạnh máy. Nếu sau buổi 4 vẫn thấy gõ code quá nặng, bạn có thể chuyển sang GDevelop làm Chapter 1 rồi quay lại Godot sau. Tranh vẽ dùng lại được nguyên vẹn.',
    },

    { kind: 'h2', text: 'Chọn phạm vi nhỏ để xong sớm' },
    {
      kind: 'p',
      text: 'Kịch bản đầy đủ có 2 chapter, khoảng 29 ngày, hơn 8 nhân vật và 4 ending: quá lớn cho game đầu tay. Bản demo chỉ làm Chapter 1 đến Day 15. Cắt nhỏ không phải bỏ ý tưởng, mà để có một game chạy được sớm và giữ hứng thú. Để 13 ngày đầu không quá dài, gộp thành 5 ngày chơi được (Day 1, 4, 8, 11, 13) và hiện chữ "Vài ngày sau…" ở giữa.',
    },
    {
      kind: 'table',
      head: ['Hạng mục', 'Có trong demo 1', 'Để phiên bản sau'],
      rows: [
        ['Bối cảnh', 'Phòng ngủ, phòng khách, thế giới giấc mơ', 'Lớp học ngoài đời, các ác mộng khác'],
        ['Hệ thống', 'Đi 4 hướng, hội thoại có chân dung, 3 thanh chỉ số, lựa chọn, vòng ngày – đêm', 'Lớp học khóa lưỡng phân, rượt đuổi'],
        ['Cốt truyện', 'Day 1–13, Day 14 gặp Clocky, Day 15 gặp Dream Catchers', 'Chapter 2'],
        ['Ending', 'Bad Ending (thanh Mệt mỏi đầy)', 'Các ending còn lại'],
      ],
    },

    { kind: 'h2', text: 'Đưa tranh vẽ tay vào game' },
    {
      kind: 'p',
      text: 'Quy trình: vẽ bút chì trên giấy, chụp bằng điện thoại, làm nền trong suốt bằng Krita (miễn phí), xuất PNG, kéo vào Godot. Nét chì xám giữ nguyên chất riêng của bạn, không bị ép thành pixel art.',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        'Vẽ đúng giấy: giấy trắng trơn A4, không dùng giấy kẻ ô (lưới ô sẽ lộ trong game). Chì 2B–4B, tô viền đậm. Mỗi nhân vật vẽ riêng, cách nhau ít nhất 3 cm, cao khoảng 8–10 cm.',
        'Chụp hoặc scan: dùng Microsoft Lens hoặc Adobe Scan ở chế độ Tài liệu. Chụp thẳng từ trên, ánh sáng ban ngày, không có bóng tay. Scan thì chọn 300 dpi.',
        'Làm sạch trong Krita: Filter → Adjust → Levels, kéo nút trắng sang trái đến khi nền giấy trắng tinh. Rồi Filter → Colors → Color to Alpha, chọn màu trắng: nền biến mất, chỉ còn nét chì.',
        'Tô màu nếu muốn: tạo layer mới nằm dưới layer nét chì. Hoặc để đen trắng cho ma mị.',
        'Đặt cỡ và đặt tên: game chạy 1280×720. Nhân vật cao 160–200 px, nền 1280×720, chân dung hội thoại cao khoảng 400 px. Tên file tiếng Anh không dấu: fish_walk_down_1.png, bg_fish_room.png, portrait_fish_confused.png.',
        'Animation đi: lúc đầu chỉ cần 4 hướng × 1 hình, cho nhân vật nhún nhẹ bằng code. Khi quen, vẽ thêm 2 hình bước chân mỗi hướng bằng cách áp giấy lên cửa kính để đồ lại hình gốc, chỉ đổi chân và tay.',
        'Nhập vào Godot: kéo PNG vào thư mục res://art/. Giữ bộ lọc mặc định Linear (Nearest dành cho pixel art, sẽ làm nét chì răng cưa). Nhân vật dùng AnimatedSprite2D, nền dùng Sprite2D.',
        'Kiểm tra độ rõ: đứng xa 1 mét nhìn màn hình. Nếu nét mờ thì vẽ lại đậm hơn, đừng sửa bằng phần mềm.',
      ],
    },
    {
      kind: 'p',
      text: 'Danh sách tranh cho demo 1: nhân vật chính 4 hướng; mẹ và em trai (mỗi người 1 hình); 5 Dream Catchers; 3 nền (phòng ngủ, phòng khách, giấc mơ); chân dung nhân vật chính 3 biểu cảm (bình thường, bối rối, sợ) và chân dung mỗi NPC; khung 3 thanh chỉ số và khung hộp thoại.',
    },

    { kind: 'h2', text: 'Lộ trình 16 buổi' },
    {
      kind: 'p',
      text: '4 giai đoạn, mỗi giai đoạn 4 buổi, kết thúc bằng một mốc chơi thử được. Tranh vẽ là bài về nhà nên buổi sau luôn có hình mới để đưa vào game.',
    },
    {
      kind: 'table',
      head: ['Buổi', 'Mục tiêu', 'Khái niệm', 'Sản phẩm cuối buổi', 'Vẽ ở nhà'],
      rows: [
        ['1', 'Cài Godot, hiểu Scene và Node', 'Node, Scene, tọa độ x/y', 'Tranh nhân vật đứng giữa màn hình', 'Nhân vật 4 hướng'],
        ['2', 'Đi bằng WASD / mũi tên', 'Biến, float, Vector2, _physics_process, Input Map', 'Nhân vật đi khắp màn hình', 'Nền phòng ngủ'],
        ['3', 'Không đi xuyên tường', 'CharacterBody2D, CollisionShape2D, move_and_slide()', 'Đi trong phòng, bị chặn bởi giường, bàn', 'Phòng khách, mẹ, em trai'],
        ['4', 'Quay đúng hướng khi đi', 'if / elif / else, hàm tự viết, AnimatedSprite2D', 'Mốc 1: đi quanh 2 phòng, qua cửa', 'Chân dung 3 biểu cảm'],
        ['5', 'Hộp thoại 1 câu', 'CanvasLayer, Panel, Label, @onready', 'Hộp thoại đúng mẫu', 'Khung hộp thoại'],
        ['6', 'Hội thoại nhiều câu', 'Array, chỉ số, Dictionary', 'Đoạn mở đầu Day 1', 'Chân dung mẹ, em trai'],
        ['7', 'Đến gần NPC bấm E', 'Area2D, signal, group', 'Nói chuyện được với 2 NPC', 'Clocky, Jeppy'],
        ['8', 'Tự viết kịch bản không sửa code', 'Đọc file JSON, vòng lặp for', 'Mốc 2: Day 1 có 3–4 đoạn hội thoại', 'Boisvert, Runner, Eyeless'],
        ['9', '3 thanh chỉ số', 'Autoload, clampi, ProgressBar, signal', 'Thanh chỉ số có khung vẽ tay', 'Khung 3 thanh, biểu tượng'],
        ['10', 'Lựa chọn làm đổi chỉ số', 'Hàm có tham số, match', 'Cố làm hài lòng thì Chú ý giảm, Mệt mỏi tăng', 'Nền giấc mơ'],
        ['11', 'Vòng ngày: ngủ rồi sang ngày mới', 'Chuyển scene, giữ dữ liệu qua scene', 'Day 1 → Day 13, màn "Vài ngày sau…"', 'Khung cửa sổ có bóng ma'],
        ['12', 'Day 14–15: giấc mơ', 'CanvasModulate, Tween, điều kiện theo ngày', 'Mốc 3: chơi liền Day 1 → Day 15', 'Màn hình tiêu đề'],
        ['13', 'Dream Catchers có hành vi riêng', 'distance_to, hướng nhìn, Timer', 'Runner chạy nhanh, Boisvert làm tối màn hình', 'Màn Bad Ending'],
        ['14', 'Âm thanh và không khí', 'AudioStreamPlayer, AnimationPlayer', 'Tiếng đồng hồ, tiếng giấy tự ghi âm bằng điện thoại', 'Bìa game'],
        ['15', 'Menu, cảnh báo, Bad Ending, lưu game', 'ConfigFile, Button', 'Game có đầu có cuối', '—'],
        ['16', 'Xuất game, cho bạn bè chơi thử', 'Export Windows / Web', 'Mốc 4: demo hoàn chỉnh, buổi "ra mắt"', 'Ý tưởng Chapter 2'],
      ],
    },
    {
      kind: 'p',
      text: 'Nhịp một buổi 90 phút: 10 phút xem tranh mới và đưa vào game; 15 phút học khái niệm bằng ví dụ trong chính game của bạn; 45 phút tự gõ theo thẻ code; 15 phút chơi thử, tự tìm 1 lỗi và sửa; 5 phút ghi nhật ký dev (học gì, lỗi nào khó nhất) và sao lưu dự án thành WorseAndWorse_b05.zip.',
    },

    { kind: 'h2', text: 'Cấu trúc project và code mẫu' },
    {
      kind: 'p',
      text: 'Đây là code tham khảo để bạn đối chiếu sau khi đã tự thử. Đừng chép nguyên: hãy đọc phần giải thích rồi tự gõ lại, đổi tên và số theo ý bạn. Logic (chỉ số, ngày) nằm trong GameState, tách khỏi phần hiển thị.',
    },
    {
      kind: 'code',
      title: 'Cấu trúc thư mục',
      lang: 'text',
      code: `res://
  art/          characters/  backgrounds/  portraits/  ui/
  audio/
  data/dialogue/   day01.json, day14.json ...
  scenes/       player.tscn  npc.tscn  dialogue_box.tscn
                rooms/  dream/  endings/
  scripts/      game_state.gd  player.gd  npc.gd  dialogue_box.gd`,
    },
    {
      kind: 'p',
      text: 'Input Map (Project Settings): move_left, move_right, move_up, move_down gán WASD và mũi tên; interact gán E và Space. Autoload: game_state.gd đặt tên GameState, dialogue_box.tscn đặt tên DialogueBox.',
    },
    {
      kind: 'code',
      title: 'player.gd – nhân vật đi và quay hướng (buổi 2–4)',
      lang: 'gdscript',
      code: `extends CharacterBody2D

const SPEED: float = 220.0

@onready var sprite: AnimatedSprite2D = $AnimatedSprite2D

var facing: String = "down"

func _physics_process(_delta: float) -> void:
	if GameState.is_talking:
		velocity = Vector2.ZERO
		sprite.play("idle_" + facing)
		return
	var dir: Vector2 = Input.get_vector("move_left", "move_right", "move_up", "move_down")
	velocity = dir * SPEED
	move_and_slide()
	_update_animation(dir)

func _update_animation(dir: Vector2) -> void:
	if dir == Vector2.ZERO:
		sprite.play("idle_" + facing)
		return
	if absf(dir.x) > absf(dir.y):
		facing = "right" if dir.x > 0.0 else "left"
	else:
		facing = "down" if dir.y > 0.0 else "up"
	sprite.play("walk_" + facing)`,
      explain: [
        'SPEED là hằng số. Thử đổi 220.0 thành 400.0 và xem chuyện gì xảy ra.',
        'Input.get_vector đọc 4 phím và trả về hướng đi. Nhân với SPEED ra vận tốc.',
        'Đang nói chuyện (is_talking) thì đứng yên, không cho đi.',
        'So sánh |x| và |y| để chọn quay trái/phải hay lên/xuống.',
      ],
    },
    {
      kind: 'code',
      title: 'game_state.gd – 3 chỉ số, autoload (buổi 9, 11)',
      lang: 'gdscript',
      code: `extends Node

signal stats_changed

const MAX_STAT: int = 100

var day: int = 1
var attention: int = 20
var hp: int = 100
var tiredness: int = 0
var is_talking: bool = false

func change_stat(stat_name: String, amount: int) -> void:
	match stat_name:
		"attention":
			attention = clampi(attention + amount, 0, MAX_STAT)
		"hp":
			hp = clampi(hp + amount, 0, MAX_STAT)
		"tiredness":
			tiredness = clampi(tiredness + amount, 0, MAX_STAT)
		_:
			push_warning("Không có chỉ số: " + stat_name)
			return
	stats_changed.emit()

func next_day() -> void:
	if tiredness >= MAX_STAT:
		get_tree().change_scene_to_file("res://scenes/endings/bad_ending.tscn")
		return
	day += 1`,
      explain: [
        'Autoload nghĩa là Godot giữ script này sống suốt game, đổi cảnh vẫn không mất chỉ số.',
        'clampi kẹp giá trị trong 0–100. Luôn đổi chỉ số qua change_stat(), đừng gán trực tiếp.',
        'signal stats_changed báo cho thanh chỉ số tự cập nhật, GameState không cần biết giao diện ra sao.',
      ],
    },
    {
      kind: 'code',
      title: 'dialogue_box.gd – hộp thoại nhiều câu (buổi 5–6)',
      lang: 'gdscript',
      code: `extends CanvasLayer

signal finished

@onready var name_label: Label = $Panel/NameLabel
@onready var text_label: Label = $Panel/TextLabel

var lines: Array[Dictionary] = []
var index: int = 0

func _ready() -> void:
	visible = false

func start(new_lines: Array[Dictionary]) -> void:
	if new_lines.is_empty():
		return
	lines = new_lines
	index = 0
	GameState.is_talking = true
	visible = true
	_show_line()

func _unhandled_input(event: InputEvent) -> void:
	if not visible or not event.is_action_pressed("interact"):
		return
	get_viewport().set_input_as_handled()
	index += 1
	if index >= lines.size():
		_close()
	else:
		_show_line()

func _show_line() -> void:
	var line: Dictionary = lines[index]
	name_label.text = str(line.get("who", "???"))
	text_label.text = str(line.get("text", ""))

func _close() -> void:
	visible = false
	GameState.is_talking = false
	finished.emit()`,
      explain: [
        'Mỗi câu thoại là một Dictionary có who (ai nói) và text (nói gì), cả đoạn là một Array.',
        'index đếm đang ở câu nào. Hết câu thì đóng hộp và trả lại quyền đi lại.',
        'line.get("who", "???") có giá trị dự phòng, thiếu dữ liệu thì game không sập.',
      ],
    },
    {
      kind: 'code',
      title: 'npc.gd – đến gần bấm E để nói chuyện (buổi 7)',
      lang: 'gdscript',
      code: `extends Area2D

@export var lines: Array[Dictionary] = []

var player_near: bool = false

func _ready() -> void:
	body_entered.connect(_on_body_entered)
	body_exited.connect(_on_body_exited)

func _on_body_entered(body: Node2D) -> void:
	if body.is_in_group("player"):
		player_near = true

func _on_body_exited(body: Node2D) -> void:
	if body.is_in_group("player"):
		player_near = false

func _unhandled_input(event: InputEvent) -> void:
	if player_near and not GameState.is_talking and event.is_action_pressed("interact"):
		get_viewport().set_input_as_handled()
		DialogueBox.start(lines)`,
      explain: ['Gắn vào node Area2D. Node nhân vật phải nằm trong group "player".'],
    },
    {
      kind: 'code',
      title: 'data/dialogue/day01.json – kịch bản do bạn tự viết (buổi 8)',
      lang: 'json',
      code: `[
  {"who": "Mẹ", "text": "Con ra ăn cơm đi, em con đói rồi."},
  {"who": "Fish", "text": "Con vẽ được bức tranh này nè..."},
  {"who": "Mẹ", "text": "Ừ, để sau.", "effect": {"attention": -5}}
]`,
      explain: ['Viết kịch bản trong file JSON để thêm thoại mà không phải sửa code.'],
    },
    {
      kind: 'callout',
      tone: 'warn',
      title: '4 lỗi hay gặp',
      text: '1) Bấm E để bắt đầu nói chuyện có thể bị hộp thoại nhận luôn và nhảy qua câu đầu: set_input_as_handled() chặn việc này. 2) Chỉ số vượt 0–100: luôn đi qua change_stat(). 3) JSON thiếu dấu phẩy: khi đọc, kiểm tra kết quả JSON.parse() khác OK thì báo lỗi rõ tên file. 4) Chuyển cảnh khi đang hội thoại: đặt is_talking = false trước khi đổi scene.',
    },

    { kind: 'h2', text: 'Khi game nói về nỗi buồn' },
    {
      kind: 'p',
      text: 'Nhiều game hay (như Omori) kể về cô đơn và buồn bã. Câu chuyện của bạn đáng được giữ. Chỉ có vài nguyên tắc để người chơi cùng tuổi được an toàn:',
    },
    {
      kind: 'list',
      items: [
        'Đặt tên thanh chỉ số là "Mệt mỏi" thay vì từ ngữ nặng nề. Ý nghĩa trong cốt truyện vẫn giữ nguyên.',
        'Không vẽ hay viết cách thức tự làm hại bản thân. Dùng màn hình tối, khoảng lặng và hậu quả với những người còn lại. Hướng dẫn truyền thông an toàn của WHO cũng khuyên tránh mô tả phương thức.',
        'Màn hình cảnh báo khi mở game: giữ dòng cảnh báo bạn viết và thêm "Nếu bạn đang thấy buồn hoặc cô đơn, hãy nói với người lớn bạn tin, hoặc gọi Tổng đài quốc gia bảo vệ trẻ em 111 (miễn phí)."',
        'Đăng game công khai: hỏi ý bố mẹ trước khi đăng lên itch.io hay mạng xã hội. Dùng bút danh, không ghi tên thật, trường, lớp.',
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'Nếu bạn đang thấy nặng nề',
      text: 'Chuyện trong game là chuyện trong game, nhưng nếu bạn thấy buồn thật, hãy nói với thầy cô, bố mẹ hoặc người lớn bạn tin. Bạn cũng có thể gọi 111, miễn phí.',
    },

    { kind: 'h2', text: 'Checklist theo mốc' },
    {
      kind: 'p',
      text: 'Một mốc chỉ tính là đạt khi bạn tự làm lại được và giải thích được code của mình, không chỉ là game chạy được.',
    },
    {
      kind: 'checklist',
      title: 'Mốc 1 – buổi 4',
      items: [
        'Nhân vật đi 4 hướng, quay đúng mặt, không đi xuyên tường',
        'Tự thêm 1 đồ vật mới có va chạm mà không cần thầy',
        'Giải thích được biến là gì, SPEED đổi thì chuyện gì xảy ra',
      ],
    },
    {
      kind: 'checklist',
      title: 'Mốc 2 – buổi 8',
      items: [
        'Nói chuyện được với 2 NPC, có chân dung và tên',
        'Tự viết thêm 1 đoạn hội thoại trong file JSON, không sửa code',
        'Đọc được thông báo lỗi đỏ và chỉ ra dòng sai',
      ],
    },
    {
      kind: 'checklist',
      title: 'Mốc 3 – buổi 12',
      items: [
        '3 thanh chỉ số đổi theo lựa chọn, không vượt 0–100',
        'Chơi liền được từ Day 1 đến Day 15, chỉ số giữ nguyên khi đổi cảnh',
        'Giải thích được vì sao GameState là autoload',
      ],
    },
    {
      kind: 'checklist',
      title: 'Mốc 4 – buổi 16',
      items: [
        'Có màn cảnh báo, menu, Bad Ending, lưu và tiếp tục game',
        '3 người chơi thử xong không bị kẹt, bạn sửa ít nhất 2 lỗi họ tìm ra',
        'Xuất được file chạy trên Windows và bản web',
        'Nhật ký dev đủ 16 buổi trong sổ',
      ],
    },
  ],
};

export const DOCS: readonly DocArticle[] = [WORSE_AND_WORSE];

export function findDoc(slug: string): DocArticle | undefined {
  return DOCS.find((d) => d.slug === slug);
}
