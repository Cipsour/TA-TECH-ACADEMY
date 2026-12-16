import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { WORSE_AND_WORSE } from '../case-studies/worse-and-worse';
import { ALL_SESSIONS, FAQS, PHASES, SESSION_COUNT } from '../game-course';
import { caseStudySchema, mediaSchema } from '../schema';

describe('dữ liệu khóa học', () => {
  it('có đủ 16 buổi liên tục 1..16', () => {
    expect(ALL_SESSIONS.map((s) => s.number)).toEqual(Array.from({ length: SESSION_COUNT }, (_, i) => i + 1));
    expect(SESSION_COUNT).toBe(16);
  });
  it('mỗi buổi thuộc đúng 1 giai đoạn, id giai đoạn chỉ a-z0-9-', () => {
    const seen = new Set<number>();
    for (const p of PHASES) {
      expect(p.id).toMatch(/^[a-z0-9-]+$/);
      for (const s of p.sessions) {
        expect(seen.has(s.number)).toBe(false);
        seen.add(s.number);
      }
    }
    expect(seen.size).toBe(16);
  });
  it('4 mốc đúng buổi 4, 8, 12, 16', () => {
    expect(ALL_SESSIONS.filter((s) => s.milestone).map((s) => s.number)).toEqual([4, 8, 12, 16]);
  });
  it('FAQ không để trống và không lộ nhãn [XÁC NHẬN]', () => {
    for (const f of FAQS) {
      expect(f.a.length).toBeGreaterThan(4);
      expect(f.a).not.toMatch(/\[XÁC NHẬN|TODO/i);
    }
  });
});

describe('dữ liệu case study', () => {
  it('parse đúng schema, khoảng buổi của mốc khớp 4 giai đoạn', () => {
    expect(() => caseStudySchema.parse(WORSE_AND_WORSE)).not.toThrow();
    expect(WORSE_AND_WORSE.milestones.map((m) => m.sessionRange)).toEqual([[1, 4], [5, 8], [9, 12], [13, 16]]);
  });
  it('mặc định chưa published (chờ phụ huynh đồng ý) và không có mốc nào đã xong', () => {
    expect(WORSE_AND_WORSE.published).toBe(false);
    expect(WORSE_AND_WORSE.milestones.every((m) => m.status === 'chua-bat-dau')).toBe(true);
  });
  it('mốc hoàn thành bắt buộc có doneDate; mốc chưa bắt đầu không có media', () => {
    const base = { ...WORSE_AND_WORSE };
    const done = { ...base, milestones: [{ ...base.milestones[0], status: 'hoan-thanh' as const }] };
    expect(caseStudySchema.safeParse(done).success).toBe(false);
    const media = { kind: 'image' as const, src: '/x.webp', alt: 'Ảnh thử nghiệm', consentConfirmed: true as const };
    const notStarted = { ...base, milestones: [{ ...base.milestones[0], media: [media] }] };
    expect(caseStudySchema.safeParse(notStarted).success).toBe(false);
  });
  it('media chưa có đồng ý của phụ huynh thì không qua schema', () => {
    const bad = { kind: 'image', src: '/x.webp', alt: 'Ảnh thử nghiệm', consentConfirmed: false };
    expect(mediaSchema.safeParse(bad).success).toBe(false);
    expect(mediaSchema.safeParse({ ...bad, consentConfirmed: undefined }).success).toBe(false);
  });
  it('mọi media (đặc biệt demo) trỏ tới file có thật trong public/', () => {
    const all = [
      ...(WORSE_AND_WORSE.cover ? [WORSE_AND_WORSE.cover] : []),
      ...WORSE_AND_WORSE.startingMedia,
      ...WORSE_AND_WORSE.milestones.flatMap((m) => m.media),
      ...WORSE_AND_WORSE.journal.flatMap((j) => j.media),
    ];
    for (const m of all.filter((x) => x.src.startsWith('/'))) expect(existsSync(path.join(process.cwd(), 'public', m.src)), m.src).toBe(true);
  });
  it('không lộ nội dung nhạy cảm hoặc tên thật trong dữ liệu công khai', () => {
    const text = JSON.stringify(WORSE_AND_WORSE) + JSON.stringify(ALL_SESSIONS);
    expect(text).not.toMatch(/bad ending|tự tử|analog horror|Mỹ Vân/i);
  });
});
