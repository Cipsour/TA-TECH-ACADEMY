import { normalizeFullName } from './identity';

/**
 * Đọc danh sách HS từ CSV do Excel xuất (UTF-8 có/không BOM, dấu phân cách "," hoặc ";").
 * Cột (Q-49): họ tên (bắt buộc), ngày sinh (tuỳ chọn, dd/mm/yyyy), ghi chú (tuỳ chọn).
 */

export interface StudentImportRow {
  line: number;
  fullName: string;
  /** ISO "YYYY-MM-DD" hoặc null. */
  dob: string | null;
  note: string | null;
}

export interface StudentImportError {
  line: number;
  message: string;
}

export interface StudentImportResult {
  rows: StudentImportRow[];
  errors: StudentImportError[];
}

export const MAX_IMPORT_ROWS = 500;

/** Tách CSV có hỗ trợ ô trong ngoặc kép ("Nguyễn, Văn A") và "" bên trong ô. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, '');
  const firstLine = src.split(/\r?\n/, 1)[0] ?? '';
  const delimiter = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i] as string;
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const HEADER_ALIASES: Record<'fullName' | 'dob' | 'note', string[]> = {
  fullName: ['ho ten', 'ho va ten', 'hoten', 'ten', 'full name', 'fullname', 'name'],
  dob: ['ngay sinh', 'ngaysinh', 'ns', 'dob', 'date of birth', 'birthday'],
  note: ['ghi chu', 'ghichu', 'lop', 'note', 'notes', 'class']
};

function headerKey(cell: string): string {
  return cell
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Ngày sinh "dd/mm/yyyy", "d/m/yyyy", "dd-mm-yyyy" hoặc "yyyy-mm-dd" → "yyyy-mm-dd". */
export function parseDob(value: string, now = new Date()): string | null {
  const v = value.trim();
  let y: number;
  let m: number;
  let d: number;
  const vn = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(v);
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
  if (vn) [d, m, y] = [Number(vn[1]), Number(vn[2]), Number(vn[3])];
  else if (iso) [y, m, d] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
  else return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  const age = now.getUTCFullYear() - y;
  if (age < 4 || age > 100) return null;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Từ bảng (đã đọc từ CSV hoặc XLSX) → danh sách dòng hợp lệ + lỗi theo số dòng (đếm như Excel, dòng 1 = tiêu đề). */
export function validateStudentTable(table: string[][], now = new Date()): StudentImportResult {
  const errors: StudentImportError[] = [];
  const rows: StudentImportRow[] = [];
  const header = table[0];
  if (!header) return { rows, errors: [{ line: 1, message: 'File trống.' }] };

  const keys = header.map(headerKey);
  const findCol = (field: keyof typeof HEADER_ALIASES) => keys.findIndex((k) => HEADER_ALIASES[field].includes(k));
  const nameCol = findCol('fullName');
  const dobCol = findCol('dob');
  const noteCol = findCol('note');
  if (nameCol < 0) {
    return { rows, errors: [{ line: 1, message: 'Không tìm thấy cột "Họ tên" ở dòng tiêu đề.' }] };
  }
  if (table.length - 1 > MAX_IMPORT_ROWS) {
    return { rows, errors: [{ line: 1, message: `Mỗi lần nhập tối đa ${MAX_IMPORT_ROWS} học sinh.` }] };
  }

  const seen = new Map<string, number>();
  table.slice(1).forEach((cells, index) => {
    const line = index + 2;
    const fullName = normalizeFullName(cells[nameCol] ?? '');
    if (!fullName) {
      errors.push({ line, message: 'Thiếu họ tên.' });
      return;
    }
    if (fullName.length > 100) {
      errors.push({ line, message: 'Họ tên dài quá 100 ký tự.' });
      return;
    }
    const dobRaw = dobCol >= 0 ? (cells[dobCol] ?? '').trim() : '';
    const dob = dobRaw ? parseDob(dobRaw, now) : null;
    if (dobRaw && !dob) {
      errors.push({ line, message: `Ngày sinh "${dobRaw}" không hợp lệ (dùng dd/mm/yyyy).` });
      return;
    }
    const dupKey = `${fullName.toLowerCase()}|${dob ?? ''}`;
    const prev = seen.get(dupKey);
    if (prev !== undefined) {
      errors.push({ line, message: `Trùng với dòng ${prev} (cùng họ tên và ngày sinh).` });
      return;
    }
    seen.set(dupKey, line);
    const note = noteCol >= 0 ? (cells[noteCol] ?? '').trim().slice(0, 100) || null : null;
    rows.push({ line, fullName, dob, note });
  });
  return { rows, errors };
}
