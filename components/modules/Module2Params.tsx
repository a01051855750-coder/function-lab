"use client";

import { useEffect, useState } from "react";
import type { ModuleId } from "@/lib/types";
import CodeBlock from "../CodeBlock";
import ModuleShell from "../ModuleShell";
import StepControls from "../StepControls";
import { ArrowRightIcon, TerminalIcon } from "../Icons";

interface Module2Props {
  completed: boolean;
  onToggleComplete: (id: ModuleId) => void;
  onMarkComplete: (id: ModuleId) => void;
}

const PRESETS = [
  { label: "3 + 5", a: 3, b: 5 },
  { label: "10 + 24", a: 10, b: 24 },
  { label: "-4 + 9", a: -4, b: 9 },
];

export default function Module2Params({
  completed,
  onToggleComplete,
  onMarkComplete,
}: Module2Props) {
  const [a, setA] = useState(3);
  const [b, setB] = useState(5);
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const sum = a + b;

  const code = `def add(a, b):
    return a + b

result = add(${a}, ${b})
print(result)`;

  const steps = [
    {
      lines: [1],
      badges: { 1: { text: "빈 칸 준비", tone: "sky" as const } },
      title: "1단계 · 매개변수(Parameter): 값을 받을 자리 a, b 준비",
      description:
        "함수 정의 안의 a와 b는 호출할 때 외부에서 숫자가 들어오기를 기다리는 빈 칸(매개변수)입니다.",
    },
    {
      lines: [4],
      badges: { 4: { text: `인수 ${a}, ${b} 전달`, tone: "indigo" as const } },
      title: "2단계 · 인수(Argument)가 매개변수 칸으로 이동!",
      description: `호출할 때 넣은 첫 번째 인수 ${a}는 화살표를 따라 매개변수 a 칸으로, 두 번째 인수 ${b}는 매개변수 b 칸으로 순서대로 들어갑니다.`,
    },
    {
      lines: [2],
      badges: { 2: { text: `${a} + ${b} = ${sum}`, tone: "sky" as const } },
      title: "3단계 · 함수 내부 계산 실행",
      description: `매개변수에 담긴 값을 꺼내 ${a} + ${b}를 계산하면 ${sum}이 됩니다.`,
    },
    {
      lines: [2, 4, 5],
      badges: {
        2: { text: `return ${sum}`, tone: "emerald" as const },
        5: { text: `출력: ${sum}`, tone: "emerald" as const },
      },
      title: "4단계 · 반환값 전달 및 결과 출력!",
      description: `계산된 결과 ${sum}이 호출했던 자리(add(${a}, ${b}))로 돌아와 result 변수에 저장되고, print(result)로 화면에 출력됩니다.`,
    },
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1600);
    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  useEffect(() => {
    if (step === steps.length - 1) {
      onMarkComplete("params");
    }
  }, [step, onMarkComplete, steps.length]);

  const current = steps[step];

  return (
    <ModuleShell
      id="module-params"
      moduleId="params"
      stepLabel="STEP 03 · PARAMETERS & ARGUMENTS"
      title="매개변수와 인수"
      subtitle="두 숫자를 직접 바꿔보고 [실행]을 눌러 보세요! 호출할 때 건네준 인수(Argument)가 화살표를 타고 매개변수(Parameter) 칸에 들어가 add(a, b)로 계산됩니다."
      keyRule="정의할 때의 변수 이름(a, b)은 '매개변수', 호출할 때 넣는 실제 값들은 '인수(전달인자)'이며 작성한 순서대로 1:1 짝지어집니다."
      accent="sky"
      completed={completed}
      onToggleComplete={onToggleComplete}
    >
      {/* Direct Number Control Strip */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-sky-50/60 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-sky-900">빠른 예시:</span>
          {PRESETS.map((preset) => {
            const active = preset.a === a && preset.b === b;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setA(preset.a);
                  setB(preset.b);
                  setStep(1);
                }}
                className={`rounded-xl px-3 py-1.5 font-mono text-xs font-bold transition ${
                  active
                    ? "bg-sky-600 text-white shadow-xs"
                    : "border border-sky-200 bg-white text-sky-800 hover:bg-sky-100"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <label htmlFor="param-a" className="font-bold text-indigo-700">
              첫 번째 인수 (a)
            </label>
            <input
              id="param-a"
              type="number"
              min={-999}
              max={999}
              value={a}
              onChange={(e) => {
                const v = Number(e.target.value);
                setA(Number.isNaN(v) ? 0 : Math.max(-999, Math.min(999, v)));
              }}
              className="w-16 rounded-lg border border-sky-200 bg-white px-2 py-1 text-center font-mono text-sm font-extrabold text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <label htmlFor="param-b" className="font-bold text-indigo-700">
              두 번째 인수 (b)
            </label>
            <input
              id="param-b"
              type="number"
              min={-999}
              max={999}
              value={b}
              onChange={(e) => {
                const v = Number(e.target.value);
                setB(Number.isNaN(v) ? 0 : Math.max(-999, Math.min(999, v)));
              }}
              className="w-16 rounded-lg border border-sky-200 bg-white px-2 py-1 text-center font-mono text-sm font-extrabold text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Code Column */}
        <div className="flex min-w-0 flex-col gap-3 lg:col-span-5">
          <CodeBlock
            title="03_add_params.py"
            code={code}
            activeLines={current.lines}
            lineBadges={current.badges}
            accent="sky"
          />

          {/* Term Comparison */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-bold text-sky-700">
                매개변수 (Parameter)
              </p>
              <p className="mt-0.5 font-mono text-xs font-extrabold text-slate-900">
                a, b
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                값을 받아두는 빈 칸 이름
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-bold text-indigo-700">
                인수 (Argument)
              </p>
              <p className="mt-0.5 font-mono text-xs font-extrabold text-slate-900">
                {a}, {b}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                실제로 건네주는 숫자 값
              </p>
            </div>
          </div>

          {/* Simulation Console */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] px-4 py-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
                <TerminalIcon className="h-3.5 w-3.5 text-emerald-400" />
                실행 결과 (콘솔)
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                result
              </span>
            </div>
            <p className="mt-2 font-mono text-sm font-bold text-emerald-300">
              {step >= 3 ? `> ${sum}` : "> (실행을 완료하면 결과가 출력됩니다)"}
            </p>
          </div>
        </div>

        {/* Visual Animated Argument -> Parameter Stage */}
        <div className="lg:col-span-7">
          <div className="stage-grid flex h-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
            <div className="space-y-4">
              {/* Lane Diagram */}
              <div className="grid items-center gap-3 sm:grid-cols-[1fr_minmax(76px,0.55fr)_1.2fr]">
                {/* Caller Arguments */}
                <div className="rounded-2xl border-2 border-indigo-200 bg-white p-3.5 shadow-xs">
                  <p className="text-[11px] font-extrabold text-indigo-700">
                    호출부 · add({a}, {b})
                  </p>
                  <div className="mt-2.5 space-y-2.5">
                    <div
                      className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 font-mono text-xs font-bold transition-all duration-300 ${
                        step === 1
                          ? "translate-x-1 border-indigo-500 bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                          : "border-indigo-100 bg-indigo-50/70 text-indigo-900"
                      }`}
                    >
                      <span
                        className={`font-sans text-[10px] ${
                          step === 1 ? "text-indigo-200" : "text-slate-500"
                        }`}
                      >
                        1번째 인수
                      </span>
                      <span className="text-sm font-extrabold">{a}</span>
                    </div>
                    <div
                      className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 font-mono text-xs font-bold transition-all duration-300 ${
                        step === 1
                          ? "translate-x-1 border-indigo-500 bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                          : "border-indigo-100 bg-indigo-50/70 text-indigo-900"
                      }`}
                    >
                      <span
                        className={`font-sans text-[10px] ${
                          step === 1 ? "text-indigo-200" : "text-slate-500"
                        }`}
                      >
                        2번째 인수
                      </span>
                      <span className="text-sm font-extrabold">{b}</span>
                    </div>
                  </div>
                </div>

                {/* Animated Arrows & Traveling Value Pills */}
                <div className="flex flex-col justify-center gap-6 py-2">
                  <div className="relative flex h-6 items-center">
                    <div
                      className={`h-1 w-full rounded-full transition-colors ${
                        step >= 1 ? "bg-sky-400" : "bg-slate-200"
                      }`}
                    />
                    {step === 1 ? (
                      <span
                        key={`a-${a}-${step}`}
                        className="animate-travel-x absolute top-1/2 z-10 flex h-6 min-w-[28px] items-center justify-center rounded-full bg-indigo-600 px-1.5 font-mono text-[11px] font-extrabold text-white shadow"
                      >
                        {a}
                      </span>
                    ) : null}
                    <ArrowRightIcon
                      className={`h-5 w-5 shrink-0 ${
                        step === 1
                          ? "animate-arrow-pulse text-sky-600"
                          : step >= 1
                            ? "text-sky-500"
                            : "text-slate-300"
                      }`}
                    />
                  </div>
                  <div className="relative flex h-6 items-center">
                    <div
                      className={`h-1 w-full rounded-full transition-colors ${
                        step >= 1 ? "bg-sky-400" : "bg-slate-200"
                      }`}
                    />
                    {step === 1 ? (
                      <span
                        key={`b-${b}-${step}`}
                        className="animate-travel-x absolute top-1/2 z-10 flex h-6 min-w-[28px] items-center justify-center rounded-full bg-indigo-600 px-1.5 font-mono text-[11px] font-extrabold text-white shadow"
                      >
                        {b}
                      </span>
                    ) : null}
                    <ArrowRightIcon
                      className={`h-5 w-5 shrink-0 ${
                        step === 1
                          ? "animate-arrow-pulse text-sky-600"
                          : step >= 1
                            ? "text-sky-500"
                            : "text-slate-300"
                      }`}
                    />
                  </div>
                </div>

                {/* Parameter Slots */}
                <div
                  className={`rounded-2xl border-2 p-3.5 transition-all duration-300 ${
                    step === 2
                      ? "border-sky-500 bg-white shadow-lg shadow-sky-500/15"
                      : "border-sky-200 bg-white shadow-xs"
                  }`}
                >
                  <p className="font-mono text-[11px] font-extrabold text-sky-700">
                    def add(a, b)
                  </p>
                  <div className="mt-2.5 space-y-2.5">
                    <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-2">
                      <span className="font-mono text-xs font-bold text-sky-900">
                        a
                      </span>
                      <span
                        className={`rounded-lg px-2.5 py-0.5 font-mono text-sm font-extrabold transition ${
                          step >= 1
                            ? "animate-pop-in bg-sky-600 text-white"
                            : "border border-dashed border-sky-300 bg-white text-xs text-sky-300"
                        }`}
                      >
                        {step >= 1 ? a : "빈 칸"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-2">
                      <span className="font-mono text-xs font-bold text-sky-900">
                        b
                      </span>
                      <span
                        className={`rounded-lg px-2.5 py-0.5 font-mono text-sm font-extrabold transition ${
                          step >= 1
                            ? "animate-pop-in bg-sky-600 text-white"
                            : "border border-dashed border-sky-300 bg-white text-xs text-sky-300"
                        }`}
                      >
                        {step >= 1 ? b : "빈 칸"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Internal Calculation Box */}
              <div
                className={`rounded-2xl border-2 p-4 transition-all duration-300 ${
                  step === 2
                    ? "border-indigo-500 bg-indigo-50/90 shadow-md shadow-indigo-500/10"
                    : step >= 3
                      ? "border-emerald-300 bg-emerald-50/70"
                      : "border-dashed border-slate-300 bg-white/70"
                }`}
              >
                <p className="text-[11px] font-bold text-slate-500">
                  함수 내부 계산 과정 (a + b)
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="font-mono text-lg font-extrabold text-slate-800">
                    <span className={step >= 1 ? "text-sky-700" : "text-slate-400"}>
                      {step >= 1 ? a : "a"}
                    </span>
                    <span className="mx-2 text-slate-400">+</span>
                    <span className={step >= 1 ? "text-sky-700" : "text-slate-400"}>
                      {step >= 1 ? b : "b"}
                    </span>
                    <span className="mx-2 text-slate-400">=</span>
                    <span className={step >= 2 ? "text-emerald-600" : "text-slate-300"}>
                      {step >= 2 ? sum : "?"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-700">
                      반환값 (result)
                    </span>
                    <span
                      className={`rounded-xl px-3.5 py-1.5 font-mono text-base font-extrabold transition ${
                        step >= 3
                          ? "animate-pop-in bg-emerald-600 text-white shadow-md shadow-emerald-500/25"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {step >= 3 ? sum : "?"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-3 text-center text-[11px] font-medium text-slate-500">
              주의: 매개변수가 2개(a, b)인데 인수를 1개만 넘기면{" "}
              <code className="rounded bg-rose-100 px-1 py-0.5 font-mono font-semibold text-rose-700">
                TypeError
              </code>
              가 발생합니다!
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <StepControls
          step={step}
          totalSteps={steps.length}
          isPlaying={isPlaying}
          stepTitle={current.title}
          stepDescription={current.description}
          accent="sky"
          onPrev={() => {
            setIsPlaying(false);
            setStep((s) => Math.max(0, s - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            setStep((s) => Math.min(steps.length - 1, s + 1));
          }}
          onTogglePlay={() => {
            if (step === steps.length - 1) setStep(0);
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
