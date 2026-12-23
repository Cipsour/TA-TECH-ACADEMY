import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MarkdownBase, type TocItem } from '../learn/markdownParts';

/** Markdown an toàn: không render HTML thô. Dùng cho tài liệu, đề bài và nhận xét. Style: class .prose-ta trong index.css */
export const Markdown: React.FC<{ children: string; className?: string; toc?: TocItem[] }> = (props) => (
  <MarkdownBase engine={ReactMarkdown} gfm={remarkGfm} {...props} />
);
