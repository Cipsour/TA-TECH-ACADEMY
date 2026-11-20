import { COURSES_DATA } from "./coursesData";

export const programs = [
  { id: "hsg", title: "Luyện thi Olympic & HSG Tin học", path: "/luyen-thi" },
  {
    id: "career",
    title: "Khám phá ngành học công nghệ",
    path: "/huong-nghiep",
  },
  ...COURSES_DATA.filter((course) => course.isPublished).map((course) => ({
    id: course.id,
    title: course.title,
    path: "/courses",
  })),
];

export interface AcademyClass {
  id: string;
  title: string;
  program: string;
  teacher: string;
  starts: string;
  location: string;
  fee: number;
  sessions: number | null;
  capacity: number;
  open: number;
  available: number;
}
export interface RequestContext {
  classId?: string;
  wait?: boolean;
  notes?: string;
  grade?: string;
}
export type Register = (goal?: string, context?: RequestContext) => void;
export function schedule(starts: string) {
  return new Date(starts).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
export function tuition(fee: number) {
  return fee === 0
    ? "Miễn phí"
    : new Intl.NumberFormat("vi-VN").format(fee) + " đ";
}
