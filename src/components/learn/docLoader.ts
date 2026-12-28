/** Nội dung tài liệu nạp lười: mỗi file .md là một chunk riêng. */
const FILES = import.meta.glob<string>('/content/tai-lieu/*.md', { query: '?raw', import: 'default' });
const cache = new Map<string, string>();

export const cachedDoc = (slug: string): string | undefined => cache.get(slug);

export async function loadDoc(slug: string): Promise<string> {
  const hit = cache.get(slug);
  if (hit !== undefined) return hit;
  const load = FILES[`/content/tai-lieu/${slug}.md`];
  if (!load) throw new Error(`Thiếu file nội dung: ${slug}`);
  const md = await load();
  cache.set(slug, md);
  return md;
}
