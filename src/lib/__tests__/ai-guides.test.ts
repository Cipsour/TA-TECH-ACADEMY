import { describe, expect, it } from 'vitest';
import { AI_GUIDES } from '../../data/aiGuides';
import { filterGuides } from '../../components/home/AiGuidesSection';

describe('AI_GUIDES', () => {
  it('id duy nhất, có prompt, bước và kiểm chứng', () => {
    const ids = new Set(AI_GUIDES.map((g) => g.id));
    expect(ids.size).toBe(AI_GUIDES.length);
    for (const g of AI_GUIDES) {
      expect(g.steps.length).toBeGreaterThanOrEqual(3);
      expect(g.verify.length).toBeGreaterThanOrEqual(1);
      expect(g.prompt.length).toBeGreaterThan(30);
    }
  });
  it('lọc theo đối tượng', () => {
    expect(filterGuides(AI_GUIDES, 'Tất cả')).toHaveLength(AI_GUIDES.length);
    expect(filterGuides(AI_GUIDES, 'THCS').every((g) => g.audience.includes('THCS'))).toBe(true);
  });
});
