// @vitest-environment node
import fs from 'fs/promises';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { ADMIN, STUDENT, setupApp } from './helpers';

const ctx = setupApp();
const send = (body: object) => request(ctx.app).post('/api/analytics/trial-event').send(body);

describe('thống kê học thử', () => {
  it('ghi sự kiện hợp lệ vào file, không lưu trường lạ; dữ liệu sai thì 400 có error', async () => {
    await send({ sessionId: 'abcd1234efgh', lessonId: 'python', stage: 'open', phone: '0900000000' }).expect(202);
    await send({ sessionId: 'abcd1234efgh', lessonId: 'python', stage: 'complete' }).expect(202);
    const bad = await send({ sessionId: 'x', lessonId: 'python', stage: 'open' }).expect(400);
    expect(typeof bad.body.error).toBe('string');
    await send({ sessionId: 'abcd1234efgh', lessonId: 'khong-co', stage: 'open' }).expect(400);
    const raw = await fs.readFile(ctx.file('trial-events.jsonl'), 'utf-8');
    expect(raw.trim().split('\n')).toHaveLength(2);
    expect(raw).not.toContain('0900000000');
  });

  it('chỉ thầy xem được bảng tổng hợp; khoảng ngày lạ thì về 30', async () => {
    await send({ sessionId: 'abcd1234efgh', lessonId: 'phithuyen', stage: 'open' }).expect(202);
    await request(ctx.app).get('/api/lms/trial-stats').expect(401);
    const student = await ctx.token(STUDENT);
    await ctx.as(student).get('/api/lms/trial-stats').expect(403);
    const admin = await ctx.token(ADMIN);
    const res = await ctx.as(admin).get('/api/lms/trial-stats?days=abc').expect(200);
    expect(res.body.summary).toMatchObject({ range: '30', sessions: 1, totals: { open: 1 } });
    expect(res.body.summary.lessons[0]).toMatchObject({ lessonId: 'phithuyen', open: 1 });
  });

  it('chưa có file thì trả số 0', async () => {
    const admin = await ctx.token(ADMIN);
    const res = await ctx.as(admin).get('/api/lms/trial-stats?days=7').expect(200);
    expect(res.body.summary).toMatchObject({ range: '7', sessions: 0, lessons: [] });
  });
});
