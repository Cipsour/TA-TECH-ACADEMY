/**
 * Giao diện sáng/tối. Mặc định SÁNG (phụ huynh lớn tuổi, đọc ngoài nắng);
 * chỉ đổi khi người dùng tự bấm nút – lựa chọn được nhớ trong localStorage.
 * index.html có đoạn script nhỏ đọc cùng key này trước khi vẽ trang để tránh nháy màu.
 */
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'ta-theme';
export const THEME_COLOR: Record<Theme, string> = { light: '#f6f3ec', dark: '#081526' };

export function parseTheme(value: unknown): Theme | null {
  return value === 'light' || value === 'dark' ? value : null;
}

export function readStoredTheme(storage: Pick<Storage, 'getItem'> | null | undefined): Theme {
  try {
    return parseTheme(storage?.getItem(THEME_STORAGE_KEY)) ?? 'light';
  } catch {
    // Safari private mode / storage bị chặn
    return 'light';
  }
}

export function applyTheme(theme: Theme, doc: Document = document): void {
  doc.documentElement.dataset.theme = theme;
  doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
}

export function persistTheme(theme: Theme, storage: Pick<Storage, 'setItem'> | null | undefined): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* bỏ qua: vẫn đổi được trong phiên hiện tại */
  }
}

export const nextTheme = (t: Theme): Theme => (t === 'dark' ? 'light' : 'dark');
