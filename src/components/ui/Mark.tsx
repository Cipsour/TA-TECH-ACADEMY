import React from 'react';

/**
 * Tô nổi đúng 1 cụm từ trong tiêu đề (dải bút dạ quang).
 * Nếu `highlight` không nằm trong `text` thì trả về chữ thường – không làm vỡ tiêu đề.
 */
export function splitHighlight(text: string, highlight?: string): [string, string, string] | null {
  if (!highlight) return null;
  const i = text.indexOf(highlight);
  if (i < 0) return null;
  return [text.slice(0, i), highlight, text.slice(i + highlight.length)];
}

export const Marked: React.FC<{ text: string; highlight?: string }> = ({ text, highlight }) => {
  const parts = splitHighlight(text, highlight);
  if (!parts) return <>{text}</>;
  return (
    <>
      {parts[0]}
      <span className="mark">{parts[1]}</span>
      {parts[2]}
    </>
  );
};
