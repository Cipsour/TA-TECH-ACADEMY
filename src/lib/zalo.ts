/**
 * Zalo cá nhân (zalo.me/<sđt>) KHÔNG nhận nội dung tin nhắn soạn sẵn qua URL (?text= bị bỏ qua).
 * Vì vậy: sao chép tin nhắn vào clipboard → mở Zalo → nhắc người dùng "giữ ô chat → Dán".
 * Muốn bỏ bước Dán thì cần Zalo OA.
 */
import { track } from './analytics';

export const ZALO_PHONE = '0901315275';
export const ZALO_PHONE_DISPLAY = '0901.315.275';
export const ZALO_URL = `https://zalo.me/${ZALO_PHONE}`;

export type ZaloIntent = 'hold_seat' | 'ask' | 'test_result' | 'booking' | 'registration';

export interface ZaloMessageInput {
  intent: ZaloIntent;
  course?: string;
  grade?: string;
  intakeLabel?: string;
  /** Tóm tắt kết quả test, ví dụ "Gợi ý: Lập trình THCS – học phần 1" */
  resultSummary?: string;
}

const clean = (s: string | undefined): string => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, 120);

export function buildZaloMessage(input: ZaloMessageInput): string {
  const course = clean(input.course);
  const grade = clean(input.grade);
  const intake = clean(input.intakeLabel);
  const lines: string[] = ['Chào thầy Tuấn Anh,'];

  switch (input.intent) {
    case 'hold_seat':
      lines.push(`Tôi muốn giữ chỗ khóa ${course || '(chưa chọn khóa)'}${intake ? ` – đợt ${intake}` : ''}.`);
      break;
    case 'test_result':
      lines.push('Con tôi vừa làm test đầu vào trên website.');
      if (input.resultSummary) lines.push(clean(input.resultSummary));
      lines.push('Thầy gửi giúp lộ trình chi tiết và lịch học thử nhé.');
      break;
    case 'booking':
      lines.push(`Tôi vừa đặt lịch học thử${course ? ` khóa ${course}` : ''} trên website, nhờ thầy xác nhận giúp.`);
      break;
    case 'registration':
      lines.push(`Tôi vừa đăng ký tư vấn${course ? ` khóa ${course}` : ''} trên website.`);
      break;
    case 'ask':
    default:
      lines.push(course ? `Tôi muốn hỏi lịch học và học phí khóa ${course}.` : 'Tôi muốn hỏi lịch học và học phí các khóa Tin học.');
  }
  if (grade) lines.push(`Khối lớp: ${grade}.`);
  return lines.join('\n');
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* rơi xuống cách dự phòng */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export const ZALO_TOAST_EVENT = 'ta:zalo-copied';

/**
 * Mở Zalo. Phải gọi trực tiếp trong onClick (không await trước window.open) để không bị chặn popup.
 * @param location vị trí nút, dùng cho event zalo_click (hero, floating, intake, test_result…)
 */
const DEDUPE_MS = 1000;
let lastOpen: { location: string; at: number } | null = null;

/** Chỉ dùng trong test: xóa trạng thái chống bấm đúp giữa các test. */
export function resetZaloDedupe(): void {
  lastOpen = null;
}

export function openZalo(location: string, message?: ZaloMessageInput): void {
  // Bấm đúp cùng một nút trong 1 giây: không gửi trùng event, không mở 2 tab.
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (lastOpen && lastOpen.location === location && now - lastOpen.at < DEDUPE_MS) return;
  lastOpen = { location, at: now };
  track('zalo_click', {
    location,
    intent: message?.intent,
    course: message?.course,
    grade: message?.grade,
  });
  window.open(ZALO_URL, '_blank', 'noopener,noreferrer');
  if (!message) return;
  const text = buildZaloMessage(message);
  void copyText(text).then((copied) => {
    window.dispatchEvent(new CustomEvent(ZALO_TOAST_EVENT, { detail: { copied, text } }));
  });
}
