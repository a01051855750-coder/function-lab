"use client";

import { useEffect, useState } from "react";
import type { ModuleId } from "@/lib/types";
import CodeBlock from "../CodeBlock";
import ModuleShell from "../ModuleShell";
import StepControls from "../StepControls";
import { CheckCircleIcon, TerminalIcon, XCircleIcon } from "../Icons";

interface Module5Props {
  completed: boolean;
  onToggleComplete: (id: ModuleId) => void;
  onMarkComplete: (id: ModuleId) => void;
}

const DEFAULT_STUDENT = {
  name: "김지은",
  major: "컴퓨터공학과",
  score: 82,
};

const STUDENT_PRESETS = [
  { label: "지은 (82점 · 합격)", name: "김지은", major: "컴퓨터공학과", score: 82 },
  { label: "민수 (55점 · 불합격)", name: "이민수", major: "소프트웨어학과", score: 55 },
  { label: "서준 (60점 · 합격 경계)", name: "박서준", major: "데이터사이언스학과", score: 60 },
];

const PASS_THRESHOLD = 60;

export default function Module5DictParam({
  completed,
  onToggleComplete,
  onMarkComplete,
}: Module5Props) {
  const [name, setName] = useState(DEFAULT_STUDENT.name);
  const [major, setMajor] = useState(DEFAULT_STUDENT.major);
  const [score, setScore] = useState(DEFAULT_STUDENT.score);
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const safeName = name.trim() || "학생";
  const safeMajor = major.trim() || "미정";
  const isPass = score >= PASS_THRESHOLD;
  const resultLabel = isPass ? "합격" : "불합격";
  const returnString = `${safeName}(${safeMajor}): ${resultLabel}`;

  const code = `def check_pass(student):
    name = student["name"]
    major = student["major"]
    score = student["score"]
    if score >= 60:
        return f"{name}({major}): 합격"
    else:
        return f"{name}({major}): 불합격"

info = {
    "name": "${safeName}",
    "major": "${safeMajor}",
    "score": ${score}
}
result = check_pass(info)
print(result)`;

  const steps = [
    {
      lines: [10, 11, 12, 13, 14, 15, 1],
      title: "1단계 · 딕셔너리 전체를 student 매개변수로 전달",
      description:
        "키(key)와 값(value)이 짝지어진 학생 정보 딕셔너리가 check_pass 함수의 student 칸으로 들어갑니다.",
      activeKey: null as string | null,
      extracted: [] as string[],
      showDecision: false,
      showReturn: false,
      consoleLog: [`전달됨: student = {"name": "${safeName}", "major": "${safeMajor}", "score": ${score}}`],
    },
    {
      lines: [2],
      title: '2단계 · 키 "name"으로 이름 값 꺼내기',
      description: `student["name"]으로 "name" 키를 찾아 값 "${safeName}"을 꺼내 name 변수에 저장합니다.`,
      activeKey: "name",
      extracted: ["name"],
      showDecision: false,
      showReturn: false,
      consoleLog: [`name = student["name"] → "${safeName}"`],
    },
    {
      lines: [3],
      title: '3단계 · 키 "major"로 학과 값 꺼내기',
      description: `student["major"]로 "major" 키를 찾아 값 "${safeMajor}"을 꺼내 major 변수에 저장합니다.`,
      activeKey: "major",
      extracted: ["name", "major"],
      showDecision: false,
      showReturn: false,
      consoleLog: [
        `name = "${safeName}"`,
        `major = student["major"] → "${safeMajor}"`,
      ],
    },
    {
      lines: [4],
      title: '4단계 · 키 "score"로 점수 값 꺼내기',
      description: `student["score"]로 "score" 키를 찾아 숫자 ${score}를 꺼내 score 변수에 저장합니다.`,
      activeKey: "score",
      extracted: ["name", "major", "score"],
      showDecision: false,
      showReturn: false,
      consoleLog: [
        `name = "${safeName}"`,
        `major = "${safeMajor}"`,
        `score = student["score"] → ${score}`,
      ],
    },
    {
      lines: isPass ? [5, 6] : [5, 7, 8],
      title: `5단계 · 조건 검사: ${score} >= 60 → ${isPass ? "True (합격)" : "False (불합격)"}`,
      description: isPass
        ? `점수 ${score}이(가) 합격 기준(${PASS_THRESHOLD}점) 이상이므로 if 블록을 실행해 "합격" 결과를 만듭니다.`
        : `점수 ${score}이(가) 합격 기준(${PASS_THRESHOLD}점) 미만이므로 else 블록을 실행해 "불합격" 결과를 만듭니다.`,
      activeKey: "score",
      extracted: ["name", "major", "score"],
      showDecision: true,
      showReturn: false,
      consoleLog: [
        `score >= 60  →  ${score} >= 60  →  ${isPass ? "True" : "False"}`,
        `판정 결과: ${resultLabel}`,
      ],
    },
    {
      lines: [isPass ? 6 : 8, 15, 16],
      title: `6단계 · "${returnString}" 반환 및 출력 완료!`,
      description:
        "함수가 판정 결과를 return하면 result 변수에 저장되고, print(result)를 통해 콘솔에 출력됩니다.",
      activeKey: null,
      extracted: ["name", "major", "score"],
      showDecision: true,
      showReturn: true,
      consoleLog: [
        `return "${returnString}"`,
        `출력 결과: ${returnString}`,
      ],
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
    }, 1650);
    return () => window.clearInterval(timer);
  }, [isPlaying, steps.length]);

  useEffect(() => {
    if (step === steps.length - 1) {
      onMarkComplete("dict");
    }
  }, [step, onMarkComplete, steps.length]);

  const handleReset = () => {
    setIsPlaying(false);
    setStep(0);
    setName(DEFAULT_STUDENT.name);
    setMajor(DEFAULT_STUDENT.major);
    setScore(DEFAULT_STUDENT.score);
  };

  const current = steps[step];

  const entries = [
    { key: "name", label: "이름", value: `"${safeName}"`, extracted: current.extracted.includes("name") },
    { key: "major", label: "학과", value: `"${safeMajor}"`, extracted: current.extracted.includes("major") },
    { key: "score", label: "점수", value: String(score), extracted: current.extracted.includes("score") },
  ];

  return (
    <ModuleShell
      id="module-dict"
      moduleId="dict"
      stepLabel="STEP 06 · DICTIONARY PARAMETERS"
      title="딕셔너리를 매개변수로 사용하기"
      subtitle="학생의 이름, 학과, 점수가 담긴 딕셔너리를 함수에 전달하고, 키(key)로 값을 꺼내 합격 여부를 판정해 보세요. 정보를 직접 바꿔 즉시 실행할 수 있습니다."
      keyRule='딕셔너리는 순서가 아니라 "키(key)" 이름표로 값을 찾습니다. student["score"]처럼 필요한 키만 콕 집어 꺼내 조건문(if/else)으로 판정할 수 있어요!'
      accent="amber"
      completed={completed}
      onToggleComplete={onToggleComplete}
    >
      {/* Interactive Editor + Presets */}
      <div className="mb-5 rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-amber-900">
              빠른 학생 예시:
            </span>
            {STUDENT_PRESETS.map((preset) => {
              const active =
                preset.name === name &&
                preset.major === major &&
                preset.score === score;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setName(preset.name);
                    setMajor(preset.major);
                    setScore(preset.score);
                    setStep(0);
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? "bg-amber-600 text-white shadow-xs"
                      : "border border-amber-200 bg-white text-amber-900 hover:bg-amber-100"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <span className="rounded-full border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-700">
            합격 기준: {PASS_THRESHOLD}점 이상
          </span>
        </div>

        <div className="mt-3.5 grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-amber-900">
              이름 (<code className="font-mono">&quot;name&quot;</code>)
            </span>
            <input
              type="text"
              maxLength={16}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setIsPlaying(false);
                setStep(0);
              }}
              placeholder="이름 입력"
              className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-amber-900">
              학과 (<code className="font-mono">&quot;major&quot;</code>)
            </span>
            <input
              type="text"
              maxLength={20}
              value={major}
              onChange={(e) => {
                setMajor(e.target.value);
                setIsPlaying(false);
                setStep(0);
              }}
              placeholder="학과 입력"
              className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20"
            />
          </label>

          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-900">
              <span>
                점수 (<code className="font-mono">&quot;score&quot;</code>)
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  isPass
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-rose-100 text-rose-700"
                }`}
              >
                {score}점 · {resultLabel}
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-white px-3 py-1.5">
              <input
                type="range"
                min={0}
                max={100}
                value={score}
                onChange={(e) => {
                  setScore(Number(e.target.value));
                  setIsPlaying(false);
                  setStep(0);
                }}
                className="flex-1 accent-amber-600"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={score}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setScore(Number.isNaN(v) ? 0 : Math.max(0, Math.min(100, Math.round(v))));
                  setIsPlaying(false);
                  setStep(0);
                }}
                className="w-12 rounded-lg border border-slate-200 bg-slate-50 px-1 py-0.5 text-center font-mono text-xs font-extrabold text-slate-900 outline-none focus:border-amber-500"
              />
            </div>
          </label>
        </div>
      </div>

      {/* Main Split: Code + Key-Value Lookup Stage */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-3 lg:col-span-6">
          <CodeBlock
            title="06_dict_check_pass.py"
            code={code}
            activeLines={current.lines}
            accent="amber"
            compact
          />

          {/* Step Console */}
          <div className="rounded-2xl border border-slate-800 bg-[#0F172A] px-4 py-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-bold text-slate-300">
                <TerminalIcon className="h-3.5 w-3.5 text-emerald-400" />
                단계별 실행 결과 (콘솔)
              </span>
              <span className="text-[10px] text-slate-500">
                step {step + 1}/{steps.length}
              </span>
            </div>
            <div className="mt-2 min-h-[54px] space-y-1">
              {current.consoleLog.map((line, i) => (
                <p
                  key={`${i}-${line}`}
                  className={`animate-fade-up ${
                    line.startsWith("출력 결과")
                      ? isPass
                        ? "font-bold text-emerald-300"
                        : "font-bold text-rose-300"
                      : "text-slate-300"
                  }`}
                >
                  <span className="mr-1.5 text-slate-600">&gt;</span>
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Distinct Color Key -> Value Visualizer */}
        <div className="lg:col-span-6">
          <div className="stage-grid flex h-full flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5">
            <div>
              {/* Color Legend */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-800">
                  student 딕셔너리 조회 과정
                </span>
                <div className="flex items-center gap-2 text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-amber-800">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    키 (Key)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-sky-100 px-2 py-0.5 text-sky-800">
                    <span className="h-2 w-2 rounded-full bg-sky-500" />
                    값 (Value)
                  </span>
                </div>
              </div>

              {/* Key-Value Rows */}
              <div className="space-y-2.5">
                {entries.map((entry) => {
                  const isActive = current.activeKey === entry.key;
                  return (
                    <div
                      key={entry.key}
                      className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 transition-all duration-300 ${
                        isActive
                          ? "scale-[1.02] border-amber-500 bg-white shadow-lg shadow-amber-500/20"
                          : entry.extracted
                            ? "border-sky-200 bg-white"
                            : "border-slate-200 bg-white/90"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-lg px-2.5 py-1 font-mono text-xs font-extrabold transition ${
                            isActive
                              ? "bg-amber-500 text-white shadow-xs"
                              : "border border-amber-200 bg-amber-100 text-amber-900"
                          }`}
                        >
                          &quot;{entry.key}&quot;
                        </span>
                        <span className="text-[11px] font-medium text-slate-400">
                          {entry.label}
                        </span>
                      </div>

                      <span
                        className={`font-mono text-xs font-bold transition ${
                          isActive
                            ? "animate-arrow-pulse text-amber-600"
                            : "text-slate-300"
                        }`}
                      >
                        ───▶
                      </span>

                      <span
                        className={`rounded-lg px-2.5 py-1 font-mono text-xs font-extrabold transition ${
                          isActive
                            ? "bg-sky-600 text-white shadow-xs"
                            : "border border-sky-200 bg-sky-50 text-sky-900"
                        }`}
                      >
                        {entry.value}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Extracted Variable Chips */}
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px]">
                <span className="font-bold text-slate-500">꺼낸 변수:</span>
                {current.extracted.length === 0 ? (
                  <span className="text-slate-400">아직 꺼낸 값이 없어요</span>
                ) : (
                  <>
                    {current.extracted.includes("name") ? (
                      <span className="animate-pop-in rounded-md bg-sky-100 px-2 py-0.5 font-mono font-bold text-sky-800">
                        name=&quot;{safeName}&quot;
                      </span>
                    ) : null}
                    {current.extracted.includes("major") ? (
                      <span className="animate-pop-in rounded-md bg-sky-100 px-2 py-0.5 font-mono font-bold text-sky-800">
                        major=&quot;{safeMajor}&quot;
                      </span>
                    ) : null}
                    {current.extracted.includes("score") ? (
                      <span className="animate-pop-in rounded-md bg-sky-100 px-2 py-0.5 font-mono font-bold text-sky-800">
                        score={score}
                      </span>
                    ) : null}
                  </>
                )}
              </div>
            </div>

            {/* Pass / Fail Decision & Return Box */}
            <div className="space-y-2.5">
              <div
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition ${
                  current.showDecision
                    ? isPass
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-rose-300 bg-rose-50 text-rose-900"
                    : "border-slate-200 bg-white text-slate-500"
                }`}
              >
                <span className="font-mono font-bold">
                  if score &gt;= {PASS_THRESHOLD}: ({score} &gt;= {PASS_THRESHOLD})
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                    current.showDecision
                      ? isPass
                        ? "bg-emerald-600 text-white"
                        : "bg-rose-600 text-white"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {current.showDecision ? (
                    isPass ? (
                      <>
                        <CheckCircleIcon className="h-3.5 w-3.5" />
                        True · 합격
                      </>
                    ) : (
                      <>
                        <XCircleIcon className="h-3.5 w-3.5" />
                        False · 불합격
                      </>
                    )
                  ) : (
                    "판정 전"
                  )}
                </span>
              </div>

              <div
                className={`rounded-2xl border-2 px-4 py-3 text-center transition-all duration-300 ${
                  current.showReturn
                    ? isPass
                      ? "border-emerald-500 bg-emerald-600 text-white shadow-md shadow-emerald-500/20"
                      : "border-rose-500 bg-rose-600 text-white shadow-md shadow-rose-500/20"
                    : "border-dashed border-slate-300 bg-white/70 text-slate-400"
                }`}
              >
                <p className="text-[10px] font-bold tracking-wider uppercase opacity-80">
                  함수 return 반환값
                </p>
                <p className="mt-0.5 font-mono text-sm font-extrabold">
                  {current.showReturn ? `"${returnString}"` : "아직 반환 전"}
                </p>
              </div>
            </div>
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
          accent="amber"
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
          onReset={handleReset}
          onSelectStep={(idx) => {
            setIsPlaying(false);
            setStep(idx);
          }}
        />
      </div>
    </ModuleShell>
  );
}
