import type { ClientQuizQuestion } from "./types";

/**
 * 클라이언트(브라우저)로 전달되는 기말과제용 객관식 5문항 목록입니다.
 * 보안상 정답(correctOptionId)과 채점 기준은 lib/quiz-answer-key.ts(서버 전용)에만 저장합니다.
 */
export const QUIZ_QUESTIONS: ClientQuizQuestion[] = [
  {
    id: 1,
    moduleId: "def-call",
    topicLabel: "함수 정의",
    question: "다음 파이썬 코드를 실행했을 때, 화면에 출력되는 결과는 무엇인가요?",
    code: `def greet():
    print("Hello!")

print("Start")`,
    options: [
      { id: "a", label: "Hello!", isCode: true },
      { id: "b", label: "Start", isCode: true },
      { id: "c", label: "Hello! 출력 후 Start 출력" },
      { id: "d", label: "아무것도 출력되지 않는다" },
    ],
  },
  {
    id: 2,
    moduleId: "params",
    topicLabel: "매개변수",
    question: "다음 파이썬 코드를 실행했을 때, 화면에 출력되는 값은 무엇인가요?",
    code: `def double(num):
    print(num * 2)

double(6)`,
    options: [
      { id: "a", label: "6", isCode: true },
      { id: "b", label: "8", isCode: true },
      { id: "c", label: "12", isCode: true },
      { id: "d", label: "num * 2", isCode: true },
    ],
  },
  {
    id: 3,
    moduleId: "return-print",
    topicLabel: "return",
    question: "다음 파이썬 코드를 실행했을 때, 화면에 출력되는 값은 무엇인가요?",
    code: `def add(a, b):
    return a + b

result = add(3, 4)
print(result + 10)`,
    options: [
      { id: "a", label: "7", isCode: true },
      { id: "b", label: "10", isCode: true },
      { id: "c", label: "17", isCode: true },
      { id: "d", label: "None", isCode: true },
    ],
  },
  {
    id: 4,
    moduleId: "list",
    topicLabel: "리스트 매개변수",
    question: "다음 파이썬 코드를 실행했을 때, 화면에 출력되는 값은 무엇인가요?",
    code: `def count_items(items):
    return len(items)

fruits = ["사과", "바나나", "포도"]
print(count_items(fruits))`,
    options: [
      { id: "a", label: "1", isCode: true },
      { id: "b", label: "2", isCode: true },
      { id: "c", label: "3", isCode: true },
      { id: "d", label: '["사과", "바나나", "포도"]', isCode: true },
    ],
  },
  {
    id: 5,
    moduleId: "dict",
    topicLabel: "딕셔너리 매개변수",
    question: "다음 파이썬 코드를 실행했을 때, 화면에 출력되는 값은 무엇인가요?",
    code: `def get_name(student):
    return student["name"]

info = {"name": "민지", "score": 90}
print(get_name(info))`,
    options: [
      { id: "a", label: "민지", isCode: true },
      { id: "b", label: "90", isCode: true },
      { id: "c", label: "name", isCode: true },
      { id: "d", label: "student", isCode: true },
    ],
  },
];
