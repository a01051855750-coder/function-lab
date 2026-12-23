"use client";

import { useEffect, useRef, useState } from "react";
import { NAV_MODULES } from "@/lib/types";
import { ArrowDownIcon, ArrowRightIcon, PlayIcon, SparklesIcon } from "./Icons";

export default function HeroSection() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(5);
  const [phase, setPhase] = useState<"idle" | "in" | "calc" | "out">("out");
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const runPreview = () => {
    clearTimers();
    setPhase("in");
    const t1 = window.setTimeout(() => setPhase("calc"), 380);
    const t2 = window.setTimeout(() => setPhase("out"), 820);
    timersRef.current = [t1, t2];
  };

  const sum = a + b;

  return (
    <section id="top" className="relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs">
              <SparklesIcon className="h-3.5 w-3.5" />
              <span>파이썬 입문자를 위한 인터랙티브 시각 교과서</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.15]">
              파이썬 함수,
              <br />
              <span className="bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 bg-clip-text text-transparent">
                눈으로 이해하는
              </span>{" "}
              작동 원리
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              외우지 말고 직접 눌러보세요. 값이 함수 안으로 들어가고, 계산되고,{" "}
              <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-sm font-semibold text-emerald-800">
                return
              </code>
              과{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-sm font-semibold text-amber-800">
                print
              </code>
              가 어떻게 갈라지는지 한 단계씩 시각적으로 확인할 수 있습니다.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#module-basics"
                className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700"
              >
                학습 시작하기
                <ArrowDownIcon className="h-4 w-4" />
              </a>
              <a
                href="#quiz"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
              >
                객관식 5문항 퀴즈 풀기
                <ArrowRightIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Right Live Function Machine Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  미니 함수 머신 미리보기
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  add(a, b)
                </span>
              </div>

              {/* Input controls */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-slate-50 p-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="hero-a" className="text-xs font-semibold text-sky-700">a</label>
                  <input
                    id="hero-a"
                    type="number"
                    min={-99}
                    max={99}
                    value={a}
                    onChange={(e) => {
                      clearTimers();
                      const v = Number(e.target.value);
                      setA(Number.isNaN(v) ? 0 : Math.max(-99, Math.min(99, v)));
                      setPhase("idle");
                    }}
                    className="w-14 rounded-xl border border-sky-200 bg-white px-2 py-1.5 text-center font-mono text-sm font-bold text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
                <span className="font-mono text-sm font-bold text-slate-400">,</span>
                <div className="flex items-center gap-2">
                  <label htmlFor="hero-b" className="text-xs font-semibold text-sky-700">b</label>
                  <input
                    id="hero-b"
                    type="number"
                    min={-99}
                    max={99}
                    value={b}
                    onChange={(e) => {
                      clearTimers();
                      const v = Number(e.target.value);
                      setB(Number.isNaN(v) ? 0 : Math.max(-99, Math.min(99, v)));
                      setPhase("idle");
                    }}
                    className="w-14 rounded-xl border border-sky-200 bg-white px-2 py-1.5 text-center font-mono text-sm font-bold text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>
                <button
                  type="button"
                  onClick={runPreview}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-700"
                >
                  <PlayIcon className="h-3 w-3" />
                  실행
                </button>
              </div>

              {/* Visual Diagram */}
              <div className="stage-grid relative mt-4 overflow-x-auto rounded-2xl border border-slate-200/70 bg-slate-50/60 p-4">
                <div className="flex min-w-[260px] items-center justify-between gap-2">
                  {/* Inputs */}
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-[10px] font-bold tracking-wide text-sky-700 uppercase">
                      입력값
                    </span>
                    <div
                      className={`flex h-10 w-12 items-center justify-center rounded-xl border-2 border-sky-300 bg-sky-50 font-mono text-sm font-bold text-sky-800 shadow-xs transition-transform duration-300 ${
                        phase === "in" ? "translate-x-2 scale-105" : ""
                      }`}
                    >
                      {a}
                    </div>
                    <div
                      className={`flex h-10 w-12 items-center justify-center rounded-xl border-2 border-sky-300 bg-sky-50 font-mono text-sm font-bold text-sky-800 shadow-xs transition-transform duration-300 ${
                        phase === "in" ? "translate-x-2 scale-105" : ""
                      }`}
                    >
                      {b}
                    </div>
                  </div>

                  {/* Connector arrow */}
                  <div className="h-0.5 flex-1 bg-gradient-to-r from-sky-300 to-indigo-400" />

                  {/* Function Box */}
                  <div
                    className={`relative flex min-w-[126px] flex-col items-center rounded-2xl border-2 px-3 py-4 transition-all duration-300 ${
                      phase === "calc"
                        ? "scale-105 border-indigo-500 bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                        : "border-indigo-300 bg-white text-slate-900 shadow-sm"
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        phase === "calc" ? "text-indigo-200" : "text-indigo-600"
                      }`}
                    >
                      def add(a, b)
                    </span>
                    <span className="mt-1.5 font-mono text-sm font-extrabold">
                      {phase === "calc" ? `${a} + ${b}` : "a + b"}
                    </span>
                    <span
                      className={`mt-1 text-[10px] font-medium ${
                        phase === "calc" ? "text-indigo-100" : "text-slate-400"
                      }`}
                    >
                      {phase === "calc" ? "계산 중..." : "처리 상자"}
                    </span>
                  </div>

                  {/* Connector arrow */}
                  <div className="h-0.5 flex-1 bg-gradient-to-r from-indigo-400 to-emerald-400" />

                  {/* Output */}
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-[10px] font-bold tracking-wide text-emerald-700 uppercase">
                      반환값
                    </span>
                    <div
                      className={`flex h-12 min-w-[52px] items-center justify-center rounded-xl border-2 px-2 font-mono text-base font-extrabold transition-all duration-300 ${
                        phase === "out"
                          ? "scale-105 border-emerald-400 bg-emerald-50 text-emerald-700 shadow-md shadow-emerald-500/15"
                          : "border-dashed border-slate-300 bg-white text-slate-300"
                      }`}
                    >
                      {phase === "out" ? sum : "?"}
                    </div>
                  </div>
                </div>

                {/* Code caption */}
                <div className="mt-4 rounded-xl bg-[#0F172A] px-3.5 py-2.5 text-center font-mono text-xs text-slate-200">
                  <span className="text-slate-400">result = </span>
                  <span className="text-indigo-300">add</span>
                  <span className="text-slate-400">(</span>
                  <span className="text-sky-300">{a}</span>
                  <span className="text-slate-400">, </span>
                  <span className="text-sky-300">{b}</span>
                  <span className="text-slate-400">)</span>
                  <span className="mx-2 text-slate-600">→</span>
                  <span className="font-bold text-emerald-300">
                    {phase === "out" ? sum : "..."}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6-Step Roadmap Strip */}
        <div className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {NAV_MODULES.map((mod) => (
            <a
              key={mod.id}
              href={mod.href}
              className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white/90 p-3.5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-indigo-600">
                  STEP {mod.step}
                </span>
                <ArrowRightIcon className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
              </div>
              <p className="mt-2 text-sm font-bold text-slate-800">
                {mod.title}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

