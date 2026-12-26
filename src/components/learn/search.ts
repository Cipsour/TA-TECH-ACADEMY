import { DOC_GROUP_LABEL, type DocGroup, type DocMeta } from '../../content/learn/types';

export const KIND_LABEL: Record<DocMeta['kind'], string> = {
  'bai-hoc': 'Bài học',
  'cheat-sheet': 'Bảng tra nhanh',
  'bai-tap': 'Bài tập',
  'huong-dan': 'Hướng dẫn',
};

export const LEVELS = [
  { id: 'bat-dau', label: 'Bắt đầu' },
  { id: 'co-ban', label: 'Cơ bản' },
  { id: 'nang-cao', label: 'Nâng cao' },
] as const satisfies readonly { id: string; label: DocMeta['level'] }[];
export type LevelId = (typeof LEVELS)[number]['id'];

/** Bỏ dấu tiếng Việt, viết thường, gộp khoảng trắng: "Vòng Lặp  Đếm" → "vong lap dem". */
export function normalizeVi(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export interface DocFilter {
  q: string;
  group: DocGroup | null;
  level: LevelId | null;
}

/** Mọi từ trong ô tìm đều phải xuất hiện (không cần đúng thứ tự, không cần gõ dấu). */
export function filterDocs(docs: readonly DocMeta[], f: DocFilter): DocMeta[] {
  const words = normalizeVi(f.q).split(' ').filter(Boolean);
  const level = LEVELS.find((l) => l.id === f.level)?.label;
  return docs.filter((d) => {
    if (f.group && d.group !== f.group) return false;
    if (level && d.level !== level) return false;
    if (words.length === 0) return true;
    const hay = normalizeVi([d.title, d.description, DOC_GROUP_LABEL[d.group], KIND_LABEL[d.kind], d.level].join(' '));
    return words.every((w) => hay.includes(w));
  });
}

export function parseDocFilter(search: string): DocFilter {
  const p = new URLSearchParams(search);
  const group = p.get('nhom');
  const level = p.get('cap-do');
  return {
    q: (p.get('q') ?? '').slice(0, 80),
    group: group && Object.hasOwn(DOC_GROUP_LABEL, group) ? (group as DocGroup) : null,
    level: LEVELS.find((l) => l.id === level)?.id ?? null,
  };
}

export function buildDocQuery(f: DocFilter): string {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set('q', f.q.trim());
  if (f.group) p.set('nhom', f.group);
  if (f.level) p.set('cap-do', f.level);
  const s = p.toString();
  return s ? `?${s}` : '';
}
