import { Router } from 'express';
import { z } from 'zod';
import { createClassSchema, enrollmentDecisionSchema, joinClassSchema } from '@ta-lms/shared';
import { rateLimit } from 'express-rate-limit';
import type { Db } from '../../lib/prisma';
import type { Env } from '../../config/env';
import { parseBody } from '../../middleware/validate';
import { currentUser, requireAuth, requireRole } from '../../middleware/session';
import { resetPasswords } from '../users/users.service';
import { addMembers, archiveClass, createClass, decideEnrollments, getClass, joinClass, listClasses, studentIdsOfClass } from './classes.service';

const idParam = z.object({ id: z.string().uuid('Mã lớp không hợp lệ.') });
const addMembersSchema = z.object({ userIds: z.array(z.string().uuid()).min(1).max(500), role: z.enum(['STUDENT', 'TA']).default('STUDENT') });

export function classesRouter(db: Db, env: Env): Router {
  const r = Router();
  r.use(requireAuth());

  // Chống dò mã lớp: 20 lần/phút/IP.
  const joinLimiter = rateLimit({
    windowMs: 60_000,
    limit: env.NODE_ENV === 'test' ? 1000 : 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { code: 'RATE_LIMITED', message: 'Em nhập mã quá nhiều lần. Đợi 1 phút rồi thử lại nhé.' }
  });

  r.get('/', async (req, res) => {
    res.json({ items: await listClasses(db, currentUser(req)) });
  });

  r.post('/', requireRole('ADMIN'), async (req, res) => {
    const cls = await createClass(db, currentUser(req).id, parseBody(createClassSchema, req.body));
    res.status(201).json({ id: cls.id, joinCode: cls.joinCode });
  });

  r.post('/join', joinLimiter, async (req, res) => {
    const { code } = parseBody(joinClassSchema, req.body);
    res.json(await joinClass(db, currentUser(req), code));
  });

  r.get('/:id', async (req, res) => {
    const { id } = parseBody(idParam, req.params);
    res.json(await getClass(db, currentUser(req), id));
  });

  r.post('/:id/enrollments/decision', requireRole('ADMIN'), async (req, res) => {
    const { id } = parseBody(idParam, req.params);
    const { userIds, decision } = parseBody(enrollmentDecisionSchema, req.body);
    res.json({ updated: await decideEnrollments(db, currentUser(req).id, id, userIds, decision) });
  });

  r.post('/:id/members', requireRole('ADMIN'), async (req, res) => {
    const { id } = parseBody(idParam, req.params);
    const { userIds, role } = parseBody(addMembersSchema, req.body);
    res.json({ added: await addMembers(db, currentUser(req).id, id, userIds, role) });
  });

  /** In lại phiếu đăng nhập cả lớp: đặt lại mật khẩu tạm cho mọi HS đang học. */
  r.post('/:id/reset-passwords', requireRole('ADMIN'), async (req, res) => {
    const { id } = parseBody(idParam, req.params);
    const ids = await studentIdsOfClass(db, id);
    res.json({ slips: ids.length ? await resetPasswords(db, currentUser(req).id, ids) : [] });
  });

  r.post('/:id/archive', requireRole('ADMIN'), async (req, res) => {
    const { id } = parseBody(idParam, req.params);
    await archiveClass(db, currentUser(req).id, id);
    res.status(204).end();
  });

  return r;
}
