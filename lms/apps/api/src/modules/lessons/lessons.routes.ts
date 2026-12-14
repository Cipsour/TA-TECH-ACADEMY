import { Router } from 'express';
import { z } from 'zod';
import { duplicateCourseSchema, lessonInputSchema, moduleInputSchema, reorderSchema } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import { parseBody } from '../../middleware/validate';
import { currentUser, requireAuth, requireRole } from '../../middleware/session';
import { createLesson, createModule, deleteLesson, deleteModule, duplicateCourse, getLesson, outline, reorderLessons, reorderModules, setCompleted, updateLesson, updateModule } from './lessons.service';

const id = z.object({ id: z.string().uuid('Mã không hợp lệ.') });

/** Chương/bài học (GV-02, HS-03). Sửa chỉ admin; xem theo quyền khóa học. */
export function lessonsRouter(db: Db): Router {
  const r = Router();
  r.use(requireAuth());
  const admin = requireRole('ADMIN');

  r.get('/courses/:id/outline', async (req, res) => res.json(await outline(db, currentUser(req), parseBody(id, req.params).id)));
  r.post('/courses/:id/modules', admin, async (req, res) => {
    const m = await createModule(db, currentUser(req).id, parseBody(id, req.params).id, parseBody(moduleInputSchema, req.body));
    res.status(201).json({ id: m.id });
  });
  r.post('/courses/:id/modules/reorder', admin, async (req, res) => {
    await reorderModules(db, parseBody(id, req.params).id, parseBody(reorderSchema, req.body).ids);
    res.status(204).end();
  });
  r.post('/courses/:id/duplicate', admin, async (req, res) => {
    const c = await duplicateCourse(db, currentUser(req).id, parseBody(id, req.params).id, parseBody(duplicateCourseSchema, req.body));
    res.status(201).json({ id: c.id, slug: c.slug });
  });

  r.patch('/modules/:id', admin, async (req, res) => {
    await updateModule(db, currentUser(req).id, parseBody(id, req.params).id, parseBody(moduleInputSchema, req.body));
    res.status(204).end();
  });
  r.delete('/modules/:id', admin, async (req, res) => {
    await deleteModule(db, currentUser(req).id, parseBody(id, req.params).id);
    res.status(204).end();
  });
  r.post('/modules/:id/lessons', admin, async (req, res) => {
    const l = await createLesson(db, currentUser(req).id, parseBody(id, req.params).id, parseBody(lessonInputSchema, req.body) as Parameters<typeof createLesson>[3]);
    res.status(201).json({ id: l.id });
  });
  r.post('/modules/:id/lessons/reorder', admin, async (req, res) => {
    await reorderLessons(db, parseBody(id, req.params).id, parseBody(reorderSchema, req.body).ids);
    res.status(204).end();
  });

  r.get('/lessons/:id', async (req, res) => res.json(await getLesson(db, currentUser(req), parseBody(id, req.params).id)));
  r.patch('/lessons/:id', admin, async (req, res) => {
    await updateLesson(db, currentUser(req).id, parseBody(id, req.params).id, parseBody(lessonInputSchema, req.body) as Parameters<typeof updateLesson>[3]);
    res.status(204).end();
  });
  r.delete('/lessons/:id', admin, async (req, res) => {
    await deleteLesson(db, currentUser(req).id, parseBody(id, req.params).id);
    res.status(204).end();
  });
  r.post('/lessons/:id/complete', async (req, res) => {
    await setCompleted(db, currentUser(req), parseBody(id, req.params).id, true);
    res.status(204).end();
  });
  r.delete('/lessons/:id/complete', async (req, res) => {
    await setCompleted(db, currentUser(req), parseBody(id, req.params).id, false);
    res.status(204).end();
  });
  return r;
}
