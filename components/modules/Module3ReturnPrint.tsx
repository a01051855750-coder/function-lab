"use client";

import { useEffect, useState } from "react";
import type { ModuleId } from "@/lib/types";
import CodeBlock from "../CodeBlock";
import ModuleShell from "../ModuleShell";
import StepControls from "../StepControls";
import {
  AlertTriangleIcon,
  ArrowDownIcon,
  CheckCircleIcon,
  TerminalIcon,
} from "../Icons";

interface Module3Props {
  completed: boolean;
  onToggleComplete: (id: ModuleId) => void;
  onMarkComplete: (id: ModuleId) => void;
}

const STEPS = [
  {
    lines: [4],
    title: "1단계 · 두 함수를 똑같이 호출해 result 변수에 저장 시도",
    description:
      "두 함수는 똑같은 계산(a + b)을 합니다. 다른 점은 단 하나, print()로 화면에 출력하느냐 return으로 값을 돌려주느냐입니다!",
  },
  {
    lines: [2],
    title: "2단계 · 화면 출력(print) vs 값 반환(return)",
    description:
      "왼쪽의 print(a + b)는 콘솔 화면에 글자로 보여주기만 하고 끝나요. 오른쪽의 return a + b는 계산 결과를 함수 바깥으로 돌려보냅니다.",
  },
  {
    lines: [4],
    title: "3단계 · result 변수에 저장된 값 비교!",
    description:
      "return이 없는 왼쪽 함수는 빈 손(None)을 돌려주어 result = None이 됩니다. 오른쪽 함수는 계산된 숫자가 result에 똑바로 저장됩니다!",
  },
  {
    lines: [5],
    title: "4단계 · 저장된 result로 다음 계산(result + 10)을 해보면?",
    description:
      "None에는 숫자 10을 더할 수 없어서 왼쪽 코드는 TypeError로 멈춥니다. 오른쪽 코드는 저장된 값을 꺼내 정상적으로 10을 더합니다!",
  },
];

export default function Module3ReturnPrint({
  completed,
  onToggleComplete,
  onMarkComplete,
}: Module3Props) {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [mode, setMode] = useState<"compare" | "print" | "return">("compare");
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const sum = a + b;
  const finalResult = sum + 10;

  const printCode = `def add_print(a, b):
    print(a + b)

result = add_print(${a}, ${b})
print(result + 10)`;

  const returnCode = `def add_return(a, b):
    return a + b

result = add_return(${a}, ${b})
print(result + 10)`;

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
    }, 1850);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    if (step === STEPS.length - 1) {
      onMarkComplete("return-print");
    }
  }, [step, onMarkComplete]);

  const current = STEPS[step];

  return (
    <ModuleShell
      id="module-return-print"
      moduleId="return-print"
      stepLabel="STEP 04 · RETURN VS PRINT"
      title="return과 print의 차이"
      subtitle="똑같은 덧셈(a + b)을 print로 처리한 함수와 return으로 처리한 함수를 나란히 비교해 보세요. 화면에 보여주는 것과 변수에 값을 저장하는 것은 완전히 다릅니다!"
      keyRule="print = 화면에 소리쳐서 보여주기(변수에는 None 저장) · return = 결과값을 손에 쥐여주기(변수에 저장해 다음 계산에 재사용 가능)!"
      accent="emerald"
      completed={completed}
      onToggleComplete={onToggleComplete}
    >
      {/* Controls & Mode Switcher */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 px-4 py-3">
        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1">
          {[
            { id: "compare" as const, label: "나란히 비교" },
            { id: "print" as const, label: "print만" },
            { id: "return" as const, label: "return만" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                mode === tab.id
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <label htmlFor="rp-a" className="font-bold text-slate-700">
              a
            </label>
            <input
              id="rp-a"
              type="number"
              min={-99}
              max={99}
              value={a}
              onChange={(e) => {
                const v = Number(e.target.value);
                setA(Number.isNaN(v) ? 0 : Math.max(-99, Math.min(99, v)));
              }}
              className="w-14 rounded-lg border border-emerald-200 bg-white px-2 py-1 text-center font-mono font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <label htmlFor="rp-b" className="font-bold text-slate-700">
              b
            </label>
            <input
              id="rp-b"
              type="number"
              min={-99}
              max={99}
              value={b}
              onChange={(e) => {
                const v = Number(e.target.value);
                setB(Number.isNaN(v) ? 0 : Math.max(-99, Math.min(99, v)));
              }}
              className="w-14 rounded-lg border border-emerald-200 bg-white px-2 py-1 text-center font-mono font-bold text-slate-900 outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison Grid */}
      <div
        className={`grid gap-5 ${
          mode === "compare" ? "lg:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {/* LEFT: print() version */}
        {mode === "compare" || mode === "print" ? (
          <div className="flex min-w-0 flex-col gap-3 rounded-3xl border-2 border-amber-200/80 bg-amber-50/40 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
                print() 버전 · 화면에만 출력
              </span>
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                result = None
              </span>
            </div>

            <CodeBlock
              title="with_print.py"
              code={printCode}
              activeLines={current.lines}
              accent="amber"
              compact
            />

            <div className="stage-grid rounded-2xl border border-amber-200/70 bg-white/90 p-4">
              <div className="flex flex-col items-center gap-2">
                <div className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center font-mono text-xs font-bold text-slate-700">
                  동일한 계산:{" "}
                  <span className="text-slate-900">
                    {a} + {b} = {sum}
                  </span>
                </div>

                <div className="grid w-full grid-cols-2 gap-3">
                  {/* Console Pipe */}
                  <div className="flex flex-col items-center">
                    <ArrowDownIcon
                      className={`h-5 w-5 transition ${
                        step >= 1 ? "text-amber-500" : "text-slate-300"
                      }`}
                    />
                    <div
                      className={`mt-1 w-full rounded-xl border p-2.5 text-center transition ${
                        step >= 1
                          ? "border-amber-400 bg-amber-500/10"
                          : "border-dashed border-slate-200 bg-slate-50"
                      }`}
                    >
                      <p className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800">
                        <TerminalIcon className="h-3 w-3" />
                        콘솔 화면 출력
                      </p>
                      <p className="mt-1 font-mono text-sm font-extrabold text-amber-700">
                        {step >= 1 ? sum : "—"}
                      </p>
                    </div>
                  </div>

                  {/* Variable Box */}
                  <div className="flex flex-col items-center">
                    <ArrowDownIcon
                      className={`h-5 w-5 transition ${
                        step >= 2 ? "text-rose-500" : "text-slate-300"
                      }`}
                    />
                    <div
                      className={`mt-1 w-full rounded-xl border p-2.5 text-center transition ${
                        step >= 2
                          ? "border-rose-400 bg-rose-50"
                          : "border-dashed border-slate-200 bg-slate-50"
                      }`}
                    >
                      <p className="text-[10px] font-bold text-slate-600">
                        result 변수 저장값
                      </p>
                      <p
                        className={`mt-1 font-mono text-sm font-extrabold ${
                          step >= 2 ? "text-rose-600" : "text-slate-300"
                        }`}
                      >
                        {step >= 2 ? "None" : "?"}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-1 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                    step >= 3
                      ? "border-rose-300 bg-rose-600 text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-400"
                  }`}
                >
                  {step >= 3 ? (
                    <>
                      <AlertTriangleIcon className="h-4 w-4 shrink-0" />
                      <span className="font-mono">
                        None + 10 → TypeError 발생!
                      </span>
                    </>
                  ) : (
                    <span className="font-mono">
                      print(result + 10) 대기 중...
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* RIGHT: return version */}
        {mode === "compare" || mode === "return" ? (
          <div className="flex min-w-0 flex-col gap-3 rounded-3xl border-2 border-emerald-200/80 bg-emerald-50/40 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                return 버전 · 값 돌려주기
              </span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                result = {sum}
              </span>
            </div>

            <CodeBlock
              title="with_return.py"
              code={returnCode}
              activeLines={current.lines}
              accent="emerald"
              compact
            />

            <div className="stage-grid rounded-2xl border border-emerald-200/70 bg-white/90 p-4">
              <div className="flex flex-col items-center gap-2">
                <div className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center font-mono text-xs font-bold text-slate-700">
                  동일한 계산:{" "}
                  <span className="text-slate-900">
                    {a} + {b} = {sum}
                  </span>
                </div>

                <div className="grid w-full grid-cols-2 gap-3">
                  {/* Console Pipe */}
                  <div className="flex flex-col items-center">
                    <ArrowDownIcon className="h-5 w-5 text-slate-300" />
                    <div className="mt-1 w-full rounded-xl border border-dashed border-slate-200 bg-slate-50 p-2.5 text-center">
                      <p className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500">
                        <TerminalIcon className="h-3 w-3" />
                        콘솔 화면 출력
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-emerald-600">
                        {step >= 3 ? finalResult : "—"}
                      </p>
                    </div>
                  </div>

                  {/* Variable Box */}
                  <div className="flex flex-col items-center">
                    <ArrowDownIcon
                      className={`h-5 w-5 transition ${
                        step >= 1 ? "text-emerald-500" : "text-slate-300"
                      }`}
                    />
                    <div
                      className={`mt-1 w-full rounded-xl border p-2.5 text-center transition ${
                        step >= 2
                          ? "border-emerald-400 bg-emerald-50 shadow-xs"
                          : "border-dashed border-slate-200 bg-slate-50"
                      }`}
                    >
                      <p className="text-[10px] font-bold text-emerald-800">
                        result 변수 저장값
                      </p>
                      <p
                        className={`mt-1 font-mono text-sm font-extrabold ${
                          step >= 2 ? "text-emerald-700" : "text-slate-300"
                        }`}
                      >
                        {step >= 2 ? sum : "?"}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-1 flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                    step >= 3
                      ? "border-emerald-400 bg-emerald-600 text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-400"
                  }`}
                >
                  {step >= 3 ? (
                    <>
                      <CheckCircleIcon className="h-4 w-4 shrink-0" />
                      <span className="font-mono">
                        {sum} + 10 → {finalResult} 정상 출력!
                      </span>
                    </>
                  ) : (
                    <span className="font-mono">
                      print(result + 10) 대기 중...
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Summary Execution Result Strip */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-[#0F172A] px-4 py-3 font-mono text-xs">
          <p className="text-[10px] font-bold text-amber-300">
            실행 결과 · print() 버전
          </p>
          <p className="mt-1 text-amber-200">
            {step >= 1 ? `> ${sum}` : "> (아직 실행 전)"}
          </p>
          {step >= 3 ? (
            <p className="mt-0.5 text-rose-400">
              TypeError: unsupported operand type(s) for +: &apos;NoneType&apos; and &apos;int&apos;
            </p>
          ) : null}
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#0F172A] px-4 py-3 font-mono text-xs">
          <p className="text-[10px] font-bold text-emerald-300">
            실행 결과 · return 버전
          </p>
          <p className="mt-1 text-emerald-300">
            {step >= 3
              ? `> ${finalResult}  (result = ${sum})`
              : step >= 2
                ? `> (result에 ${sum} 저장됨, 아직 화면 출력 전)`
                : "> (아직 실행 전)"}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <StepControls
          step={step}
          totalSteps={STEPS.length}
          isPlaying={isPlaying}
          stepTitle={current.title}
          stepDescription={current.description}
          accent="emerald"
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
