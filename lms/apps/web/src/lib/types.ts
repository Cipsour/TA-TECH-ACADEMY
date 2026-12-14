import type { ClassType, MeUser } from '@ta-lms/shared';

export interface ClassSummary {
  id: string;
  name: string;
  type: ClassType;
  joinCode: string | null;
  course: { slug: string; title: string } | null;
  myRole: 'ADMIN' | 'TA' | 'STUDENT';
  enrollmentStatus: 'ACTIVE' | 'PENDING';
  studentCount: number | null;
  pendingCount: number | null;
}

export interface ClassMember {
  id: string;
  fullName: string;
  username: string | null;
  email: string | null;
  lastLoginAt: string | null;
  mustChangePassword: boolean;
  lockedUntil: string | null;
  role: 'STUDENT' | 'TA';
  status: 'ACTIVE' | 'PENDING';
  studentNo: number | null;
}

export interface ClassDetail {
  id: string;
  name: string;
  type: ClassType;
  course: { id: string; slug: string; title: string } | null;
  schoolYear: string | null;
  myRole: 'ADMIN' | 'TA' | 'STUDENT';
  categories: Array<{ id: string; name: string; weight: number }>;
  joinCode: string | null;
  joinApproval: 'AUTO' | 'MANUAL' | null;
  members: ClassMember[] | null;
}

export interface Dashboard {
  classes: ClassSummary[];
  dueSoon: import('./learning').DueRow[];
  recentlyGraded: Array<{ targetId: string; title: string; score: number | null; scale: import('./learning').Scale; releasedAt: string }>;
  unreadNotifications: number;
}

export type { MeUser };
