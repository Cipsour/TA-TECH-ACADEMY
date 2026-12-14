import { Router } from 'express';
import type { Db } from '../../lib/prisma';
import { currentUser, requireAuth } from '../../middleware/session';
import { dashboardData } from '../assignments/assignments.service';
import { listClasses } from '../classes/classes.service';

/** Dashboard HS-01: "hôm nay em cần làm gì?". Bài sắp đến hạn/vừa chấm bổ sung ở S2–S3. */
export function meRouter(db: Db): Router {
  const r = Router();
  r.use(requireAuth());

  r.get('/dashboard', async (req, res) => {
    const user = currentUser(req);
    const [classes, unreadNotifications, extra] = await Promise.all([
      listClasses(db, user),
      db.notification.count({ where: { userId: user.id, readAt: null } }),
      dashboardData(db, user)
    ]);
    res.json({ classes, ...extra, unreadNotifications });
  });

  return r;
}
