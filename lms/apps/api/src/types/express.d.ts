import type { Role } from '@ta-lms/shared';

export interface AuthUser {
  id: string;
  fullName: string;
  username: string | null;
  email: string | null;
  roles: Role[];
  mustChangePassword: boolean;
  isYoungLearner: boolean;
}

declare global {
  namespace Express {
    interface Request {
      /** Có giá trị khi cookie phiên hợp lệ (middleware loadSession). */
      auth?: { user: AuthUser; sessionId: string };
    }
  }
}

export {};
