"use client";

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "./Icons";

interface StepControlsProps {
  step: number;
  totalSteps: number;
  isPlaying: boolean;
  stepTitle: string;
  stepDescription: string;
  accent?: "indigo" | "sky" | "emerald" | "violet" | "amber";
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onSelectStep: (idx: number) => void;
}

const ACCENT_STYLES = {
  indigo: {
    pill: "bg-indigo-600 text-white hover:bg-indigo-700",
    dot: "bg-indigo-600",
    badge: "bg-indigo-100 text-indigo-700",
    box: "border-indigo-100 bg-indigo-50/70",
  },
  sky: {
    pill: "bg-sky-600 text-white hover:bg-sky-700",
    dot: "bg-sky-600",
    badge: "bg-sky-100 text-sky-700",
    box: "border-sky-100 bg-sky-50/70",
  },
  emerald: {
    pill: "bg-emerald-600 text-white hover:bg-emerald-700",
    dot: "bg-emerald-600",
    badge: "bg-emerald-100 text-emerald-700",
    box: "border-emerald-100 bg-emerald-50/70",
  },
  violet: {
    pill: "bg-violet-600 text-white hover:bg-violet-700",
    dot: "bg-violet-600",
    badge: "bg-violet-100 text-violet-700",
    box: "border-violet-100 bg-violet-50/70",
  },
  amber: {
    pill: "bg-amber-600 text-white hover:bg-amber-700",
    dot: "bg-amber-600",
    badge: "bg-amber-100 text-amber-800",
    box: "border-amber-200/70 bg-amber-50/70",
  },
};

export default function StepControls({
  step,
  totalSteps,
  isPlaying,
  stepTitle,
  stepDescription,
  accent = "indigo",
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
  onSelectStep,
}: StepControlsProps) {
  const styles = ACCENT_STYLES[accent];
  const isFinished = step >= totalSteps - 1;

  return (
    <div className="space-y-3">
      {/* Narration Banner */}
      <div
        key={`${step}-${stepTitle}`}
        className={`animate-fade-up rounded-2xl border px-4 py-3.5 ${styles.box}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${styles.badge}`}
          >
            단계 {step + 1} / {totalSteps}
          </span>
          <h4 className="text-sm font-bold text-slate-900">{stepTitle}</h4>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
          {stepDescription}
        </p>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePlay}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold shadow-sm transition ${styles.pill}`}
          >
            {isPlaying ? (
              <>
                <PauseIcon className="h-3.5 w-3.5" />
                일시정지
              </>
            ) : (
              <>
                <PlayIcon className="h-3.5 w-3.5" />
                {isFinished ? "다시 실행" : "실행"}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrev}
            disabled={step === 0}
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            이전
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={step >= totalSteps - 1}
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            다음
            <ChevronRightIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcwIcon className="h-3.5 w-3.5" />
            초기화
          </button>
        </div>

        {/* Step Dots */}
        <div className="flex items-center gap-1.5" role="tablist" aria-label="실행 단계 선택">
          {Array.from({ length: totalSteps }).map((_, idx) => {
            const active = idx === step;
            const passed = idx < step;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectStep(idx)}
                aria-label={`${idx + 1}단계로 이동`}
                className={`h-2 rounded-full transition-all duration-200 ${
                  active
                    ? `w-6 ${styles.dot}`
                    : passed
                      ? `w-2.5 ${styles.dot} opacity-35`
                      : "w-2 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
