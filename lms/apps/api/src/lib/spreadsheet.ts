import ExcelJS from 'exceljs';
import { parseCsv } from '@ta-lms/shared';
import { badRequest } from './errors';

export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

/** Đọc file CSV hoặc XLSX (sheet đầu tiên) thành bảng chuỗi. Ngày trong Excel đổi thành dd/mm/yyyy. */
export async function readTable(buffer: Buffer, contentType: string | undefined): Promise<string[][]> {
  if (buffer.length === 0) throw badRequest('File trống.');
  if (buffer.length > MAX_IMPORT_BYTES) throw badRequest('File tối đa 2 MB.');
  const isZip = buffer[0] === 0x50 && buffer[1] === 0x4b;
  if (isZip || contentType?.includes('spreadsheetml')) return readXlsx(buffer);
  const text = buffer.toString('utf8');
  if (text.includes('�')) {
    throw badRequest('File CSV không phải UTF-8. Trong Excel chọn "Lưu thành" → "CSV UTF-8", hoặc nộp file .xlsx.');
  }
  return parseCsv(text);
}

async function readXlsx(buffer: Buffer): Promise<string[][]> {
  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(buffer as unknown as ArrayBuffer);
  } catch {
    throw badRequest('Không đọc được file Excel. Em lưu lại dạng .xlsx rồi thử lại.');
  }
  const sheet = wb.worksheets[0];
  if (!sheet) throw badRequest('File Excel không có trang tính nào.');
  const rows: string[][] = [];
  sheet.eachRow({ includeEmpty: false }, (row) => {
    const cells: string[] = [];
    for (let c = 1; c <= row.cellCount; c += 1) cells.push(cellText(row.getCell(c).value));
    rows.push(cells);
  });
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function cellText(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(value.getUTCDate())}/${pad(value.getUTCMonth() + 1)}/${value.getUTCFullYear()}`;
  }
  if (typeof value === 'object') {
    if ('richText' in value) return value.richText.map((t) => t.text).join('');
    if ('text' in value && typeof value.text === 'string') return value.text;
    if ('result' in value) return cellText(value.result as ExcelJS.CellValue);
    return '';
  }
  return String(value);
}
