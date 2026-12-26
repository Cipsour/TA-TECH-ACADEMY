/**
 * Ghi bước học thử ẩn danh lên máy chủ. Mã phiên ngẫu nhiên chỉ sống trong tab (sessionStorage),
 * đóng tab là mất; mỗi bước của mỗi bài chỉ gửi một lần trong phiên. Trình duyệt bật Do Not Track thì không gửi.
 */
import { SESSION_ID_RE, type TrialStage } from './trialStats';

const SESSION_KEY = 'ta_trial_session';
const SENT_KEY = 'ta_trial_sent';
const ENDPOINT = '/api/analytics/trial-event';

function newSessionId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function sessionId(): string {
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved && SESSION_ID_RE.test(saved)) return saved;
    const id = newSessionId();
    sessionStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return newSessionId();
  }
}

/** Đánh dấu đã gửi; trả false nếu đã gửi rồi. Không lưu được thì vẫn gửi (máy chủ đếm theo phiên nên trùng cũng không sao). */
function markOnce(key: string): boolean {
  try {
    const list: unknown = JSON.parse(sessionStorage.getItem(SENT_KEY) ?? '[]');
    const sent = Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
    if (sent.includes(key)) return false;
    sessionStorage.setItem(SENT_KEY, JSON.stringify([...sent.slice(-100), key]));
    return true;
  } catch {
    return true;
  }
}

export function trackTrial(lessonId: string, stage: TrialStage): void {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  if (navigator.doNotTrack === '1') return;
  if (!markOnce(`${lessonId}:${stage}`)) return;
  try {
    void fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: sessionId(), lessonId, stage }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* thống kê không bao giờ được làm hỏng bài học */
  }
}
