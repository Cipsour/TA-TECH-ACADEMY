import crypto from 'crypto';
import path from 'path';
import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { LEARNING_MODE, OFFERINGS, getOffering, intakeStatus, todayVN } from '../src/data/offerings';
import {
  HOLD_STATES, holdSchema, openingLabel, openingSchema, seatsForNewcomers, seatsFree, seatsTaken, setOpenings, toPublic,
  type Hold, type HoldFields, type HoldState, type Opening, type OpeningFields, type PublicOpening,
} from '../src/lib/openings';
import { patchOf } from '../src/lib/zodPatch';
import { createLead } from './db';
import { HttpError, isRealDate, parse, wrap } from './lms/http';
import { createQueue, readRecords, writeRecords } from './lms/jsonFile';
import { notifyLead } from './lms/notify';

/** Một số điện thoại giữ tối đa bấy nhiêu chỗ trong một lớp (gia đình có nhiều con). */
const MAX_PER_PHONE = 3;
const ACTIVE: readonly HoldState[] = ['HELD', 'WAIT', 'ENROLLED'];
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;
const now = () => new Date().toISOString();

/** Lần chạy đầu tiên (chưa có file): lấy các đợt sắp tới đang ghi trong src/data/offerings.ts. */
const seed = (): Opening[] =>
  OFFERINGS.flatMap((o) =>
    o.intakes.filter((i) => intakeStatus(i) === 'upcoming').map((i) => ({
      id: i.id, courseId: o.courseId, label: i.label, startDate: i.startDate, endDate: i.endDate, schedule: i.schedule,
      note: i.note ?? '', capacity: LEARNING_MODE.maxClassSize, open: true, createdAt: now(), holds: [],
    })));

const isListed = (o: Opening) => o.open && o.startDate > todayVN();

function assertFields(f: OpeningFields): void {
  if (!isRealDate(f.startDate)) throw new HttpError(400, 'Ngày khai giảng không có thật.');
  if (f.endDate && !isRealDate(f.endDate)) throw new HttpError(400, 'Ngày kết thúc không có thật.');
  if (f.endDate && f.endDate < f.startDate) throw new HttpError(400, 'Ngày kết thúc phải sau ngày khai giảng.');
}

export function createOpeningStore(dataDir: string) {
  const file = path.join(path.resolve(dataDir), 'lms', 'openings.json');
  const enqueue = createQueue();
  const read = async (): Promise<Opening[]> => (await readRecords<Opening>(file)) ?? seed();
  /** Cập nhật lịch cho phần dựng HTML gửi Google. */
  const publish = (all: Opening[]): PublicOpening[] => {
    const list = all.filter(isListed).sort((a, b) => a.startDate.localeCompare(b.startDate)).map(toPublic);
    setOpenings(list);
    return list;
  };
  /** Đọc-sửa-ghi trong hàng đợi, nên hai người giành chỗ cuối không thể cùng được. Ném lỗi thì không ghi. */
  const mutate = <T>(fn: (all: Opening[]) => T): Promise<T> =>
    enqueue(async () => {
      const all = await read();
      const result = fn(all);
      await writeRecords(file, all);
      publish(all);
      return result;
    });
  const find = (all: Opening[], id: string): Opening => {
    const found = all.find((o) => o.id === id);
    if (!found) throw new HttpError(404, 'Không tìm thấy lớp này.');
    return found;
  };

  const addHold = (o: Opening, { name, phone, grade, requestKey }: HoldFields, state: HoldState): Hold => {
    const hold: Hold = { id: newId('hold'), name, phone, grade, state, requestKey, createdAt: now() };
    o.holds.push(hold);
    return hold;
  };

  return {
    list: async () => (await read()).sort((a, b) => b.startDate.localeCompare(a.startDate)),
    publicList: async () => publish(await read()),

    create: (fields: OpeningFields) => {
      assertFields(fields);
      return mutate((all) => {
        const opening: Opening = { ...fields, id: newId('opening'), createdAt: now(), holds: [] };
        all.push(opening);
        return opening;
      });
    },
    update: (id: string, patch: Partial<OpeningFields>) =>
      mutate((all) => {
        const o = find(all, id);
        assertFields({ ...o, ...patch });
        if (patch.capacity !== undefined && patch.capacity < seatsTaken(o)) {
          throw new HttpError(409, `Lớp đã có ${seatsTaken(o)} chỗ được giữ, không giảm xuống ${patch.capacity} được.`);
        }
        return Object.assign(o, patch);
      }),
    remove: (id: string) =>
      mutate((all) => {
        const o = find(all, id);
        if (o.holds.length > 0) throw new HttpError(409, 'Lớp đã có người đăng ký nên không xóa được. Hãy đóng đăng ký.');
        all.splice(all.indexOf(o), 1);
      }),

    /** Khách giữ chỗ trên web. Gửi lại (cùng khóa, hoặc cùng tên và SĐT) thì trả kết quả cũ. */
    hold: (id: string, input: HoldFields): Promise<{ opening: Opening; hold: Hold; created: boolean }> =>
      mutate((all) => {
        const opening = find(all, id);
        const active = opening.holds.filter((h) => ACTIVE.includes(h.state));
        const sameName = (h: Hold) => h.phone === input.phone && h.name.toLocaleLowerCase('vi') === input.name.toLocaleLowerCase('vi');
        const existing = active.find((h) => (h.requestKey === input.requestKey && h.phone === input.phone) || sameName(h));
        if (existing) return { opening, hold: existing, created: false };

        if (!isListed(opening)) throw new HttpError(409, 'Lớp này đã đóng đăng ký. Anh/chị chọn lớp khác hoặc nhắn Zalo cho thầy.');
        if (active.filter((h) => h.phone === input.phone).length >= MAX_PER_PHONE) {
          throw new HttpError(409, `Mỗi số điện thoại giữ tối đa ${MAX_PER_PHONE} chỗ. Cần thêm, anh/chị nhắn Zalo cho thầy.`);
        }
        const free = seatsForNewcomers(opening) > 0;
        if (!free && !input.wait) throw new HttpError(409, 'Lớp vừa hết chỗ. Anh/chị có thể vào danh sách chờ.');
        return { opening, hold: addHold(opening, input, free ? 'HELD' : 'WAIT'), created: true };
      }),

    /** Thầy ghi hộ người đăng ký qua Zalo hoặc điện thoại. */
    addByStaff: (id: string, input: HoldFields) =>
      mutate((all) => {
        const o = find(all, id);
        addHold(o, input, seatsForNewcomers(o) > 0 ? 'HELD' : 'WAIT');
        return o;
      }),
    setHoldState: (id: string, holdId: string, state: HoldState) =>
      mutate((all) => {
        const o = find(all, id);
        const hold = o.holds.find((h) => h.id === holdId);
        if (!hold) throw new HttpError(404, 'Không tìm thấy người đăng ký này.');
        const seated = (s: HoldState) => s === 'HELD' || s === 'ENROLLED';
        if (seated(state) && !seated(hold.state) && seatsFree(o) === 0) {
          throw new HttpError(409, 'Lớp đã hết chỗ. Nhả một chỗ hoặc tăng số chỗ trước.');
        }
        hold.state = state;
        return o;
      }),
  };
}

export function createOpeningsRouters(deps: { dataDir: string; admin: RequestHandler; formLimiter: RequestHandler }) {
  const store = createOpeningStore(deps.dataDir);

  const site = Router();
  site.get('/', wrap(async (_req, res) => {
    res.json({ openings: await store.publicList() });
  }));
  site.post('/:id/hold', deps.formLimiter, wrap(async (req, res) => {
    const { opening, hold, created } = await store.hold(req.params.id, parse(holdSchema, req.body));
    const reply = { success: true, state: hold.state };
    if (!created) return res.json(reply);
    // Chỗ đã lưu xong: ghi thêm vào CRM và báo thầy, lỗi ở đây không làm mất chỗ của khách
    try {
      const course = getOffering(opening.courseId)?.shortName ?? opening.courseId;
      notifyLead(await createLead({
        name: hold.name, phone: hold.phone, grade: hold.grade, desiredCourse: course, source: 'FORM',
        notes: `${hold.state === 'WAIT' ? 'Danh sách chờ' : 'Giữ chỗ'}: ${openingLabel(opening)} · ${opening.schedule}`,
      }));
    } catch (err) {
      console.error('[GIỮ CHỖ] Đã giữ chỗ nhưng chưa ghi được vào danh sách đăng ký:', err);
    }
    res.status(201).json(reply);
  }));

  const staff = Router();
  staff.use(deps.admin);
  staff.get('/', wrap(async (_req, res) => {
    res.json({ openings: await store.list() });
  }));
  staff.post('/', wrap(async (req, res) => {
    res.status(201).json({ opening: await store.create(parse(openingSchema, req.body)) });
  }));
  staff.patch('/:id', wrap(async (req, res) => {
    res.json({ opening: await store.update(req.params.id, parse(patchOf(openingSchema), req.body)) });
  }));
  staff.delete('/:id', wrap(async (req, res) => {
    await store.remove(req.params.id);
    res.json({ success: true });
  }));
  staff.post('/:id/holds', wrap(async (req, res) => {
    res.status(201).json({ opening: await store.addByStaff(req.params.id, parse(holdSchema, req.body)) });
  }));
  staff.patch('/:id/holds/:holdId', wrap(async (req, res) => {
    const { state } = parse(z.object({ state: z.enum(HOLD_STATES, { error: 'Trạng thái chưa hợp lệ.' }) }), req.body);
    res.json({ opening: await store.setHoldState(req.params.id, req.params.holdId, state) });
  }));

  return { site, staff };
}
