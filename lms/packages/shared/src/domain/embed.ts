/**
 * Nhúng nội dung bài học an toàn: chỉ https, chỉ nhúng iframe với các host trong CSP (YouTube không theo dõi, Scratch);
 * mọi link khác chỉ mở tab mới. Không bao giờ nhúng URL do người dùng nhập mà chưa qua hàm này.
 */
export type AttachmentKind = 'youtube' | 'pdf' | 'link' | 'scratch' | 'colab' | 'wokwi' | 'slides';

export const ATTACHMENT_KINDS: AttachmentKind[] = ['youtube', 'pdf', 'link', 'scratch', 'colab', 'wokwi', 'slides'];

export interface Attachment {
  kind: AttachmentKind;
  url: string;
  title: string;
}

export function parseHttpsUrl(value: string): URL | null {
  try {
    const u = new URL(value.trim());
    return u.protocol === 'https:' && u.hostname.includes('.') && !u.username && !u.password ? u : null;
  } catch {
    return null;
  }
}

const YT_ID = /^[\w-]{11}$/;

/** Trả URL iframe an toàn, hoặc null nếu chỉ nên mở bằng link. */
export function embedUrlFor(kind: AttachmentKind, url: string): string | null {
  const u = parseHttpsUrl(url);
  if (!u) return null;
  const host = u.hostname.replace(/^www\./, '');
  if (kind === 'youtube') {
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.slice(1);
    else if (host === 'youtube.com' || host === 'm.youtube.com') {
      id = u.pathname === '/watch' ? u.searchParams.get('v') : /^\/(embed|shorts)\/([\w-]{11})/.exec(u.pathname)?.[2] ?? null;
    }
    return id && YT_ID.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }
  if (kind === 'scratch' && host === 'scratch.mit.edu') {
    const id = /^\/projects\/(\d{1,12})/.exec(u.pathname)?.[1];
    return id ? `https://scratch.mit.edu/projects/${id}/embed` : null;
  }
  return null;
}

/** Kiểm tra attachment người dùng gửi lên: URL hợp lệ, và kind youtube/scratch phải đúng host. */
export function validateAttachment(a: Attachment): string | null {
  if (!parseHttpsUrl(a.url)) return 'Đường dẫn phải bắt đầu bằng https://';
  if (a.kind === 'youtube' && !embedUrlFor('youtube', a.url)) return 'Link YouTube không đúng (ví dụ https://youtu.be/XXXXXXXXXXX).';
  if (a.kind === 'scratch' && !embedUrlFor('scratch', a.url)) return 'Link Scratch phải dạng https://scratch.mit.edu/projects/123456.';
  return null;
}
