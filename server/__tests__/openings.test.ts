// @vitest-environment node
import fs from 'fs/promises';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Opening } from '../../src/lib/openings';
import { createUser } from '../db';
import { ADMIN, setupApp } from '../lms/__tests__/helpers';

const ctx = setupApp();
const FUTURE = '2099-01-04';
const CLASS = { courseId: 'course-ic3-spark', startDate: FUTURE, schedule: 'T7 & CN · 08:00–09:30', capacity: 2 };
let n = 0;
const person = (over: object = {}) => ({ name: `Bé số ${++n}`, phone: `09010000${10 + n}`, grade: 'Lớp 5', requestKey: `khoa-thu-${n}`, ...over });
const hold = (id: string, body: object) => request(ctx.app).post(`/api/openings/${id}/hold`).send(body);
const listed = async () => (await request(ctx.app).get('/api/openings')).body.openings as { id: string; seatsLeft: number }[];
const seats = async (id: string) => (await listed()).find((o) => o.id === id)?.seatsLeft;

describe('lớp mở và giữ chỗ', () => {
  let admin: ReturnType<typeof ctx.as>;
  const open = async (over: object = {}) => (await admin.post('/api/lms/openings', { ...CLASS, ...over })).body.opening as Opening;
  const load = async (id: string) => ((await admin.get('/api/lms/openings')).body.openings as Opening[]).find((o) => o.id === id)!;
  beforeEach(async () => {
    admin = ctx.as(await ctx.token(ADMIN));
  });

  it('chưa có file: lấy các đợt sắp tới trong mã; đóng một đợt thì không hiện lại', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-11T03:00:00Z') });
    ctx.restart();
    const boss = ctx.as(await ctx.token(ADMIN));
    expect((await listed()).map((o) => [o.id, o.seatsLeft])).toEqual([['hsg-1812', 5], ['ic3-2612', 5], ['thcs-hp1-0201', 5], ['mos-0401', 5], ['ai-0501', 5]]);
    await boss.patch('/api/lms/openings/hsg-1812', { open: false }).expect(200);
    ctx.restart();
    expect((await listed()).map((o) => o.id)).not.toContain('hsg-1812');
    vi.setSystemTime(new Date('2026-12-26T03:00:00Z')); // đúng ngày khai giảng IC3
    expect((await listed()).map((o) => o.id)).toEqual(['thcs-hp1-0201', 'mos-0401', 'ai-0501']);
  });

  it('giữ chỗ tới khi đầy, rồi phải đồng ý mới vào danh sách chờ; dữ liệu công khai không lộ khách', async () => {
    const { id } = await open();
    expect((await hold(id, person())).body.state).toBe('HELD');
    expect((await hold(id, person())).body.state).toBe('HELD');
    expect(await seats(id)).toBe(0);
    const late = person({ name: 'Bé Đến Sau' });
    const refused = await hold(id, late);
    expect([refused.status, refused.body.error]).toEqual([409, 'Lớp vừa hết chỗ. Anh/chị có thể vào danh sách chờ.']);
    expect((await hold(id, { ...late, wait: true })).body.state).toBe('WAIT');
    const res = await request(ctx.app).get('/api/openings');
    expect(res.text).not.toMatch(/Bé|0901|holds|capacity/);
  });

  it('nhiều người giành chỗ cuối cùng lúc: không vượt sĩ số', async () => {
    const { id } = await open({ capacity: 3 });
    const codes = (await Promise.all(Array.from({ length: 10 }, () => hold(id, person())))).map((r) => r.status);
    expect(codes.filter((c) => c === 201)).toHaveLength(3);
    expect(codes.filter((c) => c === 409)).toHaveLength(7);
    expect((await load(id)).holds).toHaveLength(3);
  });

  it('gửi lại không giữ thêm chỗ; anh em cùng SĐT vẫn đăng ký được, tối đa 3', async () => {
    const { id } = await open({ capacity: 9 });
    const p = person({ phone: '0901000001' });
    expect((await hold(id, p)).status).toBe(201);
    expect((await hold(id, p)).status).toBe(200);
    expect((await hold(id, { ...p, requestKey: 'mo-lai-form', name: p.name.toUpperCase() })).status).toBe(200);
    expect((await hold(id, person({ phone: '0901 000 001' }))).status).toBe(201);
    expect((await hold(id, person({ phone: '0901000001' }))).status).toBe(201);
    expect((await hold(id, person({ phone: '0901000001' }))).status).toBe(409);
    expect(await seats(id)).toBe(6);
  });

  it('có chỗ trống lại: dành cho người đang chờ, người mới xếp sau', async () => {
    const { id } = await open({ capacity: 1 });
    await hold(id, person());
    await hold(id, person({ wait: true }));
    const [first, second] = (await load(id)).holds;
    const move = (h: { id: string }, state: string) => admin.patch(`/api/lms/openings/${id}/holds/${h.id}`, { state });
    expect((await move(second, 'HELD')).status).toBe(409); // chưa có chỗ
    expect((await move(first, 'RELEASED')).status).toBe(200);
    expect(await seats(id)).toBe(0);
    expect((await hold(id, person({ wait: true }))).body.state).toBe('WAIT');
    expect((await move(second, 'HELD')).status).toBe(200);
    expect((await move(second, 'ENROLLED')).status).toBe(200);
    expect((await move(first, 'HELD')).status).toBe(409);
    expect((await move(first, 'LA')).status).toBe(400);
  });

  it('sửa, đóng, xóa lớp', async () => {
    const { id } = await open();
    await hold(id, person());
    await hold(id, person());
    expect((await admin.patch(`/api/lms/openings/${id}`, { capacity: 1 })).status).toBe(409);
    const edited = await admin.patch(`/api/lms/openings/${id}`, { capacity: 4 });
    expect(edited.body.opening).toMatchObject({ capacity: 4, schedule: CLASS.schedule, open: true });
    expect(edited.body.opening.holds).toHaveLength(2);
    expect((await admin.del(`/api/lms/openings/${id}`)).status).toBe(409);
    await admin.patch(`/api/lms/openings/${id}`, { open: false }).expect(200);
    expect(await seats(id)).toBeUndefined();
    expect((await hold(id, person({ wait: true }))).status).toBe(409);
    const empty = await open();
    await admin.del(`/api/lms/openings/${empty.id}`).expect(200);
    expect(await load(empty.id)).toBeUndefined();
    expect((await hold('khong-co', person())).status).toBe(404);
  });

  it.each([
    [{ startDate: '2099-02-31' }, 'không có thật'],
    [{ endDate: '2099-01-01' }, 'sau ngày khai giảng'],
    [{ capacity: 0 }, 'số chỗ'],
    [{ courseId: 'khoa-la' }, 'Chọn khóa học'],
    [{ schedule: '' }, 'Nhập lịch học'],
  ])('từ chối lớp sai: %o', async (over, message) => {
    const res = await admin.post('/api/lms/openings', { ...CLASS, ...over });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain(message);
  });

  it.each([[{ name: '' }, 'họ tên'], [{ phone: '123' }, 'SĐT'], [{ grade: 'Lớp 99' }, 'khối lớp']])('từ chối đăng ký sai: %o', async (over, message) => {
    const { id } = await open();
    const res = await hold(id, person(over));
    expect(res.status).toBe(400);
    expect(res.body.error).toContain(message);
  });

  it('chỉ quản trị xem và sửa được; giáo viên và khách bị chặn', async () => {
    const { id } = await open();
    await request(ctx.app).get('/api/lms/openings').expect(401);
    const { temporaryPassword } = await createUser({ name: 'Cô Lan', email: 'lan@gia.vn', role: 'TEACHER' });
    const teacher = ctx.as(await ctx.token({ email: 'lan@gia.vn', password: temporaryPassword }));
    await teacher.get('/api/lms/openings').expect(403);
    await teacher.patch(`/api/lms/openings/${id}`, { open: false }).expect(403);
  });

  it('giữ chỗ xong có thêm một đăng ký trong CRM; thầy ghi hộ thì tính vào số chỗ', async () => {
    const { id } = await open();
    const p = person();
    await hold(id, p);
    await vi.waitFor(async () => {
      const { leads } = (await admin.get('/api/leads')).body as { leads: { name: string; notes: string; desiredCourse: string }[] };
      expect(leads.find((l) => l.name === p.name)).toMatchObject({ desiredCourse: 'IC3 Spark', notes: `Giữ chỗ: Khai giảng 04/01 · ${CLASS.schedule}` });
    });
    await admin.post(`/api/lms/openings/${id}/holds`, person()).expect(201);
    expect(await seats(id)).toBe(0);
  });

  it('file lớp mở bị hỏng: báo lỗi, không ghi đè', async () => {
    const { id } = await open();
    await fs.writeFile(ctx.file('lms/openings.json'), '[{hỏng');
    expect((await hold(id, person())).status).toBe(500);
    expect(await fs.readFile(ctx.file('lms/openings.json'), 'utf-8')).toBe('[{hỏng');
  });
});
