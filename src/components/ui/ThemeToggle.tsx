import React from 'react';
import { Moon, Sun } from 'lucide-react';
import type { Theme } from '../../lib/theme';

interface Props {
  theme: Theme;
  onToggle: () => void;
  className?: string;
  withLabel?: boolean;
}

export const ThemeToggle: React.FC<Props> = ({ theme, onToggle, className = '', withLabel = false }) => {
  const label = theme === 'dark' ? 'Chuyển sang nền sáng' : 'Chuyển sang nền tối';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className={`${className.includes('hidden') ? '' : 'inline-flex'} min-h-12 min-w-12 items-center justify-center gap-2 rounded-full border border-rule text-ink hover:bg-accent-soft cursor-pointer ${className}`}
    >
      {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      {withLabel && <span className="pr-2 font-semibold">{theme === 'dark' ? 'Nền sáng' : 'Nền tối'}</span>}
    </button>
  );
};
