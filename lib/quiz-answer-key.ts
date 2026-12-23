/**
 * 주의: 이 파일은 서버 전용(app/api/submit/route.ts)에서만 import 해야 합니다.
 * 클라이언트 컴포넌트("use client")에서 절대 import 하지 마세요.
 */

export interface AnswerKeyEntry {
  questionId: number;
  topicLabel: string;
  correctOptionId: "a" | "b" | "c" | "d";
  points: number;
  explanation: string;
}

export const POINTS_PER_QUESTION = 20;

export const SERVER_ANSWER_KEY: AnswerKeyEntry[] = [
  {
    questionId: 1,
    topicLabel: "함수 정의",
    correctOptionId: "b",
    points: POINTS_PER_QUESTION,
    explanation:
      'def greet(): 는 함수를 정의(저장)만 한 상태이고, greet() 호출 코드가 없습니다. 따라서 함수 내부는 실행되지 않고 print("Start")만 실행됩니다.',
  },
  {
    questionId: 2,
    topicLabel: "매개변수",
    correctOptionId: "c",
    points: POINTS_PER_QUESTION,
    explanation:
      "double(6)을 호출하면 인수 6이 매개변수 num에 전달됩니다. 따라서 num * 2는 6 * 2 = 12가 되어 출력됩니다.",
  },
  {
    questionId: 3,
    topicLabel: "return",
    correctOptionId: "c",
    points: POINTS_PER_QUESTION,
    explanation:
      "add(3, 4)가 return a + b로 7을 반환하므로 result에 7이 저장됩니다. 이어서 print(result + 10)이 실행되어 17이 출력됩니다.",
  },
  {
    questionId: 4,
    topicLabel: "리스트 매개변수",
    correctOptionId: "c",
    points: POINTS_PER_QUESTION,
    explanation:
      "fruits 리스트에 원소가 3개 들어 있습니다. 이 리스트가 items 매개변수로 전달되고 len(items)는 원소 개수인 3을 반환합니다.",
  },
  {
    questionId: 5,
    topicLabel: "딕셔너리 매개변수",
    correctOptionId: "a",
    points: POINTS_PER_QUESTION,
    explanation:
      'info 딕셔너리가 student 매개변수로 전달되고, student["name"]으로 "name" 키에 해당하는 값 "민지"를 꺼내 반환합니다.',
  },
];

