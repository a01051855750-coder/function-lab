"use client";

import type { ReactNode } from "react";
import type { ModuleId } from "@/lib/types";
import { CheckCircleIcon, LightbulbIcon } from "./Icons";

interface ModuleShellProps {
  id: string;
  moduleId: ModuleId;
  stepLabel: string;
  title: string;
  subtitle: string;
  keyRule: string;
  accent?: "indigo" | "sky" | "emerald" | "violet" | "amber";
  completed: boolean;
  onToggleComplete: (id: ModuleId) => void;
  children: ReactNode;
}

const ACCENT_MAP = {
  indigo: {
    badge: "bg-indigo-100 text-indigo-700 border-indigo-200/80",
    tipBg: "bg-indigo-50/70 border-indigo-100 text-indigo-900",
    tipIcon: "text-indigo-600",
    stripe: "from-indigo-500 to-sky-500",
  },
  sky: {
    badge: "bg-sky-100 text-sky-700 border-sky-200/80",
    tipBg: "bg-sky-50/70 border-sky-100 text-sky-900",
    tipIcon: "text-sky-600",
    stripe: "from-sky-500 to-cyan-500",
  },
  emerald: {
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200/80",
    tipBg: "bg-emerald-50/70 border-emerald-100 text-emerald-900",
    tipIcon: "text-emerald-600",
    stripe: "from-emerald-500 to-teal-500",
  },
  violet: {
    badge: "bg-violet-100 text-violet-700 border-violet-200/80",
    tipBg: "bg-violet-50/70 border-violet-100 text-violet-900",
    tipIcon: "text-violet-600",
    stripe: "from-violet-500 to-indigo-500",
  },
  amber: {
    badge: "bg-amber-100 text-amber-800 border-amber-200/80",
    tipBg: "bg-amber-50/70 border-amber-200/70 text-amber-950",
    tipIcon: "text-amber-600",
    stripe: "from-amber-500 to-orange-500",
  },
};

export default function ModuleShell({
  id,
  moduleId,
  stepLabel,
  title,
  subtitle,
  keyRule,
  accent = "indigo",
  completed,
  onToggleComplete,
  children,
}: ModuleShellProps) {
  const styles = ACCENT_MAP[accent];

  return (
    <section id={id} className="scroll-mt-24 py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <article className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-xl shadow-slate-900/[0.04]">
          {/* Subtle top gradient hairline */}
          <div className={`h-1 w-full bg-gradient-to-r ${styles.stripe}`} />

          <div className="p-5 sm:p-8">
            {/* Section Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs font-bold tracking-wide ${styles.badge}`}
                  >
                    {stepLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                    동작 시뮬레이션 (실제 Python 실행 아님)
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  {subtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onToggleComplete(moduleId)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition ${
                  completed
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-900"
                }`}
              >
                <CheckCircleIcon
                  className={`h-4 w-4 ${completed ? "text-emerald-600" : "text-slate-400"}`}
                />
                <span>{completed ? "학습 완료됨" : "이해했어요!"}</span>
              </button>
            </div>

            {/* Interactive Module Body */}
            <div className="mt-6">{children}</div>

            {/* Bottom Key Takeaway Strip */}
            <div
              className={`mt-6 flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${styles.tipBg}`}
            >
              <LightbulbIcon className={`mt-0.5 h-5 w-5 shrink-0 ${styles.tipIcon}`} />
              <p className="text-sm font-medium leading-relaxed">
                <strong className="mr-1.5 font-extrabold">핵심 포인트</strong>
                {keyRule}
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
