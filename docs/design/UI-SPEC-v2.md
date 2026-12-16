# TA Tech Academy: đặc tả UI/UX v2 (tham khảo phong cách nhatanh.ai)

> Đây là bản đặc tả bằng chữ để duyệt trước khi code. Trang mẫu được phân tích trực tiếp ngày 12/12/2026 (HTML, CSS, ảnh chụp ở khung 1440px và iPhone 13).
> Nguyên tắc: học **cách tổ chức thông tin**, không sao chép nhận diện của trang mẫu (logo, hình sóng, nền sao, câu chữ).

---

## 1. Vì sao trang mẫu dễ đọc

| # | Kỹ thuật | Trang mẫu làm thế nào | Hiệu quả |
|---|---|---|---|
| 1 | **Đầu section 3 tầng cố định** | Nhãn nhỏ viết HOA dùng font mono (`VIDEO`, `VỀ MÌNH`) → tiêu đề serif lớn → 1–2 dòng mô tả màu xám | Lướt nhanh: chỉ đọc nhãn là biết đang ở phần nào |
| 2 | **Tô nổi 1 cụm từ** | Mỗi tiêu đề chính có đúng 1 cụm từ được tô nền như bút dạ quang (`non-tech`, `đúng cách, đúng việc`) | Mắt dừng ngay ở ý chính |
| 3 | **Chỉ 1 màu nhấn** | Màu xanh ngọc dùng cho nút chính, số liệu, link và nhãn. Mọi thứ khác là nền và chữ | Nhìn vào màu là biết chỗ nào bấm được |
| 4 | **Tối đa 2 nút mỗi khu vực** | 1 nút tô màu và 1 nút viền. Các hành động phụ là link chữ có `→` | Không bắt người xem phải chọn giữa nhiều nút |
| 5 | **Căn trái, cột chữ hẹp** | Container 1160px, đoạn văn rộng tối đa khoảng 612px, không căn giữa | Dòng ngắn (60–75 ký tự) nên đọc ít mỏi |
| 6 | **Khoảng trắng rộng** | Section cách nhau khoảng 96px; cả trang chỉ có 6 khối | Mỗi lần cuộn chỉ thấy 1 ý |
| 7 | **Card nhẹ** | Viền 1px, bo góc 20px, nền nhích nhẹ so với nền trang, gần như không có bóng | Gọn và đồng đều, không rối mắt |
| 8 | **Dòng thông tin phụ dùng font mono** | `9 phần · đọc khoảng 12 phút`, `Việc 1 · Bài 9` | Tách rõ dữ kiện với lời văn |
| 9 | **Hàng số liệu dưới hero** | Số lớn màu nhấn, nhãn 2 dòng bên dưới, có đường kẻ ngăn | Tạo niềm tin ngay khi vào trang |
| 10 | **Danh sách dạng dòng** | Ảnh nhỏ + tiêu đề + dòng meta; cuối danh sách có nút viền đứt "Xem thêm 9 bài ↓" | Hiện nhiều mục mà không dài trang |
| 11 | **Footer 1 dòng** | © · Quyền riêng tư · các icon mạng xã hội | Không làm loãng phần cuối trang |
| 12 | **Header ngắn** | Logo · 6 mục menu · 1 nút · nút đổi sáng/tối; header dính khi cuộn | Luôn có đường quay lại |

**Không áp dụng cho TA:**
- Nền tối làm mặc định. Phụ huynh lớn tuổi và người xem điện thoại ngoài nắng đọc nền sáng dễ hơn, nên TA dùng **nền sáng màu kem**, đúng như bản sáng của trang mẫu.
- Chữ meta 12px màu xám. Quá nhỏ với khách lớn tuổi, nên TA nâng tối thiểu lên 14px.
- Header mobile không có menu. Trang mẫu bỏ hẳn menu trên mobile; TA cần menu vì có 5 phần.

---

## 2. Bảng màu đề xuất (nền sáng)

Bố cục lớp màu giống trang mẫu (`paper / card / ink / rule / accent / highlight`). Màu nhấn đổi sang **xanh dương TA** để giữ nhận diện.

| Token | HEX | Vai trò | Tương phản (WCAG) |
|---|---|---|---|
| `--color-paper` | `#F6F3EC` | Nền trang (kem ấm) | — |
| `--color-paper-sunken` | `#EDE7DA` | Nền xen kẽ giữa các section, ô số liệu | — |
| `--color-card` | `#FFFDF8` | Nền card, dialog, ô nhập | — |
| `--color-ink` | `#0F1B2D` | Tiêu đề, chữ chính | **15.6 : 1** trên nền paper |
| `--color-ink-muted` | `#4A5568` | Đoạn mô tả, nhãn | **6.8 : 1** (đạt AA, gần AAA) |
| `--color-rule` | `#D9D2C1` | Viền card, đường kẻ | Chỉ để trang trí |
| `--color-control` | `#857B69` | Viền ô nhập, nút viền | **4.1 : 1** (đạt yêu cầu ≥ 3:1 cho thành phần UI) |
| `--color-accent` | `#1D4ED8` | Nút chính, số liệu, link | Chữ trắng trên nền nút **6.7 : 1** |
| `--color-accent-ink` | `#1E40AF` | Link chữ, nhãn eyebrow màu | **7.9 : 1** |
| `--color-accent-hover` | `#1E3A8A` | Trạng thái hover và nhấn của nút | — |
| `--color-highlight` | `#BFDBFE` | Dải tô nổi phía sau cụm từ | Chữ ink trên dải **12.2 : 1** |
| `--color-zalo` | `#0068FF` | **Chỉ dùng cho** nút Zalo | Chữ trắng 4.75 : 1 (đạt AA với chữ ≥ 16px đậm) |
| `--color-success` | `#15803D` | Trạng thái "Còn chỗ" | — |
| `--color-warn` | `#B45309` | Trạng thái "Sắp đủ", "Sắp khai giảng" | — |

**Phương án B, nếu anh muốn giống cảm giác trang mẫu hơn:** dùng màu nhấn xanh ngọc `#0E7556`, chữ nhãn `#0E7556`, nút `#35BE8E` với chữ tối `#061323` (tương phản 7.9 : 1). Nhược điểm: gần với nhận diện của trang mẫu và lệch khỏi màu xanh dương TA đang dùng.

**Bản tối (giai đoạn sau, không bắt buộc):** paper `#081526`, card `#0E2139`, ink `#EFE7D4`, muted `#9EABBC` (8.0 : 1), rule `#1E3350`, accent `#60A5FA`.

**Quy tắc dùng màu:**
- Mỗi khu vực màn hình chỉ có **1 nút tô màu nhấn**.
- Không dùng màu nhấn cho chữ thường không bấm được, trừ số liệu và nhãn eyebrow.
- Màu Zalo không dùng ở chỗ nào khác ngoài nút Zalo.
- Bỏ màu vàng cam `cta-*` hiện tại, để trang chỉ còn một màu nhấn.

---

## 3. Chữ (typography)

| Vai trò | Font | Desktop | Mobile | Đậm | Line-height | Ghi chú |
|---|---|---|---|---|---|---|
| H1 hero | **Fraunces** (serif, có tiếng Việt) | 64px | 40px | 600 | 1.05 | `letter-spacing: -0.02em` |
| H2 section | Fraunces | 44px | 32px | 600 | 1.12 | |
| H3 card | Fraunces | 24px | 20px | 600 | 1.25 | |
| Lead (đoạn mô tả) | **Be Vietnam Pro** (đang dùng) | 20px | 18px | 400 | 1.6 | màu `ink-muted`, rộng tối đa 640px |
| Thân bài | Be Vietnam Pro | 17px | 16px | 400 | 1.65 | |
| Nút | Be Vietnam Pro | 16px | 16px | 600 | 1 | |
| Eyebrow (nhãn trên tiêu đề) | **JetBrains Mono** | 13px | 13px | 500 | 1.4 | VIẾT HOA, `letter-spacing: .12em` |
| Meta (số buổi, ngày) | JetBrains Mono | 14px | 14px | 500 | 1.5 | `font-variant-numeric: tabular-nums` |
| Số liệu lớn | Fraunces | 44px | 36px | 600 | 1 | màu accent |

- Cả 3 font đều có trên Google Fonts và có bộ ký tự tiếng Việt. Chỉ tải các độ đậm cần dùng (Fraunces 600; Be Vietnam Pro 400/600; JetBrains Mono 500) để trang nhẹ, và dùng `font-display: swap`.
- **[CẦN XÁC NHẬN]** Nếu anh thấy font serif "quá báo chí", có thể dùng Be Vietnam Pro 700 cho tiêu đề và giữ mọi thứ khác như trên.

---

## 4. Bố cục, khoảng cách, thành phần giao diện

**Lưới và khoảng cách**
- Container rộng `1160px`, lề ngang `24px` (mobile `16px`). Cột chữ rộng tối đa `640px`.
- Thang khoảng cách gồm 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 px.
- Padding section: desktop `96px` trên/dưới, mobile `64px`. Từ eyebrow đến H2 cách `12px`, từ H2 đến lead `16px`, từ lead đến nội dung `48px`.
- Breakpoint: `<640` 1 cột · `640–1023` 2 cột · `≥1024` 3 cột hoặc chia hero 55/45.

**Bo góc:** 10px cho nút và ô nhập · 14px cho dòng trong danh sách · 20px cho card và panel · 999px cho chip.

**Bóng:** chỉ panel CTA cuối trang và dialog có bóng, `0 30px 60px -38px rgb(15 27 45 / .35)`. Card không đổ bóng, chỉ có viền.

**Nút**

| Loại | Kiểu | Kích thước |
|---|---|---|
| Chính | Nền accent, chữ trắng | Cao **48px** (trang mẫu 42px; TA tăng lên vì khách lớn tuổi), padding `12px 20px` |
| Phụ | Nền trong suốt, viền 1px `control`, chữ ink | 48px |
| Zalo | Nền `#0068FF`, chữ trắng, icon Zalo | 48px |
| Link chữ | Chữ accent-ink, 600, có ` →` | Vùng bấm ≥ 44px |
| Xem thêm | Viền **đứt** 1px rule, chữ muted, có ` ↓` | Rộng hết hàng |

**Card khóa học**
```
┌──────────────────────────────────────┐  viền 1px rule, radius 20, nền card
│ TIỂU HỌC · LỚP 3–5        (eyebrow)  │
│ IC3 Spark                 (H3 serif) │
│ Làm quen máy tính, soạn thảo…  (2 dòng)│
│ ──────────────────────────────────── │
│ 10 buổi · 1.500.000đ      (mono meta)│
│ Khai giảng 26/12  ● Còn chỗ          │
│ Xem chi tiết →            (link chữ) │
└──────────────────────────────────────┘
```

**Dòng lịch khai giảng** (kiểu danh sách bài hướng dẫn của trang mẫu)
```
┌────────┬──────────────────────────────────┬──────────┐
│ 26/12  │ IC3 Spark · Lớp 3–5              │ Giữ chỗ →│
│ (mono) │ 10 buổi · Online · ● Còn chỗ     │          │
└────────┴──────────────────────────────────┴──────────┘
```

**Chip lọc đối tượng:** viền 1px, radius 999, có chấm màu nhấn ở đầu chip. Khi chọn thì nền highlight, chữ ink.

**Tô nổi (highlight):** `background: linear-gradient(transparent 55%, var(--color-highlight) 55%)`, tức là dải màu chỉ phủ nửa dưới chữ. Mỗi tiêu đề chỉ tô 1 cụm từ.

**Chuyển động:** `280ms cubic-bezier(.22,.8,.24,1)`. Khi cuộn tới, section hiện lên bằng fade + trượt 8px. Tắt chuyển động khi máy bật `prefers-reduced-motion`.

---

## 5. Điều hướng

**Header (dính khi cuộn, cao 64px, nền paper mờ 85% + `backdrop-blur`)**
```
Desktop ≥1024:
[Logo TA] TA Tech Academy   Khóa học · Lịch khai giảng · Lộ trình · Về thầy · Hỏi đáp   [Cho con làm test]
Mobile:
[Logo TA]                                              [Làm test]  [☰]
```
- Menu chỉ có 5 mục, chữ 15px màu muted. Mục của section đang xem chuyển sang màu ink và gạch chân bằng màu nhấn (dùng IntersectionObserver).
- Nút ☰ trên mobile mở panel toàn màn hình: 5 mục cỡ 20px, mỗi dòng cao 56px. Cuối panel có 2 nút: "Cho con làm test" và "Hỏi qua Zalo".
- Nút Zalo nổi trên mobile giữ như hiện tại: chỉ hiện sau khi cuộn qua hero và ẩn khi đang mở dialog.

**Footer 1 dòng:** `© 2026 TA Tech Academy · Quyền riêng tư · Đăng nhập học viên` và bên phải là icon Zalo, Facebook, YouTube. Link quản trị đưa xuống chữ nhỏ.

---

## 6. Thứ tự section trên trang chủ

| # | Section (eyebrow) | Tiêu đề (cụm từ **tô nổi**) | Nội dung | Mẫu tham khảo |
|---|---|---|---|---|
| 0 | Header | — | Như mục 5 | Header trang mẫu |
| 1 | `TIN HỌC · LẬP TRÌNH · CHỨNG CHỈ — LỚP 3–12` | Con học Tin học **đúng lộ trình**. | Lead 2 dòng · [Cho con làm test 3 phút] [Hỏi qua Zalo] · hàng số liệu: **5** HS/lớp · **Online** Google Meet · **1 buổi** học thử miễn phí. Cột phải: card "Đợt khai giảng gần nhất" gồm 3 dòng lịch | Hero + hàng số liệu + video nổi bật |
| 2 | `KHÓA HỌC & HỌC PHÍ` | Chọn khóa **theo tuổi của con** | Chip lọc Tiểu học / THCS / THPT / Người đi làm · lưới card khóa học 3 cột | Các card dịch vụ |
| 3 | `LỊCH KHAI GIẢNG` | Các lớp **sắp mở** | Danh sách dạng dòng (mục 4), mỗi dòng có link "Giữ chỗ →" · cuối danh sách có "Xem thêm ↓" nếu nhiều hơn 4 lớp | Danh sách bài hướng dẫn |
| 4 | `CÁCH ĐĂNG KÝ` | **3 bước**, không cần đến trung tâm | 3 card có nhãn `BƯỚC 1/2/3` · Làm test → Học thử → Chọn lớp | 3 card dịch vụ |
| 5 | `LỘ TRÌNH THCS` | 7 học phần, **mỗi phần ra 1 sản phẩm** | Panel dạng "khóa học" gồm các dòng checklist `HP1 · 10 buổi`… và nút [Xem chi tiết lộ trình] | Card khóa học có checklist |
| 6 | `VỀ THẦY` | Thầy Tuấn Anh | Ảnh tròn có viền màu nhấn 3px · 2 đoạn giới thiệu · link chữ · hàng 3 ô "MỘT VÀI CON SỐ" **[CẦN XÁC NHẬN] số liệu thật** | Phần "Về mình" |
| 7 | `HỎI ĐÁP` | Phụ huynh **hay hỏi** | Accordion dạng card dòng, radius 14 | — |
| 8 | Panel CTA cuối trang | Cho con **làm test 3 phút** | Panel viền, radius 20 · 3 chip lợi ích (Miễn phí · Có gợi ý khóa · Không cần tài khoản) · 2 nút · dòng chú thích nhỏ | Panel newsletter |
| 9 | Footer | — | 1 dòng | Footer trang mẫu |

**So với bản hiện tại:**
- Gộp `QuickAnswers` vào hàng số liệu của hero.
- Tách Lịch khai giảng thành section riêng, vì đây là thông tin phụ huynh cần nhất.
- `HowItWorks` → Cách đăng ký.
- `FinalCta` → Panel CTA cuối trang.
- Tổng cộng 8 khối nội dung (hiện tại 9).

**Wireframe mobile (390px), phần hero**
```
┌───────────────────────────┐
│ [TA]         [Làm test][☰]│ 64px, dính khi cuộn
├───────────────────────────┤
│ TIN HỌC · LẬP TRÌNH · …   │ eyebrow 13px mono
│ Con học Tin học           │ H1 40px serif
│ ▀đúng lộ trình▀.          │ tô nổi
│ Lead 18px, 3–4 dòng       │
│ [ Cho con làm test 3' ]   │ rộng hết hàng, 48px
│ [ Hỏi qua Zalo        ]   │ nút phụ
│ ───────────────────────── │
│ 5        Online   1 buổi  │ số 36px màu nhấn
│ HS/lớp   G.Meet   học thử │
│ ┌───────────────────────┐ │
│ │ ĐỢT KHAI GIẢNG GẦN NHẤT│ │ card lịch
│ │ 18/12 HSG Tin học  →  │ │
│ │ 26/12 IC3 Spark    →  │ │
│ └───────────────────────┘ │
└───────────────────────────┘
```

---

## 7. Token để code (Tailwind 4 `@theme`), chỉ để tham chiếu

```css
@theme {
  --font-display: "Fraunces", Georgia, serif;
  --font-sans: "Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, Menlo, monospace;

  --color-paper: #f6f3ec;  --color-paper-sunken: #ede7da;  --color-card: #fffdf8;
  --color-ink: #0f1b2d;    --color-ink-muted: #4a5568;
  --color-rule: #d9d2c1;   --color-control: #857b69;
  --color-accent: #1d4ed8; --color-accent-ink: #1e40af; --color-accent-hover: #1e3a8a;
  --color-highlight: #bfdbfe;
  --color-zalo: #0068ff;   --color-success: #15803d;    --color-warn: #b45309;

  --radius-btn: 10px; --radius-row: 14px; --radius-card: 20px;
  --ease-out-soft: cubic-bezier(.22,.8,.24,1);
}
```

---

## 8. Checklist nghiệm thu sau khi code

- [ ] Mỗi section có đủ eyebrow → H2 → lead; mỗi H2 tô nổi đúng 1 cụm từ.
- [ ] Mỗi khu vực màn hình chỉ có 1 nút tô màu nhấn.
- [ ] Chữ ≥ 16px, meta ≥ 14px; tương phản chữ ≥ 4.5:1 (đo bằng axe hoặc Lighthouse).
- [ ] Nút và vùng bấm ≥ 48px (link chữ ≥ 44px).
- [ ] Ở 390px không có cuộn ngang; header không che tiêu đề khi bấm link neo.
- [ ] 107 test hiện có vẫn pass; Playwright đi hết 3 hành trình phụ huynh (A, B, C).
- [ ] LCP < 2.5s trên mạng 4G; tổng dung lượng font < 120KB.

## 9. Đã chốt (12/12/2026)

1. Màu nhấn: **xanh dương TA** (`#1D4ED8`).
2. Font tiêu đề: **Fraunces**.
3. **Có cả nền sáng và nền tối.** Mặc định nền sáng; nút đổi nền nằm trên header (desktop) và trong menu (mobile); lựa chọn được lưu trong `localStorage['ta-theme']`.
4. Hàng "Một vài con số": dùng **số liệu tạm**, ít và chỉ lấy dữ kiện đã biết chắc (`src/data/teacher.ts`, `provisional: true`). Khi có số thật thì thay trong file đó.

---
**Cập nhật 16/12/2026:** chọn **Phương án B (xanh ngọc)**. Nút `#35BE8E` chữ `#061323` (7.9:1), chữ nhãn/link `#0E7556` (5.1:1 trên paper), hover `#2BA77C`, nền nhạt `#E3F3EC`, dải tô `#BFE8D5`. Bản tối: nhấn `#4ADE9F`, chữ nhãn `#6EE7B7`. Nút Zalo giữ xanh `#0068FF` theo nhận diện Zalo. Màu xanh dương `#1D4ED8` không còn dùng.
