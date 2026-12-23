"use client";

import { NAV_MODULES, type ModuleId } from "@/lib/types";
import { CheckIcon } from "./Icons";

interface HeaderProps {
  completedModules: ModuleId[];
  quizScore: number | null;
}

export default function Header({ completedModules, quizScore }: HeaderProps) {
  const completedCount = completedModules.length;
  const totalCount = NAV_MODULES.length;
  const percent = Math.round((completedCount / totalCount) * 100);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <a href="#top" className="group flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 font-mono text-sm font-bold text-white shadow-sm shadow-indigo-500/30 transition group-hover:scale-105">
            f(x)
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-slate-900">
              Function Lab
            </p>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              파이썬 함수 시각화 연구실
            </p>
          </div>
        </a>

        {/* Navigation Pills */}
        <nav
          aria-label="학습 목차"
          className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50/90 p-1 lg:flex"
        >
          {NAV_MODULES.map((mod) => {
            const done = completedModules.includes(mod.id as ModuleId);
            return (
              <a
                key={mod.id}
                href={mod.href}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap text-slate-600 transition hover:bg-white hover:text-slate-900 hover:shadow-xs"
              >
                {done ? (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <CheckIcon className="h-2.5 w-2.5" />
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-slate-400">
                    {mod.step}
                  </span>
                )}
                <span>{mod.shortLabel}</span>
              </a>
            );
          })}
          <a
            href="#quiz"
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            <span>퀴즈</span>
            {quizScore !== null ? (
              <span className="rounded-full bg-white/20 px-1.5 text-[10px] tabular-nums">
                {quizScore}점
              </span>
            ) : null}
          </a>
        </nav>

        {/* Progress Indicator */}
        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <span className="text-xs font-semibold text-slate-500">
              학습 진도
            </span>
            <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-200/80">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="font-mono text-xs font-bold text-slate-700 tabular-nums">
              {completedCount}/{totalCount}
            </span>
          </div>

          <a
            href="#quiz"
            className="inline-flex items-center rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 lg:hidden"
          >
            퀴즈{quizScore !== null ? ` ${quizScore}점` : ""}
          </a>
        </div>
      </div>
    </header>
  );
}

