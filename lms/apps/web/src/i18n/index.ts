import { vi } from './vi';

/**
 * Mọi chuỗi giao diện đi qua t() (Q-53) để thêm tiếng Anh ở GD2 mà không sửa component.
 * Hỗ trợ tham số {name}: t('dashboard.hello', { name: 'An' }).
 */
export type MessageKey = keyof typeof vi;

export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const template: string = vi[key] ?? vi['common.error'];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`));
}
