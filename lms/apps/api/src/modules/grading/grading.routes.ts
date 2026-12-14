import { Router } from 'express';
import { z } from 'zod';
import { commentSchema, commentTemplateSchema, gradeSchema, releaseSchema, revisionSchema } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import { parseBody } from '../../middleware/validate';
import { currentUser, isStaff, requireAuth } from '../../middleware/session';
import { forbidden } from '../../lib/errors';
import { addComment, createTemplate, deleteComment, deleteTemplate, listTargetSubmissions, listTemplates, mySubmission, releaseGrades, requestRevision, saveGrade, studentSubmissionForStaff } from './grading.service';

const id = z.object({ id: z.string().uuid('Mã không hợp lệ.') });
const pair = z.object({ id: z.string().uuid('Mã không hợp lệ.'), studentId: z.string().uuid('Mã không hợp lệ.') });

export function gradingRouter(db: Db): Router {
  const r = Router();
  r.use(requireAuth());

  r.get('/targets/:id/my-submission', async (req, res) => res.json(await mySubmission(db, currentUser(req), parseBody(id, req.params).id)));
  r.get('/targets/:id/submissions', async (req, res) => res.json(await listTargetSubmissions(db, currentUser(req), parseBody(id, req.params).id)));
  r.get('/targets/:id/students/:studentId', async (req, res) => {
    const p = parseBody(pair, req.params);
    res.json(await studentSubmissionForStaff(db, currentUser(req), p.id, p.studentId));
  });
  r.put('/targets/:id/students/:studentId/grade', async (req, res) => {
    const p = parseBody(pair, req.params);
    res.json(await saveGrade(db, currentUser(req), p.id, p.studentId, parseBody(gradeSchema, req.body), req.ip));
  });
  r.post('/targets/:id/students/:studentId/revision', async (req, res) => {
    const p = parseBody(pair, req.params);
    await requestRevision(db, currentUser(req), p.id, p.studentId, parseBody(revisionSchema, req.body));
    res.status(204).end();
  });
  r.post('/targets/:id/release', async (req, res) => {
    res.json(await releaseGrades(db, currentUser(req), parseBody(id, req.params).id, parseBody(releaseSchema, req.body ?? {}).studentIds));
  });
  r.post('/submissions/:id/comments', async (req, res) => {
    res.status(201).json(await addComment(db, currentUser(req), parseBody(id, req.params).id, parseBody(commentSchema, req.body)));
  });
  r.delete('/comments/:id', async (req, res) => {
    await deleteComment(db, currentUser(req), parseBody(id, req.params).id);
    res.status(204).end();
  });

  const staffOnly = Router();
  staffOnly.use((req, _res, next) => (isStaff(currentUser(req)) ? next() : next(forbidden())));
  staffOnly.get('/', async (req, res) => res.json({ items: await listTemplates(db, currentUser(req).id) }));
  staffOnly.post('/', async (req, res) => res.status(201).json(await createTemplate(db, currentUser(req).id, parseBody(commentTemplateSchema, req.body))));
  staffOnly.delete('/:id', async (req, res) => {
    await deleteTemplate(db, currentUser(req).id, parseBody(id, req.params).id);
    res.status(204).end();
  });
  r.use('/comment-templates', staffOnly);
  return r;
}
