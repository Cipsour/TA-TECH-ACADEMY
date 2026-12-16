import React from 'react';

/**
 * primary  – nền màu nhấn: mỗi khu vực màn hình chỉ 1 nút loại này.
 * outline  – nút phụ, viền 1px.
 * zalo     – riêng cho hành động mở Zalo.
 * zaloOutline – giữ chỗ qua Zalo trong card (không tranh nút chính).
 * ghost    – nút chữ.
 */
export type Variant = 'primary' | 'outline' | 'zalo' | 'zaloOutline' | 'ghost';
type Size = 'md' | 'lg';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-accent hover:bg-accent-hover text-on-accent',
  outline: 'border border-control text-ink bg-transparent hover:bg-accent-soft',
  zalo: 'bg-accent hover:bg-accent-hover text-on-accent',
  zaloOutline: 'border border-control text-ink bg-transparent hover:border-accent hover:bg-accent-soft',
  ghost: 'text-accent-ink hover:bg-accent-soft',
};
const SIZE: Record<Size, string> = {
  md: 'min-h-12 px-5 text-base',
  lg: 'min-h-12 sm:min-h-[52px] px-6 text-base sm:text-[17px]',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', full = false): string {
  return [
    'inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold transition-colors duration-200 cursor-pointer',
    'disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]',
    VARIANT[variant],
    SIZE[size],
    full ? 'w-full' : '',
  ].join(' ');
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  full?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', size = 'md', full = false, className = '', type = 'button', ...rest }) => (
  <button type={type} className={`${buttonClass(variant as Variant, size as Size, full)} ${className}`} {...rest} />
);

/** Link chữ có mũi tên – hành động phụ. */
export const TextLink: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({ className = '', children, type = 'button', ...rest }) => (
  <button
    type={type}
    className={`inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent-ink underline-offset-4 hover:underline cursor-pointer ${className}`}
    {...rest}
  >
    {children} <span aria-hidden="true">→</span>
  </button>
);
