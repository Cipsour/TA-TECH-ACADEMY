import React, { useRef } from 'react';
import { INPUT } from './parts';

interface CodeEditorProps {
  id: string;
  value: string;
  onValue: (v: string) => void;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
}

const INDENT = '    ';

/** Ô dán code: Tab chèn 4 dấu cách; Esc rồi Tab (hoặc Shift+Tab) để rời ô bằng bàn phím. */
export const CodeEditor: React.FC<CodeEditorProps> = ({ value, onValue, ...ids }) => {
  const letTabThrough = useRef(false);

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      letTabThrough.current = true;
      return;
    }
    const isTab = e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey;
    if (!isTab) {
      if (e.key !== 'Shift') letTabThrough.current = false;
      return;
    }
    if (letTabThrough.current) return;
    e.preventDefault();
    const el = e.currentTarget;
    // execCommand giữ được Ctrl+Z; trình duyệt không hỗ trợ thì chèn thủ công
    if (typeof document.execCommand === 'function' && document.execCommand('insertText', false, INDENT)) return;
    const { selectionStart, selectionEnd } = el;
    el.setRangeText(INDENT, selectionStart, selectionEnd, 'end');
    onValue(el.value);
  };

  return (
    <textarea
      {...ids}
      rows={12}
      value={value}
      wrap="off"
      spellCheck={false}
      autoCapitalize="off"
      autoCorrect="off"
      autoComplete="off"
      onChange={(e) => onValue(e.target.value)}
      onKeyDown={onKeyDown}
      onBlur={() => {
        letTabThrough.current = false;
      }}
      className={`${INPUT} overflow-x-auto font-mono leading-relaxed [tab-size:4]`}
    />
  );
};
