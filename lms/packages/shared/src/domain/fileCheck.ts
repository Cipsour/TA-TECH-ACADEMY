/**
 * Kiểm tra file nộp bài (SRS mục 7): không tin đuôi file, đọc "magic bytes" ở đầu file.
 * Hàm thuần: nhận vài KB đầu file (Uint8Array), dùng được ở worker Node và trình duyệt.
 */

export const BLOCKED_EXTENSIONS = new Set(['exe', 'bat', 'cmd', 'ps1', 'msi', 'com', 'scr', 'vbs', 'jar', 'apk', 'dll', 'sh']);

/** Nhóm định dạng; các định dạng Office mới (.docx…), .sb3, .zip đều là ZIP ở mức byte. */
export type DetectedKind = 'pdf' | 'png' | 'jpeg' | 'gif' | 'webp' | 'heic' | 'zip' | 'mp4' | 'ole' | 'executable' | 'text' | 'unknown';

const EXT_KIND: Record<string, DetectedKind[]> = {
  pdf: ['pdf'],
  png: ['png'],
  jpg: ['jpeg'],
  jpeg: ['jpeg'],
  gif: ['gif'],
  webp: ['webp'],
  heic: ['heic'],
  heif: ['heic'],
  docx: ['zip'],
  pptx: ['zip'],
  xlsx: ['zip'],
  zip: ['zip'],
  sb3: ['zip'],
  doc: ['ole'],
  xls: ['ole'],
  ppt: ['ole'],
  mp4: ['mp4'],
  mov: ['mp4'],
  py: ['text'],
  cpp: ['text'],
  c: ['text'],
  h: ['text'],
  js: ['text'],
  ts: ['text'],
  html: ['text'],
  css: ['text'],
  gd: ['text'],
  ino: ['text'],
  txt: ['text'],
  md: ['text'],
  json: ['text'],
  csv: ['text']
};

export function fileExtension(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot < 0 ? '' : name.slice(dot + 1).toLowerCase();
}

function startsWith(bytes: Uint8Array, sig: number[], offset = 0): boolean {
  return sig.every((b, i) => bytes[offset + i] === b);
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.slice(start, start + length));
}

/** Nhận diện định dạng từ các byte đầu file (nên đưa ≥ 512 byte). */
export function detectKind(bytes: Uint8Array): DetectedKind {
  if (bytes.length === 0) return 'unknown';
  if (startsWith(bytes, [0x4d, 0x5a])) return 'executable'; // MZ: .exe/.dll Windows
  if (startsWith(bytes, [0x7f, 0x45, 0x4c, 0x46])) return 'executable'; // ELF
  if (startsWith(bytes, [0xcf, 0xfa, 0xed, 0xfe]) || startsWith(bytes, [0xfe, 0xed, 0xfa, 0xcf])) return 'executable'; // Mach-O
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) return 'pdf'; // %PDF
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return 'png';
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'jpeg';
  if (ascii(bytes, 0, 4) === 'GIF8') return 'gif';
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') return 'webp';
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) || startsWith(bytes, [0x50, 0x4b, 0x05, 0x06])) return 'zip';
  if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return 'ole'; // Office 97-2003
  if (ascii(bytes, 4, 4) === 'ftyp') {
    const brand = ascii(bytes, 8, 4);
    if (['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) return 'heic';
    return 'mp4';
  }
  if (looksLikeText(bytes)) return 'text';
  return 'unknown';
}

/** Văn bản UTF-8 hợp lệ, không có byte NUL. */
function looksLikeText(bytes: Uint8Array): boolean {
  if (bytes.includes(0)) return false;
  try {
    // Bỏ byte cuối có thể bị cắt giữa ký tự nhiều byte.
    new TextDecoder('utf-8', { fatal: true }).decode(bytes.slice(0, Math.max(0, bytes.length - 4)));
    return true;
  } catch {
    return false;
  }
}

export type FileVerdict = { ok: true; kind: DetectedKind } | { ok: false; reason: string };

/**
 * Quyết định nhận/từ chối: đuôi phải nằm trong danh sách GV cho phép, không nằm trong danh sách cấm,
 * và nội dung thật phải khớp với đuôi (ví dụ .exe đổi tên thành .pdf → từ chối).
 */
export function verifyUploadedFile(name: string, head: Uint8Array, allowedExt: string[]): FileVerdict {
  const ext = fileExtension(name);
  if (!ext) return { ok: false, reason: 'File không có phần mở rộng (ví dụ .pdf, .jpg).' };
  if (BLOCKED_EXTENSIONS.has(ext)) return { ok: false, reason: `Không nhận file .${ext} vì lý do an toàn.` };
  const allowed = allowedExt.map((e) => e.toLowerCase().replace(/^\./, ''));
  if (allowed.length > 0 && !allowed.includes(ext)) {
    return { ok: false, reason: `Bài này chỉ nhận: ${allowed.map((e) => `.${e}`).join(', ')}.` };
  }
  const kind = detectKind(head);
  if (kind === 'executable') return { ok: false, reason: 'File chứa chương trình thực thi, không được nộp.' };
  const expected = EXT_KIND[ext];
  if (!expected) return { ok: false, reason: `Hệ thống chưa hỗ trợ file .${ext}.` };
  if (!expected.includes(kind)) {
    return { ok: false, reason: `Nội dung file không đúng định dạng .${ext}. Em kiểm tra lại file nhé.` };
  }
  return { ok: true, kind };
}
