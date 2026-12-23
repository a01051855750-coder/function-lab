export type ModuleId =
  | "basics"
  | "def-call"
  | "params"
  | "return-print"
  | "list"
  | "dict";

export interface NavItem {
  id: ModuleId | "quiz";
  step: string;
  shortLabel: string;
  title: string;
  href: string;
  accent: string;
}

/**
 * 브라우저에 안전하게 노출할 수 있는 퀴즈 문항 타입입니다.
 * 정답(correctOptionId)과 해설은 절대 포함하지 않으며, 서버 전용 파일에만 보관합니다.
 */
export interface ClientQuizQuestion {
  id: number;
  moduleId: ModuleId;
  topicLabel: string;
  question: string;
  code: string;
  options: {
    id: "a" | "b" | "c" | "d";
    label: string;
    isCode?: boolean;
  }[];
}

export interface QuizSubmitRequest {
  studentId: string;
  name: string;
  major: string;
  answers: Record<string, string>;
  comment1: string;
  comment2: string;
  completedModules?: ModuleId[];
}

export interface QuizQuestionResult {
  questionId: number;
  topicLabel: string;
  selectedOptionId: string;
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
  explanation: string;
}

export interface GoogleSheetsStorageStatus {
  connected: true;
  status: "saved";
  sheetName: string;
  message: string;
}

export interface QuizSubmitResponse {
  ok: true;
  submittedDate: string;
  submittedTime: string;
  submittedAt: string;
  student: {
    studentId: string;
    name: string;
    major: string;
  };
  totalScore: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  results: QuizQuestionResult[];
  storage: GoogleSheetsStorageStatus;
}

/**
 * Next.js 서버 API -> Google Apps Script doPost로 전달하는 페이로드 규격입니다.
 * 총점과 제출 날짜/시간은 Apps Script에서 자동 처리합니다.
 */
export interface GoogleSheetsSubmissionPayload {
  studentId: string;
  name: string;
  department: string;
  scores: [number, number, number, number, number];
  comment1: string;
  comment2: string;
}

export const NAV_MODULES: NavItem[] = [
  {
    id: "basics",
    step: "01",
    shortLabel: "기본 개념",
    title: "함수의 기본 개념",
    href: "#module-basics",
    accent: "indigo",
  },
  {
    id: "def-call",
    step: "02",
    shortLabel: "정의·호출",
    title: "함수 정의와 호출",
    href: "#module-def-call",
    accent: "indigo",
  },
  {
    id: "params",
    step: "03",
    shortLabel: "매개변수·인수",
    title: "매개변수와 인수",
    href: "#module-params",
    accent: "sky",
  },
  {
    id: "return-print",
    step: "04",
    shortLabel: "return·print",
    title: "return과 print의 차이",
    href: "#module-return-print",
    accent: "emerald",
  },
  {
    id: "list",
    step: "05",
    shortLabel: "리스트",
    title: "리스트 매개변수",
    href: "#module-list",
    accent: "violet",
  },
  {
    id: "dict",
    step: "06",
    shortLabel: "딕셔너리",
    title: "딕셔너리 매개변수",
    href: "#module-dict",
    accent: "amber",
  },
];
