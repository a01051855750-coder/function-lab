import { NextResponse } from "next/server";
import { SERVER_ANSWER_KEY } from "@/lib/quiz-answer-key";
import type {
  GoogleSheetsSubmissionPayload,
  QuizQuestionResult,
  QuizSubmitRequest,
  QuizSubmitResponse,
} from "@/lib/types";

const SHEET_TAB_NAME = "응답";
const VALID_OPTIONS = new Set(["a", "b", "c", "d"]);
const MAX_LENGTHS = {
  studentId: 30,
  name: 30,
  department: 50,
  comment: 500,
};

/**
 * 제어 문자를 제거하고, 구글 시트 수식 인젝션(=, +, -, @, 탭, CR)으로
 * 실행되지 않도록 위험 문자로 시작하면 앞에 작은따옴표(')를 붙입니다.
 */
function sanitizeForSheet(raw: string): string {
  const cleaned = raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n|\r|\n/g, " ")
    .trim();

  if (/^[\s]*[=+\-@\t\r]/.test(cleaned)) {
    return `'${cleaned}`;
  }
  return cleaned;
}

/**
 * UI 결과 화면 표시용 한국 표준시(Asia/Seoul) 날짜/시간을 생성합니다.
 * (스프레드시트의 날짜/시간 열은 Apps Script에서 자동 처리합니다.)
 */
function getKoreaDateTime(now: Date): {
  submittedDate: string;
  submittedTime: string;
} {
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const timeParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const pick = (parts: Intl.DateTimeFormatPart[], type: string) =>
    parts.find((p) => p.type === type)?.value ?? "00";

  return {
    submittedDate: `${pick(dateParts, "year")}-${pick(dateParts, "month")}-${pick(dateParts, "day")}`,
    submittedTime: `${pick(timeParts, "hour")}:${pick(timeParts, "minute")}:${pick(timeParts, "second")}`,
  };
}

function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Apps Script doPost 응답(response.text())이 "success"인지 엄격하게 확인합니다.
 * 그 외의 모든 응답(HTML 오류 페이지, 빈 응답, 다른 문자열 등)은 실패로 처리합니다.
 */
function parseAppsScriptSaveResult(
  resOk: boolean,
  statusCode: number,
  rawText: string
): { saved: boolean; errorMessage?: string } {
  if (!resOk) {
    return {
      saved: false,
      errorMessage: `Google Apps Script 서버 응답 오류(HTTP ${statusCode})로 저장되지 않았습니다.`,
    };
  }

  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      saved: false,
      errorMessage: "Google Apps Script로부터 빈 응답을 받아 저장 여부를 확인하지 못했습니다.",
    };
  }

  if (trimmed === "success") {
    return { saved: true };
  }

  if (trimmed.startsWith("<")) {
    return {
      saved: false,
      errorMessage:
        "Google Apps Script 권한 또는 배포 설정 오류로 저장되지 않았습니다. 웹 앱 액세스 권한('모든 사용자')을 확인해 주세요.",
    };
  }

  return {
    saved: false,
    errorMessage: `Google 스프레드시트 저장에 실패했습니다. (응답: ${trimmed.slice(0, 100)})`,
  };
}

export async function POST(request: Request) {
  let body: Partial<QuizSubmitRequest> & { department?: string };

  try {
    body = (await request.json()) as Partial<QuizSubmitRequest> & {
      department?: string;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "올바른 요청 형식이 아닙니다." },
      { status: 400 }
    );
  }

  // 1) 서버 환경변수 SHEET_URL 확인
  const sheetUrl = process.env.SHEET_URL?.trim() ?? "";

  if (!sheetUrl || !isValidHttpsUrl(sheetUrl)) {
    return NextResponse.json(
      {
        ok: false,
        code: "NOT_CONFIGURED",
        error:
          "Google 스프레드시트 연동 주소(SHEET_URL)가 서버 환경변수에 설정되지 않았습니다.",
      },
      { status: 503 }
    );
  }

  // 2) 사용자 입력 추출 및 필수값 검증
  const rawStudentId =
    typeof body.studentId === "string" ? body.studentId.trim() : "";
  const rawName = typeof body.name === "string" ? body.name.trim() : "";
  const rawDepartment =
    typeof body.major === "string" && body.major.trim()
      ? body.major.trim()
      : typeof body.department === "string"
        ? body.department.trim()
        : "";
  const rawComment1 =
    typeof body.comment1 === "string" ? body.comment1.trim() : "";
  const rawComment2 =
    typeof body.comment2 === "string" ? body.comment2.trim() : "";
  const answers =
    body.answers && typeof body.answers === "object" ? body.answers : null;

  if (!rawStudentId || !rawName || !rawDepartment) {
    return NextResponse.json(
      { ok: false, error: "학번, 이름, 학과를 모두 입력해 주세요." },
      { status: 400 }
    );
  }

  if (
    rawStudentId.length > MAX_LENGTHS.studentId ||
    rawName.length > MAX_LENGTHS.name ||
    rawDepartment.length > MAX_LENGTHS.department
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: `입력 길이 제한을 초과했습니다. (학번 ${MAX_LENGTHS.studentId}자, 이름 ${MAX_LENGTHS.name}자, 학과 ${MAX_LENGTHS.department}자 이내)`,
      },
      { status: 400 }
    );
  }

  if (!rawComment1 || !rawComment2) {
    return NextResponse.json(
      { ok: false, error: "칭찬 코멘트 2개를 모두 작성해 주세요." },
      { status: 400 }
    );
  }

  if (
    rawComment1.length > MAX_LENGTHS.comment ||
    rawComment2.length > MAX_LENGTHS.comment
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: `칭찬 코멘트는 각각 ${MAX_LENGTHS.comment}자 이내로 작성해 주세요.`,
      },
      { status: 400 }
    );
  }

  if (!answers) {
    return NextResponse.json(
      { ok: false, error: "모든 객관식 문항의 답안을 선택해 주세요." },
      { status: 400 }
    );
  }

  for (const entry of SERVER_ANSWER_KEY) {
    const selected = answers[String(entry.questionId)];
    if (typeof selected !== "string" || !VALID_OPTIONS.has(selected)) {
      return NextResponse.json(
        {
          ok: false,
          error: `${entry.questionId}번 문항(${entry.topicLabel})의 답안을 선택해 주세요.`,
        },
        { status: 400 }
      );
    }
  }

  // 3) 서버 자동 채점 (각 문항 20점 또는 0점, 클라이언트 점수는 절대 사용하지 않음)
  const results: QuizQuestionResult[] = SERVER_ANSWER_KEY.map((entry) => {
    const selectedOptionId = answers[String(entry.questionId)];
    const isCorrect = selectedOptionId === entry.correctOptionId;
    return {
      questionId: entry.questionId,
      topicLabel: entry.topicLabel,
      selectedOptionId,
      isCorrect,
      earnedPoints: isCorrect ? entry.points : 0,
      maxPoints: entry.points,
      explanation: entry.explanation,
    };
  });

  const maxScore = SERVER_ANSWER_KEY.reduce((sum, q) => sum + q.points, 0);
  const totalScore = results.reduce((sum, r) => sum + r.earnedPoints, 0);
  const correctCount = results.filter((r) => r.isCorrect).length;

  const scores: [number, number, number, number, number] = [
    results[0].earnedPoints,
    results[1].earnedPoints,
    results[2].earnedPoints,
    results[3].earnedPoints,
    results[4].earnedPoints,
  ];

  // 4) Google Apps Script로 보낼 정확한 JSON 페이로드 (총점·날짜·시간은 Apps Script에서 자동 처리)
  const sheetPayload: GoogleSheetsSubmissionPayload = {
    studentId: sanitizeForSheet(rawStudentId),
    name: sanitizeForSheet(rawName),
    department: sanitizeForSheet(rawDepartment),
    scores,
    comment1: sanitizeForSheet(rawComment1),
    comment2: sanitizeForSheet(rawComment2),
  };

  // 5) Google Apps Script POST 전송 및 실제 저장 성공 여부 확인
  try {
    const gasRes = await fetch(sheetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sheetPayload),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });

    const rawText = await gasRes.text();
    const saveCheck = parseAppsScriptSaveResult(
      gasRes.ok,
      gasRes.status,
      rawText
    );

    if (!saveCheck.saved) {
      return NextResponse.json(
        {
          ok: false,
          code: "SHEETS_ERROR",
          error:
            saveCheck.errorMessage ||
            "Google 스프레드시트 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.",
        },
        { status: 502 }
      );
    }
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    return NextResponse.json(
      {
        ok: false,
        code: "SHEETS_NETWORK_ERROR",
        error: isTimeout
          ? "Google 스프레드시트 응답 시간이 초과되었습니다. 잠시 후 다시 제출해 주세요."
          : "Google 스프레드시트 서버와 통신하지 못했습니다. 잠시 후 다시 시도해 주세요.",
      },
      { status: 502 }
    );
  }

  // 6) 실제 저장 성공 응답을 확인한 경우에만 완료 및 채점 결과 반환
  const now = new Date();
  const { submittedDate, submittedTime } = getKoreaDateTime(now);

  const response: QuizSubmitResponse = {
    ok: true,
    submittedDate,
    submittedTime,
    submittedAt: now.toISOString(),
    student: {
      studentId: rawStudentId,
      name: rawName,
      major: rawDepartment,
    },
    totalScore,
    maxScore,
    correctCount,
    totalQuestions: SERVER_ANSWER_KEY.length,
    results,
    storage: {
      connected: true,
      status: "saved",
      sheetName: SHEET_TAB_NAME,
      message: "Google 스프레드시트에 정상적으로 저장되었습니다.",
    },
  };

  return NextResponse.json(response, { status: 200 });
}
