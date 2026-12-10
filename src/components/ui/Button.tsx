import React from 'react';

type Variant = 'primary' | 'zalo' | 'outline' | 'outlineInverse' | 'ghost';
type Size = 'md' | 'lg';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-cta-400 hover:bg-cta-300 text-ink shadow-sm',
  zalo: 'bg-zalo-500 hover:bg-zalo-600 text-white shadow-sm',
  outline: 'border-2 border-brand-600 text-brand-700 hover:bg-brand-50 bg-white',
  outlineInverse: 'border-2 border-white text-white hover:bg-white/10',
  ghost: 'text-brand-700 hover:bg-brand-50',
};
const SIZE: Record<Size, string> = {
  md: 'min-h-12 px-5 text-base',
  lg: 'min-h-14 px-7 text-lg',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', full = false): string {
  return [
    'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-colors cursor-pointer',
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
  <button type={type} className={`${buttonClass(variant, size, full)} ${className}`} {...rest} />
);
