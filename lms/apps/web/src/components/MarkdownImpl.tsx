import { useMemo } from 'react';
import { renderMarkdown } from './markdownRender';

export default function MarkdownImpl({ source }: { source: string }) {
  const html = useMemo(() => renderMarkdown(source), [source]);
  return <div className="prose-ta" dangerouslySetInnerHTML={{ __html: html }} />;
}
