# Function Lab — 파이썬 함수 시각화 학습 웹앱

파이썬 입문자가 함수의 작동 원리를 **눈으로 보고 직접 조작하며 배우는** 인터랙티브 교육용 웹앱입니다.  
학습을 마친 뒤 마지막 섹션에서 기말과제용 객관식 5문항을 풀고, Next.js 서버 API(`POST /api/submit`)에서 자동 채점 후 Google 스프레드시트(`"응답"` 탭)에 결과를 저장할 수 있습니다.

---

## 주요 기능

1. **STEP 01 · 함수의 기본 개념**
   - 입력(Input) → 처리(Process) → 출력(Output) 기계 비유와 데이터 이동 애니메이션
   - 2배 / 10 더하기 / 제곱 기계 선택 및 입력값 직접 변경
2. **STEP 02 · 함수 정의와 호출**
   - `def`, 함수 이름, 괄호 `()`, 콜론 `:`, 들여쓰기(4칸) 문법 요소 클릭 해부
   - 정의 vs 호출 비교 및 실행 순서대로 코드 줄 강조
3. **STEP 03 · 매개변수와 인수**
   - `def add(a, b): return a + b` 예제로 두 숫자를 직접 변경
   - 인수가 화살표를 따라 매개변수로 전달되는 과정과 내부 계산·반환값 시각화
4. **STEP 04 · return과 print의 차이**
   - 동일한 덧셈을 `print()`와 `return`으로 처리한 두 함수 나란히 비교
   - 콘솔 출력 vs 변수 저장(`None` / `TypeError` vs 정상 계산) 시각화
5. **STEP 05 · 리스트를 매개변수로 사용하기**
   - 점수 카드 직접 **추가 · 수정 · 삭제** 및 **빈 리스트 `[]` 안전 처리**
   - 단일 매개변수 전달, 합계 → 개수 → 평균 단계별 계산, 원본 공유 변경 주의 예제
6. **STEP 06 · 딕셔너리를 매개변수로 사용하기**
   - 이름·학과·점수 직접 수정 및 **키(Key) / 값(Value) 색상 구분**
   - 키 조회 과정 강조 및 60점 기준 합격/불합격 판정 반환
7. **기말과제용 객관식 퀴즈 & 서버 자동 채점**
   - 학번·이름·학과 + 4지선다 5문항(각 20점, 총점 100점) + 칭찬 코멘트 2개
   - 정답 데이터는 서버 전용 파일(`lib/quiz-answer-key.ts`)에만 보관해 브라우저 미노출
   - 중복 제출 방지, 한국 시간(`Asia/Seoul`) 기록, 스프레드시트 수식 인젝션 방지
   - Google 스프레드시트 실제 저장 성공 시에만 제출 완료 및 점수 표시

> 학습 모듈 내 코드 실행 화면은 실제 파이썬 인터프리터가 아닌 **브라우저 기반 동작 시뮬레이션**입니다.  
> 마지막 퀴즈의 채점은 **Next.js 서버 API(`app/api/submit/route.ts`)**에서 실제 수행됩니다.

---

## 기술 스택

- **Framework**: Next.js 16 (App Router, TypeScript)
- **UI / Styling**: React 19, Tailwind CSS v4
- **Backend / Storage**: Next.js Route Handler + Google Apps Script (`doPost`) + Google Sheets

---

## 프로젝트 구조

```text
function-lab/
├─ app/
│  ├─ api/submit/route.ts     # 서버 자동 채점 + Google Apps Script 전송 API
│  ├─ globals.css             # Tailwind 설정 및 애니메이션
│  ├─ layout.tsx              # 루트 레이아웃 및 메타데이터
│  └─ page.tsx                # 메인 페이지
├─ components/
│  ├─ modules/                # STEP 01 ~ STEP 06 인터랙티브 학습 모듈
│  ├─ CheatSheet.tsx          # 핵심 정리 카드
│  ├─ CodeBlock.tsx           # 파이썬 구문 강조 코드 뷰어
│  ├─ FunctionLabApp.tsx      # 전체 학습 진도/점수 상태 관리
│  ├─ Header.tsx              # 상단 내비게이션 및 진도 바
│  ├─ HeroSection.tsx         # 히어로 및 미니 함수 머신
│  ├─ ModuleShell.tsx         # 모듈 공통 프레임 (시뮬레이션 안내 배지 포함)
│  ├─ QuizSection.tsx         # 기말과제 퀴즈 폼 및 결과 화면
│  └─ StepControls.tsx        # 실행 / 이전 / 다음 / 초기화 컨트롤
├─ google-apps-script/
│  └─ Code.gs                 # Google Apps Script에 붙여 넣을 doPost 코드
├─ lib/
│  ├─ highlight.ts            # 파이썬 문법 하이라이터
│  ├─ quiz-answer-key.ts      # 서버 전용 정답표 (클라이언트 import 금지)
│  ├─ quiz-data.ts            # 클라이언트용 객관식 문항 (정답 미포함)
│  └─ types.ts                # 공통 타입 정의
├─ .env.local                 # 로컬 환경변수 (Git 업로드 제외됨)
└─ .gitignore                 # .env* 및 빌드 산출물 제외 설정
```

---

## 필요한 환경변수

| 변수명 | 공개 여부 | 설명 |
| --- | --- | --- |
| `SHEET_URL` | 서버 전용 | Google Apps Script 웹 앱 배포 URL (`https://script.google.com/macros/s/.../exec`) |
| `SHEET_SECRET` | 서버 전용 | Next.js 서버와 Apps Script 스크립트 속성에 동일하게 등록하는 공유 인증값 |

> **보안 주의**: 두 변수 모두 `NEXT_PUBLIC_` 접두사를 붙이지 마세요. `.gitignore`의 `.env*` 규칙으로 `.env.local`은 GitHub에 올라가지 않습니다.

---

## 로컬 실행 방법

### 1. 패키지 설치

```bash
npm install
```

### 2. 환경변수 설정

프로젝트 루트(`function-lab/`)의 `.env.local` 파일에 값을 입력합니다.

```env
SHEET_URL=https://script.google.com/macros/s/여기에_배포_URL/exec
SHEET_SECRET=여기에_긴_무작위_문자열
```

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속합니다.

### 4. 타입 검사 · 린트 · 빌드

```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## Google 스프레드시트 저장 형식 (`"응답"` 탭)

`google-apps-script/Code.gs`를 스프레드시트 Apps Script에 붙여 넣고, 프로젝트 설정의 **스크립트 속성**에 `SHEET_SECRET`을 등록한 뒤 웹 앱으로 배포합니다.

저장되는 13개 열 순서:

1. `제출 날짜` (`YYYY-MM-DD`, 한국 시간 `Asia/Seoul`)
2. `제출 시간` (`HH:mm:ss`, 한국 시간 `Asia/Seoul`)
3. `학번`
4. `이름`
5. `학과`
6. `1번 점수` (0 또는 20)
7. `2번 점수` (0 또는 20)
8. `3번 점수` (0 또는 20)
9. `4번 점수` (0 또는 20)
10. `5번 점수` (0 또는 20)
11. `총점` (0 ~ 100)
12. `칭찬 코멘트 1`
13. `칭찬 코멘트 2`

---

## Vercel 배포

1. 이 프로젝트를 GitHub 저장소에 push합니다. (`.env.local`이 제외되었는지 `git status`로 반드시 확인)
2. [Vercel](https://vercel.com)에서 **Add New → Project**로 저장소를 가져옵니다.
3. **Environment Variables**에 `SHEET_URL`과 `SHEET_SECRET`을 추가합니다.
4. **Deploy**를 클릭하고, 배포된 주소에서 실제 퀴즈 제출 테스트를 수행해 Google 시트 `"응답"` 탭에 행이 추가되는지 확인합니다.
