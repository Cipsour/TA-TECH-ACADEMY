import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { createCourseSchema } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import { parseBody } from '../../middleware/validate';
import { currentUser, isAdmin, requireAuth, requireRole } from '../../middleware/session';
import { conflict } from '../../lib/errors';
import { writeAudit } from '../../lib/audit';

/** Khóa học (GV-02) – S1 chỉ có tạo + danh sách; chương/bài học ở S2. */
export function coursesRouter(db: Db): Router {
  const r = Router();
  r.use(requireAuth());

  r.get('/', async (req, res) => {
    const user = currentUser(req);
    const where: Prisma.CourseWhereInput = isAdmin(user)
      ? { archivedAt: null }
      : { archivedAt: null, classes: { some: { enrollments: { some: { userId: user.id, status: 'ACTIVE' } } } } };
    const items = await db.course.findMany({ where, orderBy: { title: 'asc' }, select: { id: true, slug: true, title: true, isPaid: true } });
    res.json({ items });
  });

  r.post('/', requireRole('ADMIN'), async (req, res) => {
    const input = parseBody(createCourseSchema, req.body);
    try {
      const course = await db.course.create({ data: input });
      await writeAudit(db, { actorId: currentUser(req).id, action: 'course.create', entity: 'Course', entityId: course.id });
      res.status(201).json({ id: course.id, slug: course.slug });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw conflict('Đường dẫn khóa học đã được dùng.');
      }
      throw err;
    }
  });

  return r;
}
