"use client";

import { useEffect, useRef, useState } from "react";
import type { ModuleId } from "@/lib/types";
import CodeBlock from "../CodeBlock";
import ModuleShell from "../ModuleShell";
import { PlayIcon, RotateCcwIcon, TerminalIcon } from "../Icons";

interface Module0Props {
  completed: boolean;
  onToggleComplete: (id: ModuleId) => void;
  onMarkComplete: (id: ModuleId) => void;
}

const MACHINES = [
  {
    id: "double",
    label: "2배 기계",
    funcName: "double",
    expr: "x * 2",
    calcText: (x: number) => `${x} × 2 = ${x * 2}`,
    compute: (x: number) => x * 2,
    code: (x: number) => `def double(x):
    return x * 2

result = double(${x})
print(result)`,
  },
  {
    id: "plus10",
    label: "10 더하기 기계",
    funcName: "add_ten",
    expr: "x + 10",
    calcText: (x: number) => `${x} + 10 = ${x + 10}`,
    compute: (x: number) => x + 10,
    code: (x: number) => `def add_ten(x):
    return x + 10

result = add_ten(${x})
print(result)`,
  },
  {
    id: "square",
    label: "제곱 기계",
    funcName: "square",
    expr: "x ** 2",
    calcText: (x: number) => `${x} × ${x} = ${x * x}`,
    compute: (x: number) => x * x,
    code: (x: number) => `def square(x):
    return x ** 2

result = square(${x})
print(result)`,
  },
] as const;

type Phase = "idle" | "input" | "process" | "output";

export default function Module0Basics({
  completed,
  onToggleComplete,
  onMarkComplete,
}: Module0Props) {
  const [machineIdx, setMachineIdx] = useState(0);
  const [inputValue, setInputValue] = useState(4);
  const [phase, setPhase] = useState<Phase>("idle");
  const [animRunId, setAnimRunId] = useState(0);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const timersRef = useRef<number[]>([]);

  const machine = MACHINES[machineIdx];
  const outputValue = machine.compute(inputValue);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const handleRun = () => {
    clearTimers();
    setAnimRunId((n) => n + 1);
    setPhase("input");

    const t1 = window.setTimeout(() => setPhase("process"), 780);
    const t2 = window.setTimeout(() => {
      setPhase("output");
      setConsoleOutput((prev) => [
        ...prev.slice(-3),
        `${machine.funcName}(${inputValue})  →  ${outputValue}`,
      ]);
      onMarkComplete("basics");
    }, 1700);

    timersRef.current = [t1, t2];
  };

  const handleReset = () => {
    clearTimers();
    setPhase("idle");
    setConsoleOutput([]);
  };

  const activeLines =
    phase === "input"
      ? [4]
      : phase === "process"
        ? [1, 2]
        : phase === "output"
          ? [4, 5]
          : [];

  return (
    <ModuleShell
      id="module-basics"
      moduleId="basics"
      stepLabel="STEP 01 · BASIC CONCEPT"
      title="함수의 기본 개념"
      subtitle="함수는 재료를 넣으면(입력) 정해진 규칙대로 작업하고(처리) 결과를 내보내는(출력) '자동판매기'나 '믹서기' 같은 기계입니다."
      keyRule="입력(Input) → 처리(Process) → 출력(Output)! 이 세 단계만 기억하면 어떤 파이썬 함수든 구조를 쉽게 읽을 수 있어요."
      accent="indigo"
      completed={completed}
      onToggleComplete={onToggleComplete}
    >
      {/* Top Analogy Trio Cards */}
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-sky-200/80 bg-sky-50/70 p-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-sky-600 font-mono text-xs font-bold text-white">
              1
            </span>
            <p className="text-sm font-extrabold text-sky-900">입력 (Input)</p>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-sky-800/90">
            자판기에 넣는 동전이나 믹서기에 넣는 과일처럼, 함수에 건네주는 값입니다.
          </p>
        </div>

        <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 font-mono text-xs font-bold text-white">
              2
            </span>
            <p className="text-sm font-extrabold text-indigo-900">처리 (Process)</p>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-indigo-800/90">
            기계 내부에서 정해진 공식대로 값을 계산하거나 바꾸는 작업 단계입니다.
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 font-mono text-xs font-bold text-white">
              3
            </span>
            <p className="text-sm font-extrabold text-emerald-900">출력 (Output)</p>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-emerald-800/90">
            계산이 끝난 뒤 기계 밖으로 나오는 최종 결과값(반환값)입니다.
          </p>
        </div>
      </div>

      {/* Controls Bar for Machine & Input */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-indigo-900">기계 선택:</span>
          {MACHINES.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                clearTimers();
                setMachineIdx(idx);
                setPhase("idle");
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                machineIdx === idx
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "border border-indigo-200 bg-white text-indigo-800 hover:bg-indigo-100"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="basics-input"
            className="text-xs font-bold text-slate-700"
          >
            입력값 x:
          </label>
          <div className="inline-flex items-center rounded-xl border border-sky-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => {
                clearTimers();
                setInputValue((v) => Math.max(-20, v - 1));
                setPhase("idle");
              }}
              className="h-7 w-7 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-100"
              aria-label="입력값 1 감소"
            >
              -
            </button>
            <input
              id="basics-input"
              type="number"
              min={-20}
              max={50}
              value={inputValue}
              onChange={(e) => {
                clearTimers();
                const v = Number(e.target.value);
                setInputValue(
                  Number.isNaN(v) ? 0 : Math.max(-20, Math.min(50, v))
                );
                setPhase("idle");
              }}
              className="w-12 bg-transparent text-center font-mono text-sm font-extrabold text-slate-900 outline-none"
            />
            <button
              type="button"
              onClick={() => {
                clearTimers();
                setInputValue((v) => Math.min(50, v + 1));
                setPhase("idle");
              }}
              className="h-7 w-7 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-100"
              aria-label="입력값 1 증가"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={handleRun}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <PlayIcon className="h-3.5 w-3.5" />
            실행
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcwIcon className="h-3.5 w-3.5" />
            초기화
          </button>
        </div>
      </div>

      {/* Main Split: Code + Animated Machine Stage */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <CodeBlock
            title="01_function_machine.py"
            code={machine.code(inputValue)}
            activeLines={activeLines}
            accent={
              phase === "input"
                ? "sky"
                : phase === "process"
                  ? "indigo"
                  : phase === "output"
                    ? "emerald"
                    : "indigo"
            }
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-7">
          {/* Animated Machine Pipeline */}
          <div className="stage-grid rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-6">
            <div className="grid items-center gap-2 sm:grid-cols-[auto_1fr_auto_1fr_auto]">
              {/* INPUT Slot */}
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-extrabold text-sky-700">
                  입력 (Input)
                </span>
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 font-mono text-xl font-extrabold transition-all duration-300 ${
                    phase === "input"
                      ? "scale-105 border-sky-500 bg-sky-600 text-white shadow-lg shadow-sky-500/30"
                      : "border-sky-300 bg-sky-50 text-sky-800"
                  }`}
                >
                  {inputValue}
                </div>
              </div>

              {/* Track 1: Input -> Machine */}
              <div className="flex justify-center py-1 sm:hidden">
                <span className="text-lg font-black text-indigo-400">↓</span>
              </div>
              <div className="relative my-2 hidden h-8 items-center sm:my-0 sm:flex">
                <div className="h-1.5 w-full rounded-full bg-gradient-to-r from-sky-200 to-indigo-200" />
                {phase === "input" ? (
                  <span
                    key={`in-${animRunId}`}
                    className="animate-travel-x absolute top-1/2 z-10 flex h-8 min-w-[36px] items-center justify-center rounded-full bg-sky-600 px-2 font-mono text-xs font-extrabold text-white shadow-md shadow-sky-500/40"
                  >
                    {inputValue}
                  </span>
                ) : null}
                <span className="absolute right-0 text-xs font-black text-indigo-400">
                  ▶
                </span>
              </div>

              {/* PROCESS Machine Box */}
              <div
                className={`flex min-w-[152px] flex-col items-center rounded-3xl border-2 px-4 py-5 text-center transition-all duration-300 ${
                  phase === "process"
                    ? "animate-machine-work border-indigo-500 bg-indigo-600 text-white shadow-xl shadow-indigo-500/30"
                    : "border-indigo-300 bg-white text-slate-900 shadow-sm"
                }`}
              >
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    phase === "process"
                      ? "bg-white/20 text-white"
                      : "bg-indigo-100 text-indigo-700"
                  }`}
                >
                  처리 (Process)
                </span>
                <p
                  className={`mt-2 font-mono text-xs font-bold ${
                    phase === "process" ? "text-indigo-200" : "text-indigo-600"
                  }`}
                >
                  def {machine.funcName}(x)
                </p>
                <p className="mt-1 font-mono text-base font-extrabold">
                  {phase === "process" || phase === "output"
                    ? machine.calcText(inputValue)
                    : machine.expr}
                </p>
                <span
                  className={`mt-1.5 text-[11px] font-medium ${
                    phase === "process" ? "text-indigo-100" : "text-slate-400"
                  }`}
                >
                  {phase === "process"
                    ? "열심히 계산하는 중!"
                    : phase === "output"
                      ? "계산 완료!"
                      : "실행 버튼을 눌러보세요"}
                </span>
              </div>

              {/* Track 2: Machine -> Output */}
              <div className="flex justify-center py-1 sm:hidden">
                <span className="text-lg font-black text-emerald-500">↓</span>
              </div>
              <div className="relative my-2 hidden h-8 items-center sm:my-0 sm:flex">
                <div className="h-1.5 w-full rounded-full bg-gradient-to-r from-indigo-200 to-emerald-200" />
                {phase === "output" ? (
                  <span
                    key={`out-${animRunId}`}
                    className="animate-travel-x absolute top-1/2 z-10 flex h-8 min-w-[36px] items-center justify-center rounded-full bg-emerald-600 px-2 font-mono text-xs font-extrabold text-white shadow-md shadow-emerald-500/40"
                  >
                    {outputValue}
                  </span>
                ) : null}
                <span className="absolute right-0 text-xs font-black text-emerald-500">
                  ▶
                </span>
              </div>

              {/* OUTPUT Slot */}
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-[11px] font-extrabold text-emerald-700">
                  출력 (Output)
                </span>
                <div
                  className={`flex h-16 min-w-[64px] items-center justify-center rounded-2xl border-2 px-3 font-mono text-xl font-extrabold transition-all duration-300 ${
                    phase === "output"
                      ? "animate-pop-in border-emerald-500 bg-emerald-600 text-white shadow-lg shadow-emerald-500/30"
                      : "border-dashed border-slate-300 bg-white text-slate-300"
                  }`}
                >
                  {phase === "output" ? outputValue : "?"}
                </div>
              </div>
            </div>

            {/* Live Stage Status Text */}
            <div className="mt-5 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-center text-xs font-semibold text-slate-700">
              {phase === "idle" &&
                "입력값을 정한 뒤 [실행] 버튼을 누르면 값이 기계 안으로 들어가는 과정이 재생됩니다."}
              {phase === "input" &&
                `1단계: 입력값 ${inputValue}이(가) ${machine.funcName} 함수 기계 안으로 들어가고 있어요!`}
              {phase === "process" &&
                `2단계: 함수 내부에서 ${machine.calcText(inputValue)} 계산이 진행되고 있어요!`}
              {phase === "output" &&
                `3단계: 완성된 결과값 ${outputValue}이(가) 밖으로 나와 result 변수에 저장되고 출력되었어요!`}
            </div>
          </div>

          {/* Execution Console Result */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] px-4 py-3.5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <TerminalIcon className="h-4 w-4 text-emerald-400" />
                실행 결과 (시뮬레이션 콘솔)
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                result = {phase === "output" ? outputValue : "—"}
              </span>
            </div>
            <div className="mt-2 min-h-[44px] space-y-1 font-mono text-xs">
              {consoleOutput.length === 0 ? (
                <p className="py-1.5 text-slate-500">
                  &gt; [실행] 버튼을 눌러 결과를 확인해 보세요.
                </p>
              ) : (
                consoleOutput.map((line, i) => (
                  <p
                    key={`${i}-${line}`}
                    className="animate-fade-up text-emerald-300"
                  >
                    <span className="mr-2 text-slate-600">&gt;</span>
                    {line}
                  </p>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </ModuleShell>
  );
}

