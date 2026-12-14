import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { assignmentInputSchema, extensionSchema, openCodeSchema, rubricSchema, targetInputSchema, targetPatchSchema } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import type { Env } from '../../config/env';
import { parseBody } from '../../middleware/validate';
import { currentUser, requireAuth, requireRole } from '../../middleware/session';
import { addExtension, addTarget, classTargets, createAssignment, createRubric, deleteTarget, joinByCode, listRubrics, myAssignments, openSpace, targetDetail, updateTarget } from './assignments.service';

const id = z.object({ id: z.string().uuid('Mã không hợp lệ.') });
const filterQuery = z.object({ status: z.enum(['all', 'todo', 'submitted', 'graded', 'overdue']).default('all') });

export function assignmentsRouter(db: Db, env: Env): Router {
  const r = Router();
  r.use(requireAuth());
  const admin = requireRole('ADMIN');
  const codeLimiter = rateLimit({
    windowMs: 60_000, limit: env.NODE_ENV === 'test' ? 1000 : 20, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { code: 'RATE_LIMITED', message: 'Em nhập mã quá nhiều lần. Đợi 1 phút rồi thử lại nhé.' }
  });

  r.get('/rubrics', admin, async (_req, res) => res.json({ items: await listRubrics(db) }));
  r.post('/rubrics', admin, async (req, res) => {
    const rubric = await createRubric(db, currentUser(req).id, parseBody(rubricSchema, req.body));
    res.status(201).json({ id: rubric.id });
  });

  r.post('/assignments', admin, async (req, res) => {
    const a = await createAssignment(db, currentUser(req).id, parseBody(assignmentInputSchema, req.body));
    res.status(201).json({ id: a.id });
  });
  r.post('/assignments/:id/targets', admin, async (req, res) => {
    const t = await addTarget(db, currentUser(req).id, parseBody(id, req.params).id, parseBody(targetInputSchema, req.body));
    res.status(201).json({ id: t.id, accessCode: t.accessCode });
  });

  r.get('/targets/:id', async (req, res) => res.json(await targetDetail(db, currentUser(req), parseBody(id, req.params).id)));
  r.patch('/targets/:id', admin, async (req, res) => {
    await updateTarget(db, currentUser(req).id, parseBody(id, req.params).id, parseBody(targetPatchSchema, req.body));
    res.status(204).end();
  });
  r.delete('/targets/:id', admin, async (req, res) => {
    await deleteTarget(db, currentUser(req).id, parseBody(id, req.params).id);
    res.status(204).end();
  });
  r.post('/targets/:id/extensions', async (req, res) => {
    await addExtension(db, currentUser(req), parseBody(id, req.params).id, parseBody(extensionSchema, req.body));
    res.status(204).end();
  });

  r.get('/classes/:id/targets', async (req, res) => res.json({ items: await classTargets(db, currentUser(req), parseBody(id, req.params).id) }));
  r.get('/me/assignments', async (req, res) => res.json({ items: await myAssignments(db, currentUser(req), parseBody(filterQuery, req.query).status) }));
  r.get('/open-space', async (req, res) => res.json({ items: await openSpace(db, currentUser(req)) }));
  r.post('/open-space/join', codeLimiter, async (req, res) => res.json(await joinByCode(db, currentUser(req), parseBody(openCodeSchema, req.body).code)));
  return r;
}
