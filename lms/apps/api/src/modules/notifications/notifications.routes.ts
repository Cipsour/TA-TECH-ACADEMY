import { Router } from 'express';
import { z } from 'zod';
import { notificationPrefsSchema } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import { parseBody } from '../../middleware/validate';
import { currentUser, requireAuth } from '../../middleware/session';
import { getPrefs, listNotifications, markAllRead, markRead, setPrefs } from './notifications.service';

export function notificationsRouter(db: Db): Router {
  const r = Router();
  r.use(requireAuth());
  r.get('/notifications', async (req, res) => res.json(await listNotifications(db, currentUser(req).id)));
  r.post('/notifications/read-all', async (req, res) => {
    await markAllRead(db, currentUser(req).id);
    res.status(204).end();
  });
  r.post('/notifications/:id/read', async (req, res) => {
    await markRead(db, currentUser(req).id, parseBody(z.object({ id: z.string().uuid() }), req.params).id);
    res.status(204).end();
  });
  r.get('/notification-prefs', async (req, res) => res.json({ types: await getPrefs(db, currentUser(req).id) }));
  r.put('/notification-prefs', async (req, res) => {
    await setPrefs(db, currentUser(req).id, parseBody(notificationPrefsSchema, req.body).types);
    res.json({ types: await getPrefs(db, currentUser(req).id) });
  });
  return r;
}
