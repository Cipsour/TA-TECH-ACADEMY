import { embedUrlFor, isPublished, dayOffset, shiftByDays, type Attachment } from '@ta-lms/shared';
import type { Prisma } from '@prisma/client';
import type { Db } from '../../lib/prisma';
import { badRequest, conflict, notFound } from '../../lib/errors';
import { writeAudit } from '../../lib/audit';
import { courseRole } from '../../lib/access';
import type { AuthUser } from '../../types/express';

type PublishInput = { status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED'; publishAt?: Date | null };
const pubData = (i: PublishInput) => ({ status: i.status, publishAt: i.status === 'SCHEDULED' ? (i.publishAt ?? null) : null });

export async function outline(db: Db, user: AuthUser, courseId: string, now = new Date()) {
  const role = await courseRole(db, user, courseId);
  const course = await db.course.findUniqueOrThrow({ where: { id: courseId } });
  const modules = await db.module.findMany({
    where: { courseId },
    orderBy: { order: 'asc' },
    include: { lessons: { orderBy: { order: 'asc' }, select: { id: true, title: true, order: true, status: true, publishAt: true } } }
  });
  const done = new Set(
    (await db.lessonProgress.findMany({ where: { userId: user.id, lesson: { module: { courseId } } }, select: { lessonId: true } })).map((p) => p.lessonId)
  );
  const staff = role === 'STAFF';
  const shaped = modules
    .filter((m) => staff || isPublished(m.status, m.publishAt, now))
    .map((m) => ({
      id: m.id,
      title: m.title,
      order: m.order,
      status: m.status,
      publishAt: m.publishAt,
      lessons: m.lessons
        .filter((l) => staff || isPublished(l.status, l.publishAt, now))
        .map((l) => ({ id: l.id, title: l.title, order: l.order, status: l.status, publishAt: l.publishAt, completed: done.has(l.id) }))
    }));
  const all = shaped.flatMap((m) => m.lessons);
  return {
    course: { id: course.id, slug: course.slug, title: course.title, description: course.description },
    canEdit: staff && role === 'STAFF' && user.roles.includes('ADMIN'),
    modules: shaped,
    progress: { done: all.filter((l) => l.completed).length, total: all.length }
  };
}

async function nextOrder(db: Db | Prisma.TransactionClient, where: { courseId: string } | { moduleId: string }): Promise<number> {
  if ('courseId' in where) return ((await db.module.aggregate({ where, _max: { order: true } }))._max.order ?? -1) + 1;
  return ((await db.lesson.aggregate({ where, _max: { order: true } }))._max.order ?? -1) + 1;
}

export async function createModule(db: Db, actorId: string, courseId: string, input: PublishInput & { title: string }) {
  if (!(await db.course.count({ where: { id: courseId } }))) throw notFound('Khóa học');
  const m = await db.module.create({ data: { courseId, title: input.title, order: await nextOrder(db, { courseId }), ...pubData(input) } });
  await writeAudit(db, { actorId, action: 'module.create', entity: 'Module', entityId: m.id });
  return m;
}

export async function updateModule(db: Db, actorId: string, id: string, input: PublishInput & { title: string }) {
  const { count } = await db.module.updateMany({ where: { id }, data: { title: input.title, ...pubData(input) } });
  if (!count) throw notFound('Chương');
  await writeAudit(db, { actorId, action: 'module.update', entity: 'Module', entityId: id });
}

export async function deleteModule(db: Db, actorId: string, id: string) {
  const { count } = await db.module.deleteMany({ where: { id } });
  if (!count) throw notFound('Chương');
  await writeAudit(db, { actorId, action: 'module.delete', entity: 'Module', entityId: id });
}

export async function reorderModules(db: Db, courseId: string, ids: string[]) {
  const current = await db.module.findMany({ where: { courseId }, select: { id: true } });
  assertSameSet(current.map((c) => c.id), ids);
  await db.$transaction(ids.map((id, order) => db.module.update({ where: { id }, data: { order } })));
}

export async function createLesson(db: Db, actorId: string, moduleId: string, input: PublishInput & { title: string; content: string; attachments: Attachment[] }) {
  if (!(await db.module.count({ where: { id: moduleId } }))) throw notFound('Chương');
  const l = await db.lesson.create({
    data: { moduleId, title: input.title, content: input.content, attachments: input.attachments as unknown as Prisma.InputJsonValue, order: await nextOrder(db, { moduleId }), ...pubData(input) }
  });
  await writeAudit(db, { actorId, action: 'lesson.create', entity: 'Lesson', entityId: l.id });
  return l;
}

export async function updateLesson(db: Db, actorId: string, id: string, input: PublishInput & { title: string; content: string; attachments: Attachment[] }) {
  const { count } = await db.lesson.updateMany({
    where: { id },
    data: { title: input.title, content: input.content, attachments: input.attachments as unknown as Prisma.InputJsonValue, ...pubData(input) }
  });
  if (!count) throw notFound('Bài học');
  await writeAudit(db, { actorId, action: 'lesson.update', entity: 'Lesson', entityId: id });
}

export async function deleteLesson(db: Db, actorId: string, id: string) {
  const { count } = await db.lesson.deleteMany({ where: { id } });
  if (!count) throw notFound('Bài học');
  await writeAudit(db, { actorId, action: 'lesson.delete', entity: 'Lesson', entityId: id });
}

export async function reorderLessons(db: Db, moduleId: string, ids: string[]) {
  const current = await db.lesson.findMany({ where: { moduleId }, select: { id: true } });
  assertSameSet(current.map((c) => c.id), ids);
  await db.$transaction(ids.map((id, order) => db.lesson.update({ where: { id }, data: { order } })));
}

function assertSameSet(a: string[], b: string[]) {
  if (a.length !== b.length || new Set(b).size !== b.length || !b.every((x) => a.includes(x))) throw badRequest('Danh sách sắp xếp không khớp với dữ liệu hiện có. Tải lại trang rồi thử lại.');
}

export async function getLesson(db: Db, user: AuthUser, id: string, now = new Date()) {
  const lesson = await db.lesson.findUnique({ where: { id }, include: { module: true } });
  if (!lesson) throw notFound('Bài học');
  const role = await courseRole(db, user, lesson.module.courseId);
  if (role === 'STUDENT' && !(isPublished(lesson.module.status, lesson.module.publishAt, now) && isPublished(lesson.status, lesson.publishAt, now))) {
    throw notFound('Bài học');
  }
  const attachments = (lesson.attachments as unknown as Attachment[]).map((a) => ({ ...a, embedUrl: embedUrlFor(a.kind, a.url) }));
  const completed = !!(await db.lessonProgress.findUnique({ where: { userId_lessonId: { userId: user.id, lessonId: id } } }));
  return {
    id: lesson.id,
    courseId: lesson.module.courseId,
    moduleTitle: lesson.module.title,
    title: lesson.title,
    content: lesson.content,
    attachments,
    status: lesson.status,
    publishAt: lesson.publishAt,
    completed
  };
}

export async function setCompleted(db: Db, user: AuthUser, lessonId: string, completed: boolean) {
  await getLesson(db, user, lessonId); // kiểm tra quyền + hiển thị
  if (completed) {
    await db.lessonProgress.upsert({ where: { userId_lessonId: { userId: user.id, lessonId } }, update: {}, create: { userId: user.id, lessonId } });
  } else {
    await db.lessonProgress.deleteMany({ where: { userId: user.id, lessonId } });
  }
}

/** Nhân bản khóa: chương + bài học sang khóa mới (ở trạng thái Nháp để thầy rà lại trước khi mở). */
export async function duplicateCourse(db: Db, actorId: string, courseId: string, input: { title: string; slug: string }) {
  const src = await db.course.findUnique({ where: { id: courseId }, include: { modules: { orderBy: { order: 'asc' }, include: { lessons: { orderBy: { order: 'asc' } } } } } });
  if (!src) throw notFound('Khóa học');
  if (await db.course.count({ where: { slug: input.slug } })) throw conflict('Đường dẫn khóa học đã được dùng.');
  const copy = await db.course.create({
    data: {
      slug: input.slug,
      title: input.title,
      description: src.description,
      isPaid: src.isPaid,
      modules: {
        create: src.modules.map((m) => ({
          title: m.title,
          order: m.order,
          status: 'DRAFT' as const,
          lessons: {
            create: m.lessons.map((l) => ({ title: l.title, order: l.order, content: l.content, attachments: l.attachments as Prisma.InputJsonValue, status: 'DRAFT' as const }))
          }
        }))
      }
    }
  });
  await writeAudit(db, { actorId, action: 'course.duplicate', entity: 'Course', entityId: copy.id, after: { from: courseId } });
  return copy;
}

export { dayOffset, shiftByDays };
