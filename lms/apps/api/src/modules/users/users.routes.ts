import express, { Router } from 'express';
import { z } from 'zod';
import { createStudentSchema, importCommitSchema, ROLES } from '@ta-lms/shared';
import type { Db } from '../../lib/prisma';
import { parseBody } from '../../middleware/validate';
import { currentUser, requireAuth, requireRole } from '../../middleware/session';
import { MAX_IMPORT_BYTES, readTable } from '../../lib/spreadsheet';
import { commitImport, createStudent, listUsers, previewImport, resetPasswords, setUserStatus, unlockUser } from './users.service';

const listQuery = z.object({
  search: z.string().trim().max(100).optional(),
  role: z.enum(ROLES).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1)
});
const idParam = z.object({ id: z.string().uuid('Mã tài khoản không hợp lệ.') });
const resetSchema = z.object({ userIds: z.array(z.string().uuid()).min(1).max(500) });
const statusSchema = z.object({ status: z.enum(['ACTIVE', 'DISABLED']), reason: z.string().trim().min(3, 'Vui lòng ghi lý do.').max(300) });

/** Quản lý tài khoản (GV-01) – chỉ admin. */
export function usersRouter(db: Db): Router {
  const r = Router();
  r.use(requireAuth(), requireRole('ADMIN'));

  r.get('/', async (req, res) => {
    res.json(await listUsers(db, parseBody(listQuery, req.query)));
  });

  r.post('/students', async (req, res) => {
    const slips = await createStudent(db, currentUser(req).id, parseBody(createStudentSchema, req.body));
    res.status(201).json({ slips });
  });

  /** Gửi nguyên file (CSV/XLSX) trong body; trả danh sách hợp lệ + lỗi + username dự kiến. */
  r.post('/import/preview', express.raw({ type: () => true, limit: MAX_IMPORT_BYTES }), async (req, res) => {
    const body: unknown = req.body;
    const table = await readTable(Buffer.isBuffer(body) ? body : Buffer.alloc(0), req.headers['content-type']);
    res.json(await previewImport(db, table));
  });

  r.post('/import/commit', async (req, res) => {
    const slips = await commitImport(db, currentUser(req).id, parseBody(importCommitSchema, req.body));
    res.status(201).json({ slips });
  });

  r.post('/reset-passwords', async (req, res) => {
    const { userIds } = parseBody(resetSchema, req.body);
    res.json({ slips: await resetPasswords(db, currentUser(req).id, userIds) });
  });

  r.patch('/:id/status', async (req, res) => {
    const { id } = parseBody(idParam, req.params);
    const { status, reason } = parseBody(statusSchema, req.body);
    await setUserStatus(db, currentUser(req).id, id, status, reason);
    res.status(204).end();
  });

  r.post('/:id/unlock', async (req, res) => {
    const { id } = parseBody(idParam, req.params);
    await unlockUser(db, currentUser(req).id, id);
    res.status(204).end();
  });

  return r;
}
