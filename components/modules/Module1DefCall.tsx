"use client";

import { useEffect, useState } from "react";
import type { ModuleId } from "@/lib/types";
import CodeBlock from "../CodeBlock";
import ModuleShell from "../ModuleShell";
import StepControls from "../StepControls";
import { BoxIcon, TerminalIcon } from "../Icons";

interface Module1Props {
  completed: boolean;
  onToggleComplete: (id: ModuleId) => void;
  onMarkComplete: (id: ModuleId) => void;
}

const CODE = `def say_hello():
    print("안녕하세요!")
    print("파이썬 함수입니다.")

print("--- 1번째 호출 ---")
say_hello()
print("--- 2번째 호출 ---")
say_hello()`;

const SYNTAX_PARTS = [
  {
    id: "def",
    token: "def",
    label: "def 키워드",
    meaning: "'define(정의하다)'의 줄임말이에요. 파이썬에게 \"지금부터 새로운 함수를 만들 거야!\"라고 알려줍니다.",
    color: "violet",
  },
  {
    id: "name",
    token: "say_hello",
    label: "함수 이름",
    meaning: "나중에 이 함수를 불러서 쓸 때 사용할 이름표예요. 하는 일이 잘 드러나도록 짓는 게 좋아요.",
    color: "indigo",
  },
  {
    id: "parens",
    token: "()",
    label: "괄호 ( )",
    meaning: "함수에 전달할 재료(매개변수)가 들어가는 자리예요. 재료가 없어도 빈 괄호 ()는 꼭 써야 합니다!",
    color: "sky",
  },
  {
    id: "colon",
    token: ":",
    label: "콜론 :",
    meaning: "문장 끝에 붙여 \"여기서부터 함수 안의 실제 코드가 시작돼!\"라는 신호를 줍니다.",
    color: "amber",
  },
  {
    id: "indent",
    token: "    ",
    label: "들여쓰기 (4칸)",
    meaning: "앞으로 4칸 띄어 쓴 줄만 함수에 포함돼요. 들여쓰기가 끝나면 함수 정의도 함께 끝납니다.",
    color: "emerald",
  },
] as const;

const PART_STYLE_ACTIVE: Record<string, string> = {
  violet: "bg-violet-600 text-white border-violet-600 shadow-sm",
  indigo: "bg-indigo-600 text-white border-indigo-600 shadow-sm",
  sky: "bg-sky-600 text-white border-sky-600 shadow-sm",
  amber: "bg-amber-500 text-slate-950 border-amber-500 shadow-sm",
  emerald: "bg-emerald-600 text-white border-emerald-600 shadow-sm",
};

const STEPS = [
  {
    lines: [1, 2, 3],
    badge: { 1: { text: "설계도 저장", tone: "indigo" as const } },
    title: "1단계 · 함수 정의(def): 설계도를 메모리에 보관만 합니다",
    description:
      "def say_hello(): 블록을 만나면 파이썬은 안쪽 코드를 실행하지 않고 'say_hello'라는 이름표만 붙여 메모리에 저장해 둡니다. 아직 화면에는 아무것도 출력되지 않아요!",
    blueprintSaved: true,
    callActive: false,
    callCount: 0,
    activeBodyLine: null as number | null,
    console: [] as string[],
  },
  {
    lines: [5],
    badge: { 5: { text: "일반 실행", tone: "sky" as const } },
    title: "2단계 · 메인 코드 실행: 첫 번째 print()",
    description:
      "함수 정의 부분을 건너뛰고 들여쓰기 없는 5번 줄부터 실행합니다. 콘솔에 '--- 1번째 호출 ---'이 출력됩니다.",
    blueprintSaved: true,
    callActive: false,
    callCount: 0,
    activeBodyLine: null,
    console: ["--- 1번째 호출 ---"],
  },
  {
    lines: [6],
    badge: { 6: { text: "1번째 호출!", tone: "emerald" as const } },
    title: "3단계 · 함수 호출: say_hello() 실행 신호!",
    description:
      "함수 이름 뒤에 괄호 ()를 붙여 부르면 메모리에 저장해 둔 say_hello 설계도로 점프합니다.",
    blueprintSaved: true,
    callActive: true,
    callCount: 1,
    activeBodyLine: null,
    console: ["--- 1번째 호출 ---"],
  },
  {
    lines: [2],
    badge: { 2: { text: "내부 실행 1", tone: "emerald" as const } },
    title: "4단계 · 함수 내부 첫 번째 줄 실행",
    description:
      "들여쓰기된 첫 번째 줄 print(\"안녕하세요!\")가 실행되어 콘솔에 출력됩니다.",
    blueprintSaved: true,
    callActive: true,
    callCount: 1,
    activeBodyLine: 1,
    console: ["--- 1번째 호출 ---", "안녕하세요!"],
  },
  {
    lines: [3],
    badge: { 3: { text: "내부 실행 2", tone: "emerald" as const } },
    title: "5단계 · 함수 내부 두 번째 줄 실행",
    description:
      "다음 줄 print(\"파이썬 함수입니다.\")까지 실행하면 함수가 끝나고 호출했던 6번 줄 아래로 돌아옵니다.",
    blueprintSaved: true,
    callActive: true,
    callCount: 1,
    activeBodyLine: 2,
    console: ["--- 1번째 호출 ---", "안녕하세요!", "파이썬 함수입니다."],
  },
  {
    lines: [7],
    badge: { 7: { text: "복귀 후 계속", tone: "sky" as const } },
    title: "6단계 · 호출한 자리로 돌아와 다음 줄 실행",
    description:
      "7번 줄로 자연스럽게 돌아와 '--- 2번째 호출 ---'이 출력됩니다.",
    blueprintSaved: true,
    callActive: false,
    callCount: 1,
    activeBodyLine: null,
    console: [
      "--- 1번째 호출 ---",
      "안녕하세요!",
      "파이썬 함수입니다.",
      "--- 2번째 호출 ---",
    ],
  },
  {
    lines: [8, 2, 3],
    badge: { 8: { text: "재사용!", tone: "emerald" as const } },
    title: "7단계 · 2번째 호출: 같은 설계도를 그대로 재사용!",
    description:
      "say_hello()만 다시 부르면 같은 코드가 한 번 더 실행됩니다. 한 번 만들어 두면 몇 번이든 꺼내 쓸 수 있어요!",
    blueprintSaved: true,
    callActive: true,
    callCount: 2,
    activeBodyLine: 2,
    console: [
      "--- 1번째 호출 ---",
      "안녕하세요!",
      "파이썬 함수입니다.",
      "--- 2번째 호출 ---",
      "안녕하세요!",
      "파이썬 함수입니다.",
    ],
  },
];

export default function Module1DefCall({
  completed,
  onToggleComplete,
  onMarkComplete,
}: Module1Props) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedPart, setSelectedPart] =
    useState<(typeof SYNTAX_PARTS)[number]["id"]>("def");

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= STEPS.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1550);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    if (step === STEPS.length - 1) {
      onMarkComplete("def-call");
    }
  }, [step, onMarkComplete]);

  const current = STEPS[step];
  const activeSyntax =
    SYNTAX_PARTS.find((p) => p.id === selectedPart) ?? SYNTAX_PARTS[0];

  return (
    <ModuleShell
      id="module-def-call"
      moduleId="def-call"
      stepLabel="STEP 02 · DEFINITION & CALL"
      title="함수 정의와 호출"
      subtitle="함수를 만드는 것(정의)과 실제로 실행하는 것(호출)은 완전히 다른 순간입니다. 각 문법 조각을 직접 클릭해서 뜻을 확인하고 실행 순서를 따라가 보세요."
      keyRule="def로 함수를 정의만 하면 아무 일도 일어나지 않습니다. 반드시 함수이름()으로 호출해야 들여쓰기된 코드가 실행됩니다."
      accent="indigo"
      completed={completed}
      onToggleComplete={onToggleComplete}
    >
      {/* Interactive 5-Part Syntax Anatomy Bar */}
      <div className="mb-5 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-indigo-900">
            함수 문법 5조각 해부하기 (각 요소를 클릭해 보세요!)
          </p>
          <span className="text-[11px] font-medium text-indigo-700/80">
            정의(만들기) vs 호출(실행하기)
          </span>
        </div>

        {/* Clickable Syntax Line */}
        <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-800 bg-[#0F172A] px-4 py-3.5 font-mono text-sm sm:text-base">
          <div className="flex min-w-max flex-col gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSelectedPart("def")}
                className={`rounded-lg border px-2 py-1 font-bold transition ${
                  selectedPart === "def"
                    ? PART_STYLE_ACTIVE.violet
                    : "border-violet-400/40 bg-violet-500/15 text-violet-300 hover:bg-violet-500/25"
                }`}
              >
                def
              </button>
              <button
                type="button"
                onClick={() => setSelectedPart("name")}
                className={`rounded-lg border px-2 py-1 font-bold transition ${
                  selectedPart === "name"
                    ? PART_STYLE_ACTIVE.indigo
                    : "border-indigo-400/40 bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25"
                }`}
              >
                say_hello
              </button>
              <button
                type="button"
                onClick={() => setSelectedPart("parens")}
                className={`rounded-lg border px-2 py-1 font-bold transition ${
                  selectedPart === "parens"
                    ? PART_STYLE_ACTIVE.sky
                    : "border-sky-400/40 bg-sky-500/15 text-sky-300 hover:bg-sky-500/25"
                }`}
              >
                ()
              </button>
              <button
                type="button"
                onClick={() => setSelectedPart("colon")}
                className={`rounded-lg border px-2 py-1 font-bold transition ${
                  selectedPart === "colon"
                    ? PART_STYLE_ACTIVE.amber
                    : "border-amber-400/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                }`}
              >
                :
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedPart("indent")}
                className={`rounded-lg border px-2 py-1 text-xs font-bold transition ${
                  selectedPart === "indent"
                    ? PART_STYLE_ACTIVE.emerald
                    : "border-dashed border-emerald-400/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                }`}
              >
                ···· (4칸)
              </button>
              <span className="text-slate-200">
                print(&quot;안녕하세요!&quot;)
              </span>
            </div>
          </div>
        </div>

        {/* Selected Syntax Explanation */}
        <div
          key={activeSyntax.id}
          className="animate-fade-up mt-3 flex flex-col gap-1 rounded-xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row sm:items-center sm:gap-3"
        >
          <span className="w-fit shrink-0 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
            {activeSyntax.label}
          </span>
          <p className="text-xs leading-relaxed font-medium text-slate-700 sm:text-sm">
            {activeSyntax.meaning}
          </p>
        </div>

        {/* Quick Def vs Call side-by-side strip */}
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-xl border border-indigo-200 bg-white px-3.5 py-2.5 text-xs">
            <p className="font-extrabold text-indigo-700">
              함수 정의 (Definition)
            </p>
            <p className="mt-0.5 text-slate-600">
              레시피를 공책에 적어두는 단계.{" "}
              <code className="rounded bg-indigo-50 px-1 font-mono font-bold text-indigo-700">
                def say_hello():
              </code>{" "}
              만 적으면 아직 실행되지 않아요.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-xs">
            <p className="font-extrabold text-emerald-700">
              함수 호출 (Call)
            </p>
            <p className="mt-0.5 text-slate-600">
              레시피대로 실제로 요리하는 단계.{" "}
              <code className="rounded bg-emerald-50 px-1 font-mono font-bold text-emerald-700">
                say_hello()
              </code>{" "}
              처럼 이름 뒤에 괄호를 붙여 실행해요.
            </p>
          </div>
        </div>
      </div>

      {/* Main Split: Code + Memory & Console */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <CodeBlock
            title="02_def_and_call.py"
            code={CODE}
            activeLines={current.lines}
            lineBadges={current.badge}
            accent="indigo"
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-6">
          <div className="stage-grid rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {/* Memory Blueprint Box */}
              <div
                className={`rounded-2xl border-2 p-4 transition-all duration-300 ${
                  current.callActive
                    ? "scale-[1.02] border-indigo-500 bg-white shadow-lg shadow-indigo-500/15"
                    : "border-indigo-200 bg-white shadow-sm"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                    <BoxIcon className="h-4 w-4" />
                    메모리 (함수 보관함)
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      current.callActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-indigo-100 text-indigo-700"
                    }`}
                  >
                    {current.callActive ? "실행 중!" : "대기 중"}
                  </span>
                </div>

                <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 font-mono text-xs">
                  <p className="font-bold text-indigo-800">say_hello()</p>
                  <div className="mt-2 space-y-1 text-[11px] text-slate-600">
                    <p
                      className={`rounded px-1.5 py-0.5 transition ${
                        current.activeBodyLine === 1
                          ? "bg-indigo-600 font-semibold text-white"
                          : "bg-white/80"
                      }`}
                    >
                      1. print(&quot;안녕하세요!&quot;)
                    </p>
                    <p
                      className={`rounded px-1.5 py-0.5 transition ${
                        current.activeBodyLine === 2
                          ? "bg-indigo-600 font-semibold text-white"
                          : "bg-white/80"
                      }`}
                    >
                      2. print(&quot;파이썬 함수입니다.&quot;)
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>누적 호출 횟수</span>
                  <span className="rounded-lg bg-slate-900 px-2 py-0.5 font-mono font-bold text-white tabular-nums">
                    {current.callCount}회
                  </span>
                </div>
              </div>

              {/* Console Output Box */}
              <div className="flex flex-col rounded-2xl border border-slate-800 bg-[#0F172A] p-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
                    <TerminalIcon className="h-4 w-4 text-emerald-400" />
                    실행 결과 (콘솔)
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    output
                  </span>
                </div>

                <div className="mt-2.5 flex-1 space-y-1 font-mono text-xs">
                  {current.console.length === 0 ? (
                    <p className="py-5 text-center text-slate-500">
                      아직 출력된 내용이 없어요
                      <br />
                      <span className="text-[11px] text-slate-600">
                        (정의만 했기 때문!)
                      </span>
                    </p>
                  ) : (
                    current.console.map((line, i) => (
                      <div
                        key={`${i}-${line}`}
                        className="animate-fade-up flex items-center gap-2 text-emerald-300"
                      >
                        <span className="select-none text-slate-600">&gt;</span>
                        <span
                          className={
                            line.startsWith("---")
                              ? "text-sky-300"
                              : "text-emerald-300"
                          }
                        >
                          {line}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Execution Controls */}
      <div className="mt-5">
        <StepControls
          step={step}
          totalSteps={STEPS.length}
          isPlaying={isPlaying}
          stepTitle={current.title}
          stepDescription={current.description}
          accent="indigo"
          onPrev={() => {
            setIsPlaying(false);
            setStep((s) => Math.max(0, s - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            setStep((s) => Math.min(STEPS.length - 1, s + 1));
          }}
          onTogglePlay={() => {
            if (step === STEPS.length - 1) setStep(0);
            setIsPlaying((p) => !p);
          }}
          onReset={() => {
            setIsPlaying(false);
            setStep(0);
          }}
          onSelectStep={(idx) => {
            setIsPlaying(false);
            setStep(idx);
          }}
        />
      </div>
    </ModuleShell>
  );
}
