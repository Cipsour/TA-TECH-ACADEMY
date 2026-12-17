/**
 * Theo dõi phễu học thử ẩn danh phía client (không thu thập thông tin cá nhân).
 * Các bước chuẩn: open -> run -> complete -> view_classes -> register
 */

export type TrialFunnelStage =
  | "open"
  | "run"
  | "complete"
  | "view_classes"
  | "register";

const SESSION_KEY = "ta_trial_session_id";
const LAST_LESSON_KEY = "ta_trial_last_lesson";
const SENT_CACHE_KEY = "ta_trial_sent_events";

function generateSessionId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID().replace(/-/g, "").slice(0, 24);
    }
  } catch {}
  return "s" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getTrialSessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!id || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
      id = generateSessionId();
    }
    sessionStorage.setItem(SESSION_KEY, id);
    localStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return generateSessionId();
  }
}

export function rememberTrialLesson(lessonId: string) {
  try {
    sessionStorage.setItem(LAST_LESSON_KEY, lessonId);
  } catch {}
}

export function getLastTrialLesson(): string | null {
  try {
    return sessionStorage.getItem(LAST_LESSON_KEY);
  } catch {
    return null;
  }
}

function alreadySent(cacheKey: string): boolean {
  try {
    const raw = sessionStorage.getItem(SENT_CACHE_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) && list.includes(cacheKey);
  } catch {
    return false;
  }
}

function markSent(cacheKey: string) {
  try {
    const raw = sessionStorage.getItem(SENT_CACHE_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = Array.isArray(list) ? list.slice(-80) : [];
    if (!next.includes(cacheKey)) next.push(cacheKey);
    sessionStorage.setItem(SENT_CACHE_KEY, JSON.stringify(next));
  } catch {}
}

export function trackTrialEvent(
  lessonId: string,
  stage: TrialFunnelStage,
  programId?: string,
): void {
  if (!lessonId || !/^[a-z0-9-]{1,60}$/.test(lessonId)) return;
  if (stage === "open" || stage === "run" || stage === "complete") {
    rememberTrialLesson(lessonId);
  }
  const sessionId = getTrialSessionId();
  const dedupeKey = `${sessionId}:${lessonId}:${stage}`;
  if (alreadySent(dedupeKey)) return;
  markSent(dedupeKey);

  try {
    const payload = JSON.stringify({
      sessionId,
      lessonId,
      stage,
      ...(programId ? { programId } : {}),
    });
    void fetch("/api/analytics/trial-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
