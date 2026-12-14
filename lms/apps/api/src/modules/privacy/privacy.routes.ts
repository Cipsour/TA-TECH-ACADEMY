import { Router } from 'express';
import { z } from 'zod';
import type { Db } from '../../lib/prisma';
import type { Storage } from '../../lib/storage';
import { parseBody } from '../../middleware/validate';
import { currentUser, requireAuth, requireRole } from '../../middleware/session';
import { anonymizeUser, exportUserData } from './privacy.service';

const id = z.object({ id: z.string().uuid('Mã không hợp lệ.') });

export function privacyRouter(db: Db, storage: Storage): Router {
  const r = Router();
  r.use(requireAuth(), requireRole('ADMIN'));
  r.get('/users/:id/export', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(await exportUserData(db, currentUser(req), parseBody(id, req.params).id));
  });
  r.post('/users/:id/anonymize', async (req, res) => {
    res.json(await anonymizeUser(db, storage, currentUser(req), parseBody(id, req.params).id));
  });
  return r;
}
