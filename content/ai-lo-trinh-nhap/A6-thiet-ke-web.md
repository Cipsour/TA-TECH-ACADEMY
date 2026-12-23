# A6 – Thiết kế nâng cấp mục "Học cùng AI" (bản nháp, chưa code)

## 0. Hiện trạng (đã đọc)
- `AiGuidesSection.tsx`: lọc 4 nút (Tất cả/THCS/THPT/Sinh viên), mỗi bài là `<details>` (tóm tắt, bước, prompt + nút chép, "Tự hỏi", "Kiểm chứng"). Dữ liệu `src/data/aiGuides.ts` (`AiGuide`, 7 bài, `audience` nhiều giá trị).
- Chưa có: lộ trình theo cấp, bài tập, chấm điểm, lưu tiến độ, nguồn tham khảo, link tới từng bài. Chưa có router (SPA 1 trang, chỉ dùng `#id`); chưa có hook dùng localStorage chung (chỉ `lib/theme.ts`, `AuthContext`). Test dùng vitest + Testing Library.
- Nguyên tắc: giữ **một trang**, không thêm router. Dùng hash `#hoc-cung-ai/<cap>/<id-bai>`.

## 1. Cấu trúc section mới
```
#hoc-cung-ai  (Section)
├─ Tabs cấp học: THCS | THPT | Sinh viên   (role=tablist, nhớ lựa chọn)
├─ Thanh tiến độ cấp: "3/6 bài đã xong"
├─ Lộ trình: danh sách bài theo thứ tự (stage 1→n), mỗi bài 1 thẻ: tên, phút, trạng thái (Chưa học/Đang/Xong)
│   └─ Mở bài (details hoặc panel): Nội dung cũ (tóm tắt, bước, prompt, kiểm chứng)
│        └─ Bài tập: Đề → [Xem gợi ý] (ẩn/hiện từng gợi ý) → Tự chấm theo rubric → Kết quả + [Làm lại]
├─ Liên kết "Nguồn tham khảo" (cuối section, mở khối <details> hoặc dialog)
└─ Mẹo an toàn khi dùng AI (giữ khối "Kiểm chứng" hiện có)
```
Hành vi:
- Bỏ lọc "Tất cả"; bài có nhiều cấp xuất hiện ở mọi tab liên quan (dùng `levels`). Tab mặc định: cấp lưu lần trước, không có thì THCS.
- Mobile 390px: 1 cột, tab cuộn ngang không xuống dòng (`overflow-x-auto`), nút ≥44px, rubric là checkbox dọc.
- Tự chấm: mỗi tiêu chí rubric có 2–4 mức (mô tả cụ thể), học sinh chọn mức → tổng điểm → nhãn "Cần luyện thêm / Khá / Tốt" + gợi ý bước tiếp. Không dùng AI chấm, không gửi dữ liệu ra ngoài.
- Tiến độ lưu `localStorage` khóa `ta.ai.progress.v1`; bài xong khi đã tự chấm ≥ ngưỡng `passScore`.
- Chia sẻ: nút "Chép link bài" tạo `${location.origin}${pathname}#hoc-cung-ai/thcs/hoi-dung-cach`; khi tải trang đọc hash → chọn tab, mở bài, cuộn tới bài (`scrollIntoView`, tôn trọng `prefers-reduced-motion`).
- Trang nguồn: danh sách `Source` nhóm theo loại (chính thức / giáo dục / báo chí), mỗi nguồn: tên, tổ chức, link, ngày xem, ghi chú "dùng cho bài nào". Chỉ link, không chép nguyên văn.

## 2. Type TypeScript strict (file mới `src/data/ai/types.ts`, không phụ thuộc UI)
```ts
export type AiLevel = 'THCS' | 'THPT' | 'Sinh viên';
export type Brand<T, B extends string> = T & { readonly __brand: B };
export type LessonId = Brand<string, 'LessonId'>; // kebab-case, duy nhất toàn cục

export interface RubricLevel {
  readonly score: number;        // 0..maxScore của tiêu chí, tăng dần
  readonly description: string;  // hành vi quan sát được, ≤ 140 ký tự
}
export interface RubricCriterion {
  readonly id: string;
  readonly label: string;
  readonly levels: readonly [RubricLevel, RubricLevel, ...RubricLevel[]]; // ≥ 2 mức
}
export interface Rubric {
  readonly criteria: readonly [RubricCriterion, ...RubricCriterion[]];
  readonly passScore: number;    // ≤ tổng điểm tối đa
}
export interface AiExercise {
  readonly id: string;           // duy nhất trong bài
  readonly prompt: string;       // đề bài
  readonly hints: readonly string[]; // 0..3, từ nhẹ tới rõ
  readonly sampleAnswer?: string;    // chỉ hiện sau khi tự chấm
  readonly rubric: Rubric;
  readonly estimatedMinutes: number;
}
export interface Source {
  readonly id: string;
  readonly title: string;
  readonly publisher: string;
  readonly url: string;          // https://
  readonly kind: 'chinh-thuc' | 'giao-duc' | 'bao-chi' | 'nghien-cuu';
  readonly accessed: string;     // YYYY-MM-DD
  readonly note?: string;
}
export interface AiLesson {
  readonly id: LessonId;
  readonly title: string;
  readonly levels: readonly [AiLevel, ...AiLevel[]];
  readonly order: Readonly<Partial<Record<AiLevel, number>>>; // thứ tự trong từng cấp
  readonly minutes: number;
  readonly summary: string;
  readonly steps: readonly string[];
  readonly prompt: string;
  readonly thinkFirst: string;
  readonly verify: readonly string[];
  readonly exercises: readonly AiExercise[];
  readonly sourceIds: readonly string[];
}
export interface LessonProgress {
  readonly done: boolean;
  readonly scores: Readonly<Record<string, number>>; // exerciseId → điểm
  readonly updatedAt: number;
}
export type ProgressState = { readonly v: 1; readonly lessons: Readonly<Record<string, LessonProgress>> };
```
Giữ `AiGuide` cũ tới khi chuyển xong; viết migrator `guideToLesson` (thêm `exercises: []` rồi bổ sung dần).

### Quy tắc validate (`validateCatalog(lessons, sources): string[]` – trả danh sách lỗi, chạy trong test)
1. `id` bài kebab-case `^[a-z0-9]+(-[a-z0-9]+)*$`, không trùng; `exercise.id`, `criterion.id`, `source.id` không trùng trong phạm vi.
2. Mọi `sourceIds` phải tồn tại; mọi `Source.url` bắt đầu `https://`, `accessed` đúng định dạng ngày, không để quá 12 tháng (cảnh báo).
3. `levels` không trùng; `order` có khóa cho đúng mỗi cấp trong `levels`; số thứ tự trong 1 cấp không trùng.
4. `steps`, `verify` không rỗng; chuỗi không rỗng sau `trim`; `minutes` nguyên 1–60.
5. Rubric: điểm các mức tăng nghiêm ngặt, bắt đầu từ 0; `passScore` ≤ tổng max và > 0; `hints` ≤ 3.
6. Bài cấp THCS: không yêu cầu tài khoản/đăng ký dịch vụ AI trả phí; không chứa dữ liệu cá nhân thật trong ví dụ (rà bằng regex số điện thoại/email).
7. Prompt mẫu có ít nhất 1 chỗ `[...]` để thay.

## 3. Component & file
| File | Việc | Độ phức tạp |
|---|---|---|
| `src/data/ai/types.ts` | type ở §2 | Thấp |
| `src/data/ai/lessons.ts`, `sources.ts` | dữ liệu bài, bài tập, nguồn (nội dung do A1–A5 cung cấp) | Trung bình (nhiều nội dung) |
| `src/lib/aiCatalog.ts` | `lessonsForLevel`, `validateCatalog`, `parseAiHash`, `buildAiHash`, `scoreRubric` (thuần hàm) | Trung bình |
| `src/lib/aiProgress.ts` | `loadProgress/saveProgress/markScore`, bọc try/catch, fallback bộ nhớ | Trung bình |
| `src/hooks/useAiProgress.ts` | state + đồng bộ giữa tab (`storage` event) | Trung bình |
| `src/hooks/useAiHash.ts` | đọc/ghi hash, lắng nghe `hashchange` | Thấp–TB |
| `src/components/home/ai/LevelTabs.tsx` | tab THCS/THPT/SV | Thấp |
| `.../LessonCard.tsx` | thẻ + trạng thái + chép link | Thấp |
| `.../LessonBody.tsx` | tách phần nội dung cũ (CopyPrompt, steps, verify) | Thấp |
| `.../ExercisePanel.tsx` | đề, gợi ý ẩn/hiện, `RubricSelfCheck`, kết quả | Cao nhất |
| `.../RubricSelfCheck.tsx` | radio group theo tiêu chí, tính điểm | Trung bình |
| `.../SourcesList.tsx` | trang/khối nguồn | Thấp |
| `AiGuidesSection.tsx` (sửa) | ghép các phần trên, bỏ lọc cũ | Trung bình |
| `src/test/…` hoặc `__tests__` | xem dưới | Trung bình |
Tái dùng `Section`, `CopyPrompt` (tách ra export), token màu hiện có (`border-rule`, `bg-card`, `text-ink`, `bg-paper-sunken`). Không thêm thư viện.
Ước lượng: ~12 file mới, 1 file sửa, khoảng 600–800 dòng code + dữ liệu; code 1.5–2 ngày công, nội dung phụ thuộc A1–A5.

### Unit test cần viết (vitest)
- `validateCatalog`: dữ liệu thật phải trả `[]`; từng quy tắc §2 có 1 ca lỗi.
- `scoreRubric`: tổng điểm, ngưỡng đạt, thiếu tiêu chí → chưa tính, mức ngoài phạm vi bị từ chối.
- `parseAiHash/buildAiHash`: khứ hồi; hash lạ, cấp sai, id không tồn tại → rơi về mặc định không lỗi.
- `aiProgress`: lưu/đọc; JSON hỏng → state rỗng; `v` khác 1 → bỏ qua; `localStorage.setItem` ném lỗi (quota/private) → không crash, dùng bộ nhớ tạm; id bài không còn trong catalog bị loại.
- Component: tab đổi danh sách; gợi ý ẩn rồi hiện; chấm đủ tiêu chí mới bật nút "Xem điểm"; tiến độ giữ sau render lại; mở bằng hash tự mở đúng bài; a11y (`getByRole('tab')`, `aria-selected`, `aria-expanded`).

## 4. Edge case
- **Mobile 390px**: tab cuộn ngang có gợi ý cạnh mờ; prompt dài `break-words`; không có bảng ngang (rubric dọc); thanh Zalo nổi không che nút "Chấm" (chừa `pb-24` cuối section).
- **localStorage không khả dụng/đầy/bị chặn**: bọc mọi truy cập try/catch, hiện dòng nhỏ "Trình duyệt không lưu được tiến độ; bạn vẫn làm bài bình thường" (`role="status"`), giữ state trong bộ nhớ.
- **Dữ liệu cũ/hỏng**: version `v`, bỏ qua phần không hợp lệ, không xóa khóa khác.
- **A11y**: tab theo mẫu ARIA (mũi tên trái/phải, `tabindex` luân phiên); gợi ý dùng `button aria-expanded`; kết quả chấm `aria-live="polite"`; không dựa vào màu đơn thuần (kèm chữ + biểu tượng); focus chuyển vào tiêu đề bài khi mở bằng link; tương phản AA; chữ ≥16px; tôn trọng `prefers-reduced-motion`.
- **Link chia sẻ**: hash đúng cấp+bài; nếu bài không thuộc cấp → chọn cấp đầu tiên của bài; bài không tồn tại → mở section, bỏ qua; đổi tab cập nhật hash bằng `replaceState` (không làm đầy lịch sử); đảm bảo `#hoc-cung-ai/...` không phá neo menu hiện có (kiểm `SiteHeader`).
- **Riêng tư**: không gửi tiến độ/đáp án đi đâu; ghi rõ trong dòng chú thích; không lưu nội dung học sinh tự gõ (chỉ điểm), nếu sau này có ô trả lời tự do thì chỉ giữ trong phiên.
- **SEO**: nội dung bài render sẵn trong DOM (details) để máy tìm kiếm đọc; mục nguồn có `rel="noopener noreferrer"`, mở tab mới, ghi "(mở trang ngoài)".
- **Phụ huynh/người lớn tuổi**: nhãn nút rõ động từ, không dùng thuật ngữ rubric ở giao diện ("Tự chấm bài").

## 5. Copy ngắn
- Eyebrow: **Miễn phí** · Tiêu đề: **Học cùng AI, nhưng vẫn tự nghĩ** (giữ nguyên, highlight "tự nghĩ").
- Mô tả: "Lộ trình ngắn cho từng cấp: học cách dùng AI, làm bài tập nhỏ và tự chấm. Tiến độ chỉ lưu trên máy bạn."
- Tab: "THCS (lớp 6–9)", "THPT (lớp 10–12)", "Sinh viên".
- Tiến độ: "Đã xong 3/6 bài" · trạng thái: "Chưa học", "Đang làm", "Đã xong".
- Nút: "Mở bài", "Chép prompt mẫu" (giữ), "Xem gợi ý 1/3", "Ẩn gợi ý", "Tự chấm bài", "Xem điểm của tôi", "Làm lại bài tập", "Chép link bài này", "Đã chép link", "Bài tiếp theo".
- Kết quả: "Tốt rồi! Bạn đạt {x}/{y}. Thử bài tiếp theo." · "Khá ổn: {x}/{y}. Xem lại tiêu chí còn thấp." · "Chưa đạt: {x}/{y}. Đọc gợi ý rồi làm lại, không sao cả."
- Lưu: "Tiến độ được lưu ngay trên trình duyệt này, không gửi đi đâu." · Lỗi lưu: "Không lưu được tiến độ trên trình duyệt này. Bạn vẫn làm bài bình thường."
- Nguồn: tiêu đề "Nguồn tham khảo", mô tả "Chúng tôi viết lại bằng lời riêng và dẫn nguồn để bạn tự kiểm chứng.", link "Đọc nguồn (mở trang ngoài)".
- CTA cuối: "Muốn thầy hướng dẫn trực tiếp? Làm bài test đầu vào 4 phút."

## 6. Thứ tự triển khai đề xuất
1. types + `validateCatalog` + test → 2. `aiProgress` + `aiCatalog` + test → 3. tách `LessonBody`, migrate 7 bài cũ (exercises rỗng) → 4. LevelTabs + hash → 5. ExercisePanel/Rubric (bài mẫu THCS đầu tiên) → 6. SourcesList → 7. đổ nội dung A1–A5 → 8. `npm run check`, kiểm tra tay 390px và bàn phím.
Câu hỏi mở cho chủ dự án: giữ lọc "Tất cả" hay bỏ? Ngưỡng đạt mặc định 60%? Có cần thêm huy hiệu hoàn thành không?
