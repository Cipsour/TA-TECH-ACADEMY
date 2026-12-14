import type { Prisma, PrismaClient } from '@prisma/client';

type Tx = PrismaClient | Prisma.TransactionClient;

export interface AuditEntry {
  actorId: string | null;
  action: string;
  entity: string;
  entityId: string;
  before?: Prisma.InputJsonValue;
  after?: Prisma.InputJsonValue;
  reason?: string;
  ip?: string;
}

/** Ghi nhật ký thao tác nhạy cảm (sửa điểm, đổi quyền, đặt lại mật khẩu…). Gọi trong cùng transaction. */
export async function writeAudit(db: Tx, entry: AuditEntry): Promise<void> {
  await db.auditLog.create({ data: entry });
}
