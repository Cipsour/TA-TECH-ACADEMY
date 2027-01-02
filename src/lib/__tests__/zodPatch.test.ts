import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { classSchema } from '../lms/contract';
import { openingSchema } from '../openings';
import { patchOf } from '../zodPatch';

describe('patchOf (zod 4)', () => {
  const schema = z.object({ title: z.string().min(1), status: z.enum(['active', 'archived']).default('active'), tags: z.array(z.string()).default([]) });

  it('không điền default cho trường không gửi lên', () => {
    expect(patchOf(schema).parse({ title: 'A' })).toEqual({ title: 'A' });
    expect(patchOf(schema).parse({})).toEqual({});
  });

  it('vẫn kiểm tra trường có gửi lên', () => {
    expect(patchOf(schema).safeParse({ status: 'x' }).success).toBe(false);
    expect(patchOf(schema).safeParse({ title: '' }).success).toBe(false);
    expect(patchOf(schema).parse({ status: 'archived' })).toEqual({ status: 'archived' });
  });

  it('PATCH lớp mở không tự mở lại lớp đã đóng; PATCH lớp LMS không đổi trạng thái', () => {
    expect(patchOf(openingSchema).parse({ schedule: 'T7 · 14:00–15:30' })).toEqual({ schedule: 'T7 · 14:00–15:30' });
    expect(patchOf(classSchema).parse({ name: 'Lớp Python 1' })).not.toHaveProperty('status');
  });

  it('schema gốc vẫn điền default khi tạo mới', () => {
    expect(schema.parse({ title: 'A' })).toEqual({ title: 'A', status: 'active', tags: [] });
  });
});
