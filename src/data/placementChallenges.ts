/**
 * Dữ liệu bài test đầu vào: 4 câu hồ sơ + 8 thử thách hình ảnh.
 * Mỗi thử thách có một hình minh họa (khối Scratch, đoạn Python, lưới robot, các bước thuật toán, dãy số)
 * và đúng 1 đáp án. Tách khỏi UI để kiểm thử được.
 */
import { GRADE_GROUP_LABEL, type GradeGroup, type SkillId } from '../utils/placement';

export interface Option {
  value: string;
  label: string;
}

export type ScratchColor = 'events' | 'control' | 'motion' | 'looks';

export interface ScratchBlock {
  text: string;
  color: ScratchColor;
  /** Mức thụt lề: 0, 1 hoặc 2 */
  indent: 0 | 1 | 2;
}

export type ChallengeVisual =
  | { kind: 'scratch'; blocks: ScratchBlock[] }
  | { kind: 'code'; lines: string[] }
  | { kind: 'robot'; size: number; start: string; commands: string[] }
  | { kind: 'steps'; steps: string[] }
  | { kind: 'numbers'; numbers: number[] };

export type ProfileKey = 'gradeGroup' | 'goal' | 'experience' | 'computer';

export interface ProfileQuestion {
  type: 'profile';
  id: ProfileKey;
  title: string;
  options: Option[];
  icon: 'grade' | 'goal' | 'code' | 'computer';
}

export interface ChallengeQuestion {
  type: 'challenge';
  id: string;
  title: string;
  skill: SkillId;
  visual: ChallengeVisual;
  options: Option[];
  /** value của đáp án đúng */
  correct: string;
}

export type PlacementQuestion = ProfileQuestion | ChallengeQuestion;

const SKIP: Option = { value: 'skip', label: 'Con chưa biết' };

const PROFILE_QUESTIONS: ProfileQuestion[] = [
  {
    type: 'profile',
    id: 'gradeGroup',
    title: 'Con đang học lớp mấy?',
    icon: 'grade',
    options: (Object.keys(GRADE_GROUP_LABEL) as GradeGroup[]).map((k) => ({ value: k, label: GRADE_GROUP_LABEL[k] })),
  },
  {
    type: 'profile',
    id: 'goal',
    title: 'Mục tiêu chính khi học Tin học?',
    icon: 'goal',
    options: [
      { value: 'cert', label: 'Có chứng chỉ quốc tế (IC3, MOS)' },
      { value: 'build', label: 'Tự làm game, app' },
      { value: 'hsg', label: 'Thi học sinh giỏi Tin' },
      { value: 'ai', label: 'Dùng AI cho học tập/công việc' },
    ],
  },
  {
    type: 'profile',
    id: 'experience',
    title: 'Con đã học lập trình chưa?',
    icon: 'code',
    options: [
      { value: 'none', label: 'Chưa học' },
      { value: 'scratch', label: 'Đã làm Scratch' },
      { value: 'python', label: 'Đã học Python/C++ cơ bản' },
      { value: 'algorithm', label: 'Đã giải bài thuật toán' },
    ],
  },
  {
    type: 'profile',
    id: 'computer',
    title: 'Con dùng máy tính thế nào?',
    icon: 'computer',
    options: [
      { value: 'basic', label: 'Ít dùng, chủ yếu xem video/chơi game' },
      { value: 'office', label: 'Gõ văn bản, làm slide cơ bản' },
      { value: 'fluent', label: 'Dùng thành thạo Word, Excel' },
    ],
  },
];

const CHALLENGES: ChallengeQuestion[] = [
  {
    type: 'challenge',
    id: 'c1-scratch-loop',
    title: 'Con mèo chạy theo khối này sẽ vẽ hình gì?',
    skill: 'loop',
    visual: {
      kind: 'scratch',
      blocks: [
        { text: 'khi bấm cờ xanh', color: 'events', indent: 0 },
        { text: 'lặp lại 4 lần', color: 'control', indent: 0 },
        { text: 'đi 10 bước', color: 'motion', indent: 1 },
        { text: 'xoay 90 độ', color: 'motion', indent: 1 },
      ],
    },
    options: [
      { value: 'square', label: 'Hình vuông' },
      { value: 'triangle', label: 'Hình tam giác' },
      { value: 'circle', label: 'Hình tròn' },
      SKIP,
    ],
    correct: 'square',
  },
  {
    type: 'challenge',
    id: 'c2-scratch-condition',
    title: 'Mèo đi đến mép sân khấu thì chuyện gì xảy ra?',
    skill: 'condition',
    visual: {
      kind: 'scratch',
      blocks: [
        { text: 'khi bấm cờ xanh', color: 'events', indent: 0 },
        { text: 'mãi mãi', color: 'control', indent: 0 },
        { text: 'đi 5 bước', color: 'motion', indent: 1 },
        { text: 'nếu chạm cạnh thì nảy lại', color: 'control', indent: 1 },
      ],
    },
    options: [
      { value: 'bounce', label: 'Quay đầu và đi tiếp' },
      { value: 'stop', label: 'Dừng hẳn' },
      { value: 'through', label: 'Đi xuyên ra ngoài' },
      SKIP,
    ],
    correct: 'bounce',
  },
  {
    type: 'challenge',
    id: 'c3-python-loop',
    title: 'Chương trình Python này in ra gì?',
    skill: 'loop',
    visual: {
      kind: 'code',
      lines: ['for i in range(3):', '    print(i * 2)'],
    },
    options: [
      { value: 'a', label: '0, 2, 4 (mỗi số một dòng)' },
      { value: 'b', label: '1, 2, 3 (mỗi số một dòng)' },
      { value: 'c', label: '0, 1, 2 (mỗi số một dòng)' },
      SKIP,
    ],
    correct: 'a',
  },
  {
    type: 'challenge',
    id: 'c4-robot-sequence',
    title: 'Robot bắt đầu ở ô A1, chạy lần lượt các lệnh. Robot dừng ở ô nào?',
    skill: 'sequence',
    visual: {
      kind: 'robot',
      size: 5,
      start: 'A1',
      commands: ['↑', '↑', '→', '→', '↑'],
    },
    options: [
      { value: 'C3', label: 'C3' },
      { value: 'C4', label: 'C4' },
      { value: 'B4', label: 'B4' },
      { value: 'D4', label: 'D4' },
    ],
    correct: 'C4',
  },
  {
    type: 'challenge',
    id: 'c5-debug',
    title: 'Dòng nào có lỗi cú pháp, khiến chương trình không chạy?',
    skill: 'debug',
    visual: {
      kind: 'code',
      lines: ['tuoi = 12', 'if tuoi >= 10', '    print("Lớp lớn")'],
    },
    options: [
      { value: '1', label: 'Dòng 1' },
      { value: '2', label: 'Dòng 2' },
      { value: '3', label: 'Dòng 3' },
      SKIP,
    ],
    correct: '2',
  },
  {
    type: 'challenge',
    id: 'c6-variable',
    title: 'Sau khi chạy xong, chương trình in ra số nào?',
    skill: 'variable',
    visual: {
      kind: 'code',
      lines: ['x = 3', 'x = x + 4', 'print(x)'],
    },
    options: [
      { value: '3', label: '3' },
      { value: '4', label: '4' },
      { value: '7', label: '7' },
      SKIP,
    ],
    correct: '7',
  },
  {
    type: 'challenge',
    id: 'c7-algorithm',
    title: 'Để tìm số lớn nhất trong ba số 4, 9, 2, các bước nên chạy theo thứ tự nào?',
    skill: 'algorithm',
    visual: {
      kind: 'steps',
      steps: [
        'A. Gán max = số đầu tiên',
        'B. Với mỗi số, so sánh với max',
        'C. Nếu số đó lớn hơn max, cập nhật max',
        'D. In max ra màn hình',
      ],
    },
    options: [
      { value: 'ABCD', label: 'A → B → C → D' },
      { value: 'DABC', label: 'D → A → B → C' },
      { value: 'BACD', label: 'B → A → C → D' },
      { value: 'ACBD', label: 'A → C → B → D' },
    ],
    correct: 'ABCD',
  },
  {
    type: 'challenge',
    id: 'c8-logic',
    title: 'Số tiếp theo của dãy là bao nhiêu?',
    skill: 'algorithm',
    visual: { kind: 'numbers', numbers: [2, 4, 8, 16] },
    options: [
      { value: '18', label: '18' },
      { value: '24', label: '24' },
      { value: '32', label: '32' },
      SKIP,
    ],
    correct: '32',
  },
];

/** 12 câu theo đúng thứ tự: 4 hồ sơ rồi 8 thử thách */
export const PLACEMENT_QUESTIONS: readonly PlacementQuestion[] = [...PROFILE_QUESTIONS, ...CHALLENGES];

export const CHALLENGE_COUNT = CHALLENGES.length;

export function isChallenge(q: PlacementQuestion): q is ChallengeQuestion {
  return q.type === 'challenge';
}

/** Mô tả ngắn hiển thị ở đầu bài test và trong các lời mời làm test. */
export const PLACEMENT_COPY = {
  heading: 'Bài test đầu vào 4 phút · 12 câu',
  intro:
    '4 câu làm quen và 8 thử thách hình ảnh kiểu Scratch, Python, robot. Làm xong có hồ sơ lập trình viên, biểu đồ 6 kỹ năng, gợi ý khóa và ca học đang mở.',
  badge: 'Bài test đầu vào · 4 phút',
  qrCaption: 'Quét QR làm test 4 phút',
} as const;
