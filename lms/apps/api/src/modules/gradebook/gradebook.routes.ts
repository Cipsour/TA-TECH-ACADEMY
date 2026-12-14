import { Router } from 'express';
import { z } from 'zod';
import { duplicateClassSchema, lockGradesSchema } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import type { Storage } from '../../lib/storage';
import { parseBody } from '../../middleware/validate';
import { currentUser, requireAuth } from '../../middleware/session';
import { assertStaffOfTarget, duplicateClass, gradebook, gradebookXlsx, myGradebook, setGradesLock, submissionsZip } from './gradebook.service';

const id = z.object({ id: z.string().uuid('Mã không hợp lệ.') });

export function gradebookRouter(db: Db, storage: Storage): Router {
  const r = Router();
  r.use(requireAuth());
  r.get('/me/gradebook', async (req, res) => res.json({ classes: await myGradebook(db, currentUser(req)) }));
  r.get('/classes/:id/gradebook', async (req, res) => res.json(await gradebook(db, currentUser(req), parseBody(id, req.params).id)));
  r.get('/classes/:id/gradebook.xlsx', async (req, res) => {
    const buf = await gradebookXlsx(db, currentUser(req), parseBody(id, req.params).id);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="bang-diem.xlsx"');
    res.setHeader('Cache-Control', 'no-store');
    res.send(buf);
  });
  r.put('/classes/:id/lock', async (req, res) => {
    await setGradesLock(db, currentUser(req), parseBody(id, req.params).id, parseBody(lockGradesSchema, req.body).locked);
    res.status(204).end();
  });
  r.post('/classes/:id/duplicate', async (req, res) => {
    res.status(201).json(await duplicateClass(db, currentUser(req), parseBody(id, req.params).id, parseBody(duplicateClassSchema, req.body)));
  });
  r.get('/targets/:id/submissions.zip', async (req, res) => {
    await assertStaffOfTarget(db, currentUser(req), parseBody(id, req.params).id);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Disposition', 'attachment; filename="bai-nop.zip"');
    await submissionsZip(db, storage, currentUser(req), parseBody(id, req.params).id, res);
  });
  return r;
}
