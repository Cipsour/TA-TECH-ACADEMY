/**
 * Sinh username, mã lớp, mã biên nhận, mật khẩu tạm.
 * Dùng Web Crypto (có sẵn trong Node ≥ 19 và mọi trình duyệt) để chạy được cả 2 phía.
 */

/** Bỏ dấu tiếng Việt, đ → d. "Nguyễn Văn Đạt" → "Nguyen Van Dat". */
export function removeVietnameseTones(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

/** Chuẩn hoá họ tên: gộp khoảng trắng, viết hoa chữ đầu mỗi từ. "  nguyễn  văn AN " → "Nguyễn Văn An". */
export function normalizeFullName(input: string): string {
  return input
    .normalize('NFC')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toLocaleUpperCase('vi') + w.slice(1).toLocaleLowerCase('vi'))
    .join(' ');
}

/**
 * Username gốc (Q-14): tên + chữ cái đầu của họ và đệm, không dấu, chữ thường.
 * "Nguyễn Văn An" → "an.nv"; "An" → "an"; "Lê Thị Ngọc Bích" → "bich.ltn".
 * Trả "" nếu tên không có chữ cái Latin nào.
 */
export function baseUsername(fullName: string): string {
  const words = removeVietnameseTones(fullName)
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const given = words.at(-1);
  if (!given) return '';
  const initials = words
    .slice(0, -1)
    .map((w) => w[0])
    .join('');
  return initials ? `${given}.${initials}` : given;
}

/**
 * Thêm số khi trùng: "an.nv" → "an.nv2", "an.nv3"… `taken` là tập username đã có (chữ thường).
 * Hàm cập nhật `taken` để gọi liên tiếp trong một lần import không bị trùng nhau.
 */
export function uniqueUsername(base: string, taken: Set<string>): string {
  const root = base || 'hocsinh';
  let candidate = root;
  for (let n = 2; taken.has(candidate); n += 1) candidate = `${root}${n}`;
  taken.add(candidate);
  return candidate;
}

/** Bảng ký tự cho mã lớp/mã bài: chữ hoa + số, bỏ 0 O 1 I L để đọc to và gõ không nhầm. */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/** Bảng ký tự mật khẩu tạm: chữ thường + số, bỏ 0 o 1 l i. */
export const PASSWORD_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

export function randomString(length: number, alphabet: string): string {
  const out: string[] = [];
  // Loại bỏ giá trị ≥ ngưỡng để phân bố đều (tránh lệch modulo).
  const limit = 256 - (256 % alphabet.length);
  const buf = new Uint8Array(length * 2);
  while (out.length < length) {
    globalThis.crypto.getRandomValues(buf);
    for (const byte of buf) {
      if (byte < limit && out.length < length) out.push(alphabet[byte % alphabet.length] as string);
    }
  }
  return out.join('');
}

/** Mã lớp 6 ký tự, ví dụ "K7MPQ3". */
export function generateJoinCode(): string {
  return randomString(6, CODE_ALPHABET);
}

/** Mã mở bài tập 6 ký tự (phạm vi "Mở có mã"). */
export function generateAccessCode(): string {
  return randomString(6, CODE_ALPHABET);
}

/** Mã biên nhận dạng "TA-7K3M-9Q2P" (Q-39). */
export function generateReceiptCode(): string {
  const raw = randomString(8, CODE_ALPHABET);
  return `TA-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

/** Mật khẩu tạm 8 ký tự, in dạng "kx7m-p4qa" (Q-15). Giá trị lưu/so sánh là bản không có gạch. */
export function generateTempPassword(): { value: string; printable: string } {
  const value = randomString(8, PASSWORD_ALPHABET);
  return { value, printable: `${value.slice(0, 4)}-${value.slice(4)}` };
}

/**
 * Chuẩn hoá mã người dùng gõ: bỏ khoảng trắng và gạch, viết hoa,
 * đổi ký tự dễ nhầm về ký tự trong bảng (O→0 không có nên O bị giữ và sẽ không khớp).
 */
export function normalizeCode(input: string): string {
  return input.replace(/[\s-]/g, '').toUpperCase();
}
