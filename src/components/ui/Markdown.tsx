import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/** Markdown an toàn: không render HTML thô. Dùng cho tài liệu, đề bài và nhận xét. Style: class .prose-ta trong index.css */
export const Markdown: React.FC<{ children: string; className?: string }> = ({ children, className = '' }) => (
  <div className={`prose-ta ${className}`}>
    <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
  </div>
);
