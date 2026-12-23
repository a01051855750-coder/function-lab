"use client";

import { useEffect, useState } from "react";
import type { ModuleId } from "@/lib/types";
import CodeBlock from "../CodeBlock";
import ModuleShell from "../ModuleShell";
import StepControls from "../StepControls";
import { AlertTriangleIcon, ArrowRightIcon, TerminalIcon } from "../Icons";

interface Module4Props {
  completed: boolean;
  onToggleComplete: (id: ModuleId) => void;
  onMarkComplete: (id: ModuleId) => void;
}

const DEFAULT_SCORES = [80, 90, 70, 100];

const MUTATE_CODE = `def add_bonus(items):
    items.append(100)

my_scores = [70, 80]
add_bonus(my_scores)
print(my_scores)`;

function formatAvg(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export default function Module4ListParam({
  completed,
  onToggleComplete,
  onMarkComplete,
}: Module4Props) {
  const [tab, setTab] = useState<"iterate" | "mutate">("iterate");
  const [scores, setScores] = useState<number[]>(DEFAULT_SCORES);
  const [newScore, setNewScore] = useState("85");
  const [inputError, setInputError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const isEmpty = scores.length === 0;
  const fullSum = scores.reduce((a, b) => a + b, 0);
  const count = scores.length;
  const fullAvg = isEmpty ? 0 : fullSum / count;
  const fullAvgText = isEmpty ? "0" : formatAvg(fullAvg);

  const listLiteral = `[${scores.join(", ")}]`;

  const sumCode = `def get_average(scores):
    if len(scores) == 0:
        return 0
    total = sum(scores)
    count = len(scores)
    average = total / count
    return average

student_scores = ${listLiteral}
result = get_average(student_scores)
print(result)`;

  const iterateSteps = isEmpty
    ? [
        {
          lines: [9, 10, 1],
          title: "1단계 · 빈 리스트 [] 전체가 하나의 매개변수로 전달",
          description:
            "원소가 하나도 없는 빈 리스트 []도 똑같이 하나의 값처럼 scores 매개변수 칸에 들어갑니다.",
          phase: "pass" as const,
          consoleLog: [] as string[],
        },
        {
          lines: [2],
          title: "2단계 · 빈 리스트 안전 검사: len(scores) == 0",
          description:
            "리스트 길이가 0인지 먼저 확인합니다! 확인하지 않고 0으로 나누면 ZeroDivisionError 오류가 나기 때문이에요.",
          phase: "empty-check" as const,
          consoleLog: ["len(scores) == 0 → True (빈 리스트 감지!)"],
        },
        {
          lines: [3, 10, 11],
          title: "3단계 · 안전하게 0을 반환하고 종료!",
          description:
            "오류 없이 return 0이 실행되어 result에 0이 저장되고 화면에 출력됩니다.",
          phase: "empty-return" as const,
          consoleLog: [
            "len(scores) == 0 → True (빈 리스트 감지!)",
            "return 0",
            "출력 결과: 0",
          ],
        },
      ]
    : [
        {
          lines: [9, 10, 1],
          title: "1단계 · 리스트 전체가 하나의 매개변수로 전달",
          description: `student_scores 리스트 ${listLiteral}가 여러 조각이 아니라 '하나의 묶음'으로 scores 매개변수에 들어갑니다.`,
          phase: "pass" as const,
          consoleLog: [`전달됨: scores = ${listLiteral}`],
        },
        {
          lines: [2],
          title: "2단계 · 빈 리스트 여부 확인 (안전 장치)",
          description: `len(scores)는 ${count}이므로 0이 아닙니다(False). 따라서 안심하고 평균 계산을 진행합니다!`,
          phase: "guard-ok" as const,
          consoleLog: [
            `전달됨: scores = ${listLiteral}`,
            `len(scores) == 0 → False (계산 가능)`,
          ],
        },
        {
          lines: [4],
          title: `3단계 · 합계 계산: total = sum(scores) = ${fullSum}`,
          description: `리스트 안의 점수 ${scores.join(" + ")}를 모두 더해 합계 ${fullSum}을 구합니다.`,
          phase: "sum" as const,
          consoleLog: [
            `전달됨: scores = ${listLiteral}`,
            `합계 total = ${fullSum}`,
          ],
        },
        {
          lines: [5],
          title: `4단계 · 원소 개수 확인: count = len(scores) = ${count}`,
          description: `리스트 안에 점수가 총 몇 개 들어 있는지 len(scores)로 세면 ${count}개입니다.`,
          phase: "count" as const,
          consoleLog: [
            `전달됨: scores = ${listLiteral}`,
            `합계 total = ${fullSum}`,
            `개수 count = ${count}`,
          ],
        },
        {
          lines: [6],
          title: `5단계 · 평균 계산: ${fullSum} ÷ ${count} = ${fullAvgText}`,
          description: `합계(${fullSum})를 원소 개수(${count})로 나누어 평균 ${fullAvgText}을 계산합니다.`,
          phase: "avg" as const,
          consoleLog: [
            `전달됨: scores = ${listLiteral}`,
            `합계 total = ${fullSum}`,
            `개수 count = ${count}`,
            `평균 average = ${fullAvgText}`,
          ],
        },
        {
          lines: [7, 10, 11],
          title: "6단계 · return으로 평균 반환 및 콘솔 출력!",
          description: `계산된 평균 ${fullAvgText}이 result 변수에 저장되고 print(result)로 화면에 출력됩니다.`,
          phase: "return" as const,
          consoleLog: [
            `합계 total = ${fullSum}`,
            `개수 count = ${count}`,
            `return ${fullAvgText}`,
            `출력 결과: ${fullAvgText}`,
          ],
        },
      ];

  const mutateSteps = [
    {
      lines: [4],
      title: "1단계 · 함수 바깥에서 원본 리스트 생성",
      description:
        "메모리 주소 #A01에 [70, 80] 리스트가 만들어지고 my_scores가 이 주소를 가리킵니다.",
      list: [70, 80],
      linked: false,
      mutated: false,
    },
    {
      lines: [5, 1],
      title: "2단계 · 함수 호출: 복사본이 아니라 '같은 주소' 공유!",
      description:
        "add_bonus(my_scores)를 호출하면 리스트가 새로 복사되지 않고 items도 똑같은 주소 #A01을 함께 가리킵니다.",
      list: [70, 80],
      linked: true,
      mutated: false,
    },
    {
      lines: [2],
      title: "3단계 · 함수 안에서 items.append(100) 실행",
      description:
        "공유 중인 메모리 상자 #A01에 100이 직접 추가됩니다! 바깥의 my_scores에도 100이 생겨버려요.",
      list: [70, 80, 100],
      linked: true,
      mutated: true,
    },
    {
      lines: [6],
      title: "4단계 · 함수 종료 후 print(my_scores) 확인",
      description:
        "return이 없었는데도 원본 my_scores가 [70, 80, 100]으로 바뀌어 있습니다! 원본을 지키려면 items.copy()를 사용하세요.",
      list: [70, 80, 100],
      linked: false,
      mutated: true,
    },
  ];

  const totalSteps = tab === "iterate" ? iterateSteps.length : mutateSteps.length;
  const safeStep = Math.min(step, totalSteps - 1);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStep((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1550);
    return () => window.clearInterval(timer);
  }, [isPlaying, totalSteps]);

  useEffect(() => {
    if (safeStep === totalSteps - 1) {
      onMarkComplete("list");
    }
  }, [safeStep, totalSteps, onMarkComplete]);

  const handleAddScore = () => {
    const trimmed = newScore.trim();
    if (trimmed === "") {
      setInputError("추가할 점수를 입력해 주세요.");
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
      setInputError("점수는 0 ~ 100 사이의 숫자여야 해요.");
      return;
    }
    if (scores.length >= 8) {
      setInputError("카드 보기를 위해 최대 8개까지 추가할 수 있어요.");
      return;
    }
    setInputError(null);
    setScores((prev) => [...prev, Math.round(parsed)]);
    setNewScore("");
    setIsPlaying(false);
    setStep(0);
  };

  const handleUpdateScore = (index: number, raw: string) => {
    if (raw.trim() === "") return;
    const parsed = Number(raw);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.max(0, Math.min(100, Math.round(parsed)));
    setScores((prev) => prev.map((v, i) => (i === index ? clamped : v)));
    setIsPlaying(false);
    setStep(0);
  };

  const handleDeleteScore = (index: number) => {
    setScores((prev) => prev.filter((_, i) => i !== index));
    setInputError(null);
    setIsPlaying(false);
    setStep(0);
  };

  const handleFullReset = () => {
    setIsPlaying(false);
    setStep(0);
    if (tab === "iterate") {
      setScores(DEFAULT_SCORES);
      setInputError(null);
      setNewScore("85");
    }
  };

  const currentIter = iterateSteps[Math.min(safeStep, iterateSteps.length - 1)];
  const currentMut = mutateSteps[Math.min(safeStep, mutateSteps.length - 1)];

  const reachedSum =
    !isEmpty &&
    (currentIter.phase === "sum" ||
      currentIter.phase === "count" ||
      currentIter.phase === "avg" ||
      currentIter.phase === "return");
  const reachedCount =
    !isEmpty &&
    (currentIter.phase === "count" ||
      currentIter.phase === "avg" ||
      currentIter.phase === "return");
  const reachedAvg =
    !isEmpty &&
    (currentIter.phase === "avg" || currentIter.phase === "return");

  return (
    <ModuleShell
      id="module-list"
      moduleId="list"
      stepLabel="STEP 05 · LIST PARAMETERS"
      title="리스트를 매개변수로 사용하기"
      subtitle="여러 학생의 점수를 담은 리스트를 하나의 매개변수로 함수에 넘기고 평균을 구해 보세요. 점수를 직접 추가·수정·삭제하거나 빈 리스트([])로도 실행해 볼 수 있습니다."
      keyRule="리스트 전체는 하나의 묶음으로 매개변수에 전달됩니다. 빈 리스트일 때 len(scores) == 0을 먼저 확인하면 0으로 나누는 오류(ZeroDivisionError)를 막을 수 있어요!"
      accent="violet"
      completed={completed}
      onToggleComplete={onToggleComplete}
    >
      {/* Tabs */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("iterate");
              setStep(0);
              setIsPlaying(false);
            }}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === "iterate"
                ? "bg-white text-violet-700 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            예제 A · 평균 구하기 (추가·수정·삭제)
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("mutate");
              setStep(0);
              setIsPlaying(false);
            }}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === "mutate"
                ? "bg-white text-rose-600 shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            예제 B · 원본 변경 주의!
          </button>
        </div>

        {tab === "iterate" ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setScores([]);
                setStep(0);
                setIsPlaying(false);
                setInputError(null);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                isEmpty
                  ? "border-amber-400 bg-amber-100 text-amber-900"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              빈 리스트 [] 테스트
            </button>
            <button
              type="button"
              onClick={() => {
                setScores(DEFAULT_SCORES);
                setStep(0);
                setIsPlaying(false);
                setInputError(null);
              }}
              className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700 transition hover:bg-violet-100"
            >
              기본 점수 복원
            </button>
          </div>
        ) : null}
      </div>

      {/* Editable List Editor Toolbar (Iterate Tab) */}
      {tab === "iterate" ? (
        <div className="mb-5 rounded-2xl border border-violet-100 bg-violet-50/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-violet-900">
                학생 점수 리스트 직접 편집하기
              </p>
              <p className="mt-0.5 text-[11px] text-violet-700/80">
                각 카드 안의 숫자를 클릭해 수정하거나 × 버튼으로 삭제할 수 있습니다. (0 ~ 100점, 최대 8개)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                min={0}
                max={100}
                value={newScore}
                onChange={(e) => {
                  setNewScore(e.target.value);
                  setInputError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddScore();
                }}
                placeholder="점수 입력"
                aria-label="추가할 점수"
                className="w-24 rounded-xl border border-violet-200 bg-white px-3 py-1.5 text-center font-mono text-xs font-bold text-slate-900 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
              />
              <button
                type="button"
                onClick={handleAddScore}
                className="rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-violet-700"
              >
                + 점수 추가
              </button>
            </div>
          </div>

          {inputError ? (
            <p className="mt-2 text-xs font-semibold text-rose-600">
              {inputError}
            </p>
          ) : null}

          {/* Individual Score Cards */}
          <div className="mt-3.5">
            {isEmpty ? (
              <div className="rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/70 px-4 py-5 text-center">
                <p className="font-mono text-sm font-extrabold text-amber-900">
                  student_scores = [] (빈 리스트)
                </p>
                <p className="mt-1 text-xs text-amber-800">
                  원소가 0개입니다. 아래 <strong>[실행]</strong> 버튼을 눌러 안전 처리가 어떻게 작동하는지 확인해 보세요!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
                {scores.map((val, idx) => (
                  <div
                    key={idx}
                    className={`animate-pop-in relative flex flex-col items-center rounded-2xl border-2 px-2.5 py-2.5 transition-all duration-200 ${
                      currentIter.phase === "sum"
                        ? "border-violet-500 bg-violet-600 text-white shadow-md shadow-violet-500/20"
                        : "border-violet-200 bg-white text-slate-900 shadow-xs"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleDeleteScore(idx)}
                      title={`${idx}번 점수 삭제`}
                      aria-label={`${idx}번 점수 삭제`}
                      className={`absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold transition ${
                        currentIter.phase === "sum"
                          ? "bg-white/20 text-white hover:bg-white/35"
                          : "bg-slate-100 text-slate-400 hover:bg-rose-100 hover:text-rose-600"
                      }`}
                    >
                      ×
                    </button>

                    <span
                      className={`font-mono text-[10px] font-bold ${
                        currentIter.phase === "sum"
                          ? "text-violet-200"
                          : "text-slate-400"
                      }`}
                    >
                      [{idx}]
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={val}
                      onChange={(e) => handleUpdateScore(idx, e.target.value)}
                      aria-label={`${idx}번 학생 점수`}
                      className={`mt-1 w-14 rounded-lg border px-1 py-0.5 text-center font-mono text-base font-extrabold outline-none transition ${
                        currentIter.phase === "sum"
                          ? "border-white/30 bg-white/15 text-white focus:border-white"
                          : "border-slate-200 bg-slate-50 text-slate-900 focus:border-violet-500 focus:bg-white"
                      }`}
                    />
                    <span
                      className={`mt-1 text-[10px] font-semibold ${
                        currentIter.phase === "sum"
                          ? "text-violet-100"
                          : "text-slate-400"
                      }`}
                    >
                      학생 {idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Code + Step Console */}
        <div className="flex min-w-0 flex-col gap-3 lg:col-span-5">
          <CodeBlock
            title={tab === "iterate" ? "05_list_average.py" : "05_list_mutate.py"}
            code={tab === "iterate" ? sumCode : MUTATE_CODE}
            activeLines={tab === "iterate" ? currentIter.lines : currentMut.lines}
            accent={
              tab === "iterate"
                ? isEmpty && currentIter.phase !== "pass"
                  ? "amber"
                  : "violet"
                : "rose"
            }
          />

          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] px-4 py-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-bold text-slate-300">
                <TerminalIcon className="h-3.5 w-3.5 text-emerald-400" />
                단계별 실행 결과 (콘솔)
              </span>
              <span className="text-[10px] text-slate-500">
                step {safeStep + 1}/{totalSteps}
              </span>
            </div>
            <div className="mt-2 min-h-[56px] space-y-1">
              {tab === "iterate" ? (
                currentIter.consoleLog.length === 0 ? (
                  <p className="text-slate-500">
                    &gt; [실행] 버튼을 눌러 단계별 결과를 확인하세요.
                  </p>
                ) : (
                  currentIter.consoleLog.map((line, i) => (
                    <p
                      key={`${i}-${line}`}
                      className={`animate-fade-up ${
                        line.startsWith("출력 결과")
                          ? "font-bold text-emerald-300"
                          : line.includes("빈 리스트")
                            ? "text-amber-300"
                            : "text-slate-300"
                      }`}
                    >
                      <span className="mr-1.5 text-slate-600">&gt;</span>
                      {line}
                    </p>
                  ))
                )
              ) : (
                <p
                  className={
                    currentMut.mutated && safeStep === mutateSteps.length - 1
                      ? "font-bold text-rose-300"
                      : "text-slate-400"
                  }
                >
                  &gt;{" "}
                  {currentMut.mutated && safeStep === mutateSteps.length - 1
                    ? `[${currentMut.list.join(", ")}]  (원본이 바뀜!)`
                    : "실행을 진행하면 출력 결과가 표시됩니다."}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Visual Stage */}
        <div className="lg:col-span-7">
          {tab === "iterate" ? (
            <div className="stage-grid flex h-full flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
              {/* Whole list passed as ONE parameter */}
              <div className="grid items-center gap-3 sm:grid-cols-[1.1fr_auto_1fr]">
                <div className="rounded-2xl border-2 border-indigo-200 bg-white p-3.5 shadow-xs">
                  <p className="text-[10px] font-extrabold text-indigo-700">
                    호출부 · 하나의 묶음으로 전달
                  </p>
                  <p className="mt-1 font-mono text-xs font-bold text-slate-600">
                    student_scores =
                  </p>
                  <div className="mt-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 font-mono text-xs font-extrabold break-all text-indigo-900">
                    {listLiteral}
                  </div>
                </div>

                <div className="flex justify-center">
                  <ArrowRightIcon
                    className={`h-6 w-6 rotate-90 transition sm:rotate-0 ${
                      currentIter.phase === "pass"
                        ? "animate-arrow-pulse text-violet-600"
                        : "text-violet-400"
                    }`}
                  />
                </div>

                <div className="rounded-2xl border-2 border-violet-300 bg-white p-3.5 shadow-xs">
                  <p className="font-mono text-[10px] font-extrabold text-violet-700">
                    매개변수 칸 (단 1개!)
                  </p>
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-violet-200 bg-violet-50/70 px-3 py-2">
                    <span className="font-mono text-xs font-extrabold text-violet-900">
                      scores
                    </span>
                    <span className="rounded-lg bg-violet-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                      list ({count}개)
                    </span>
                  </div>
                </div>
              </div>

              {/* Calculation Pipeline: Empty Guard OR Sum -> Count -> Average */}
              {isEmpty ? (
                <div
                  className={`rounded-2xl border-2 p-5 text-center transition-all ${
                    currentIter.phase === "empty-check" ||
                    currentIter.phase === "empty-return"
                      ? "border-amber-400 bg-amber-50 shadow-md shadow-amber-500/10"
                      : "border-dashed border-amber-300 bg-white/80"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800">
                    <AlertTriangleIcon className="h-3.5 w-3.5" />
                    빈 리스트 안전 처리 (ZeroDivisionError 방지)
                  </span>
                  <p className="mt-3 font-mono text-sm font-extrabold text-slate-900">
                    if len(scores) == 0: →{" "}
                    <span className="text-amber-700">True</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    원소가 0개일 때는 합계를 0으로 나눌 수 없으므로, 나눗셈을 하지 않고 곧바로{" "}
                    <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono font-bold text-amber-900">
                      return 0
                    </code>
                    으로 안전하게 빠져나옵니다!
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                  {/* SUM */}
                  <div
                    className={`rounded-2xl border-2 p-4 transition-all duration-300 ${
                      currentIter.phase === "sum"
                        ? "-translate-y-0.5 border-violet-500 bg-white shadow-lg shadow-violet-500/15"
                        : reachedSum
                          ? "border-violet-200 bg-violet-50/70"
                          : "border-dashed border-slate-200 bg-white/70"
                    }`}
                  >
                    <p className="text-[11px] font-bold text-violet-700">
                      ① 합계 (total)
                    </p>
                    <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                      {reachedSum ? fullSum : "?"}
                    </p>
                    <p className="mt-1 font-mono text-[10px] break-all text-slate-500">
                      {reachedSum ? `sum(${listLiteral})` : "sum(scores)"}
                    </p>
                  </div>

                  {/* COUNT */}
                  <div
                    className={`rounded-2xl border-2 p-4 transition-all duration-300 ${
                      currentIter.phase === "count"
                        ? "-translate-y-0.5 border-sky-500 bg-white shadow-lg shadow-sky-500/15"
                        : reachedCount
                          ? "border-sky-200 bg-sky-50/70"
                          : "border-dashed border-slate-200 bg-white/70"
                    }`}
                  >
                    <p className="text-[11px] font-bold text-sky-700">
                      ② 원소 개수 (count)
                    </p>
                    <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
                      {reachedCount ? `${count}개` : "?"}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-500">
                      len(scores)
                    </p>
                  </div>

                  {/* AVERAGE */}
                  <div
                    className={`rounded-2xl border-2 p-4 transition-all duration-300 ${
                      currentIter.phase === "return"
                        ? "border-emerald-500 bg-emerald-600 text-white shadow-lg shadow-emerald-500/20"
                        : currentIter.phase === "avg"
                          ? "-translate-y-0.5 border-emerald-400 bg-emerald-50 shadow-md"
                          : "border-dashed border-slate-200 bg-white/70"
                    }`}
                  >
                    <p
                      className={`text-[11px] font-bold ${
                        currentIter.phase === "return"
                          ? "text-emerald-100"
                          : "text-emerald-700"
                      }`}
                    >
                      ③ 평균 (average)
                    </p>
                    <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums">
                      {reachedAvg ? fullAvgText : "?"}
                    </p>
                    <p
                      className={`mt-1 font-mono text-[10px] ${
                        currentIter.phase === "return"
                          ? "text-emerald-100"
                          : "text-slate-500"
                      }`}
                    >
                      {reachedAvg ? `${fullSum} ÷ ${count}` : "total / count"}
                    </p>
                  </div>
                </div>
              )}

              {/* Bottom Final Return Pill */}
              <div
                className={`rounded-xl border px-4 py-2.5 text-center font-mono text-xs font-bold transition ${
                  currentIter.phase === "return" ||
                  currentIter.phase === "empty-return"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-white text-slate-500"
                }`}
              >
                {currentIter.phase === "return" ||
                currentIter.phase === "empty-return"
                  ? `result = get_average(${listLiteral})  →  반환값: ${fullAvgText}`
                  : `호출 대기: result = get_average(${listLiteral})`}
              </div>
            </div>
          ) : (
            <div className="stage-grid flex h-full flex-col justify-between gap-4 rounded-2xl border border-rose-200/70 bg-rose-50/40 p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-3 text-center shadow-xs">
                  <p className="text-[10px] font-bold text-slate-500">
                    함수 바깥 이름표
                  </p>
                  <p className="mt-1 font-mono text-sm font-extrabold text-slate-900">
                    my_scores
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-violet-600">
                    ↓ 주소 #A01
                  </p>
                </div>

                <div
                  className={`rounded-2xl border p-3 text-center transition-all ${
                    currentMut.linked
                      ? "border-violet-400 bg-violet-50 shadow-sm"
                      : "border-dashed border-slate-300 bg-white/60 opacity-50"
                  }`}
                >
                  <p className="text-[10px] font-bold text-violet-700">
                    함수 안 매개변수
                  </p>
                  <p className="mt-1 font-mono text-sm font-extrabold text-violet-900">
                    items
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-violet-600">
                    {currentMut.linked ? "↓ 주소 #A01 (공유!)" : "(종료 / 연결 없음)"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-violet-400 bg-white p-4 shadow-md shadow-violet-500/10">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-violet-700">
                    메모리 공간 #A01 (단 하나!)
                  </span>
                  {currentMut.mutated ? (
                    <span className="animate-pop-in inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                      <AlertTriangleIcon className="h-3.5 w-3.5" />
                      원본 변경됨!
                    </span>
                  ) : null}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                  {currentMut.list.map((v, i) => (
                    <div
                      key={`${i}-${v}`}
                      className={`animate-pop-in flex min-w-[70px] flex-col items-center rounded-xl border-2 px-3 py-2.5 font-mono ${
                        i === 2
                          ? "border-rose-400 bg-rose-50 text-rose-700 shadow-sm"
                          : "border-violet-200 bg-violet-50 text-violet-900"
                      }`}
                    >
                      <span className="text-[10px] text-slate-400">[{i}]</span>
                      <span className="text-lg font-extrabold">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-center font-mono text-xs text-slate-700">
                바깥의 <strong className="text-slate-900">my_scores</strong> ={" "}
                <span
                  className={
                    currentMut.mutated
                      ? "font-extrabold text-rose-600"
                      : "font-bold text-violet-700"
                  }
                >
                  [{currentMut.list.join(", ")}]
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5">
        <StepControls
          step={safeStep}
          totalSteps={totalSteps}
          isPlaying={isPlaying}
          stepTitle={tab === "iterate" ? currentIter.title : currentMut.title}
          stepDescription={
            tab === "iterate" ? currentIter.description : currentMut.description
          }
          accent="violet"
          onPrev={() => {
            setIsPlaying(false);
            setStep((s) => Math.max(0, s - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            setStep((s) => Math.min(totalSteps - 1, s + 1));
          }}
          onTogglePlay={() => {
            if (safeStep === totalSteps - 1) setStep(0);
            setIsPlaying((p) => !p);
          }}
          onReset={handleFullReset}
          onSelectStep={(idx) => {
            setIsPlaying(false);
            setStep(idx);
          }}
        />
      </div>
    </ModuleShell>
  );
}

