import { Router } from 'express';
import { z } from 'zod';
import { submissionCreateSchema, uploadInitSchema } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import type { Storage } from '../../lib/storage';
import { parseBody } from '../../middleware/validate';
import { currentUser, requireAuth } from '../../middleware/session';
import { createSubmission, fileText, fileUrl, initUpload, withdrawSubmission } from './submissions.service';

const id = z.object({ id: z.string().uuid('Mã không hợp lệ.') });

export function submissionsRouter(db: Db, storage: Storage): Router {
  const r = Router();
  r.use(requireAuth());
  r.post('/targets/:id/uploads', async (req, res) => {
    res.status(201).json(await initUpload(db, storage, currentUser(req), parseBody(id, req.params).id, parseBody(uploadInitSchema, req.body)));
  });
  r.post('/targets/:id/submissions', async (req, res) => {
    const out = await createSubmission(db, storage, currentUser(req), parseBody(id, req.params).id, parseBody(submissionCreateSchema, req.body));
    res.status(out.duplicate ? 200 : 201).json(out);
  });
  r.post('/submissions/:id/withdraw', async (req, res) => {
    await withdrawSubmission(db, currentUser(req), parseBody(id, req.params).id);
    res.status(204).end();
  });
  r.get('/files/:id/url', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(await fileUrl(db, storage, currentUser(req), parseBody(id, req.params).id, req.query.inline === '1'));
  });
  r.get('/files/:id/text', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(await fileText(db, storage, currentUser(req), parseBody(id, req.params).id));
  });
  return r;
}
