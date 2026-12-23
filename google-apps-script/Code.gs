/**
 * Function Lab 기말과제 응답 저장용 Google Apps Script (doPost)
 *
 * [필수 스크립트 속성 설정]
 * 1) 프로젝트 설정(톱니바퀴) -> 스크립트 속성 -> 스크립트 속성 추가
 * 2) 속성: SHEET_SECRET / 값: Next.js .env.local의 SHEET_SECRET과 동일한 긴 무작위 문자열
 */

const SHEET_NAME = "응답";

const HEADERS = [
  "제출 날짜",
  "제출 시간",
  "학번",
  "이름",
  "학과",
  "1번 점수",
  "2번 점수",
  "3번 점수",
  "4번 점수",
  "5번 점수",
  "총점",
  "칭찬 코멘트 1",
  "칭찬 코멘트 2",
];

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * 상수 시간에 가깝게 문자열을 비교하여 타이밍 공격 가능성을 줄입니다.
 */
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * 제어 문자 제거 및 스프레드시트 수식 인젝션(=, +, -, @, 탭, CR) 방지
 */
function sanitizeCell(value, maxLen) {
  if (value === null || value === undefined) return "";
  var str = String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n|\r|\n/g, " ")
    .trim();

  if (maxLen && str.length > maxLen) {
    str = str.slice(0, maxLen);
  }

  // 이미 앞쪽에 작은따옴표(')가 붙어 있고 그 뒤가 수식 문자라면 중복 부여하지 않음
  if (/^[\s]*[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function toValidScore(val) {
  var num = Number(val);
  if (isNaN(num) || (num !== 0 && num !== 20)) {
    return null;
  }
  return num;
}

function getOrCreateResponseSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  // 1행이 비어 있으면 헤더를 자동으로 생성합니다.
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function doPost(e) {
  var lock = LockService.getScriptLock();

  try {
    // 동시 제출 충돌 방지 (최대 10초 대기)
    lock.waitLock(10000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "요청 본문이 비어 있습니다." });
    }

    var data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ ok: false, error: "JSON 파싱에 실패했습니다." });
    }

    // 1) 공유 인증값(SHEET_SECRET) 검증
    var expectedSecret =
      PropertiesService.getScriptProperties().getProperty("SHEET_SECRET");

    if (!expectedSecret) {
      return jsonResponse({
        ok: false,
        error: "Apps Script 스크립트 속성에 SHEET_SECRET이 설정되지 않았습니다.",
      });
    }

    if (!safeEqual(String(data.secret || ""), expectedSecret)) {
      return jsonResponse({
        ok: false,
        error: "인증에 실패했습니다. (SHEET_SECRET 불일치)",
      });
    }

    // 2) 점수 검증 (문항당 0점 또는 20점만 허용, 총점 재검산)
    var q1 = toValidScore(data.q1Score);
    var q2 = toValidScore(data.q2Score);
    var q3 = toValidScore(data.q3Score);
    var q4 = toValidScore(data.q4Score);
    var q5 = toValidScore(data.q5Score);

    if (q1 === null || q2 === null || q3 === null || q4 === null || q5 === null) {
      return jsonResponse({ ok: false, error: "유효하지 않은 점수 데이터입니다." });
    }

    var totalScore = q1 + q2 + q3 + q4 + q5;

    // 3) 한국 시간(Asia/Seoul) 날짜/시간 생성 (서버 값이 있어도 Apps Script에서 안전하게 보정)
    var now = new Date();
    var submittedDate =
      typeof data.submittedDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.submittedDate)
        ? data.submittedDate
        : Utilities.formatDate(now, "Asia/Seoul", "yyyy-MM-dd");
    var submittedTime =
      typeof data.submittedTime === "string" && /^\d{2}:\d{2}:\d{2}$/.test(data.submittedTime)
        ? data.submittedTime
        : Utilities.formatDate(now, "Asia/Seoul", "HH:mm:ss");

    // 4) 텍스트 필드 검증 및 수식 인젝션 방지
    var studentId = sanitizeCell(data.studentId, 32);
    var name = sanitizeCell(data.name, 32);
    var major = sanitizeCell(data.major, 52);
    var comment1 = sanitizeCell(data.comment1, 502);
    var comment2 = sanitizeCell(data.comment2, 502);

    if (!studentId || !name || !major || !comment1 || !comment2) {
      return jsonResponse({ ok: false, error: "필수 입력값이 누락되었습니다." });
    }

    var sheet = getOrCreateResponseSheet();

    // 저장 순서:
    // 제출 날짜, 제출 시간, 학번, 이름, 학과, 1~5번 점수, 총점, 칭찬 코멘트 1, 칭찬 코멘트 2
    var row = [
      submittedDate,
      submittedTime,
      studentId,
      name,
      major,
      q1,
      q2,
      q3,
      q4,
      q5,
      totalScore,
      comment1,
      comment2,
    ];

    var targetRow = sheet.getLastRow() + 1;
    // 날짜·시간·학번·텍스트 칸은 수식이나 숫자 변환 없이 순수 텍스트로 저장
    sheet.getRange(targetRow, 1, 1, 5).setNumberFormat("@");
    sheet.getRange(targetRow, 12, 1, 2).setNumberFormat("@");
    sheet.getRange(targetRow, 1, 1, row.length).setValues([row]);

    return jsonResponse({
      ok: true,
      sheetName: SHEET_NAME,
      rowNumber: targetRow,
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: "스프레드시트 저장 중 오류: " + String(err),
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}

