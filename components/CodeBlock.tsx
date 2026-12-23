"use client";

import { tokenizePythonLine, TOKEN_CLASSES } from "@/lib/highlight";

interface CodeBlockProps {
  title?: string;
  code: string;
  /** 1-indexed line numbers to highlight as currently executing */
  activeLines?: number[];
  /** Accent color of the active line highlight */
  accent?: "indigo" | "sky" | "emerald" | "amber" | "violet" | "rose";
  /** Optional inline tag shown to the right of a specific 1-indexed line */
  lineBadges?: Partial<
    Record<
      number,
      {
        text: string;
        tone?: "indigo" | "emerald" | "amber" | "rose" | "sky" | "violet";
      }
    >
  >;
  compact?: boolean;
}

const ACTIVE_ROW_STYLES: Record<NonNullable<CodeBlockProps["accent"]>, string> = {
  indigo: "bg-indigo-500/20 border-l-indigo-400",
  sky: "bg-sky-500/20 border-l-sky-400",
  emerald: "bg-emerald-500/20 border-l-emerald-400",
  amber: "bg-amber-500/20 border-l-amber-400",
  violet: "bg-violet-500/20 border-l-violet-400",
  rose: "bg-rose-500/20 border-l-rose-400",
};

const ACTIVE_POINTER_STYLES: Record<NonNullable<CodeBlockProps["accent"]>, string> = {
  indigo: "text-indigo-300",
  sky: "text-sky-300",
  emerald: "text-emerald-300",
  amber: "text-amber-300",
  violet: "text-violet-300",
  rose: "text-rose-300",
};

const BADGE_STYLES = {
  indigo: "bg-indigo-500/25 text-indigo-200 border-indigo-400/30",
  sky: "bg-sky-500/25 text-sky-200 border-sky-400/30",
  emerald: "bg-emerald-500/25 text-emerald-200 border-emerald-400/30",
  amber: "bg-amber-500/25 text-amber-200 border-amber-400/30",
  violet: "bg-violet-500/25 text-violet-200 border-violet-400/30",
  rose: "bg-rose-500/25 text-rose-200 border-rose-400/30",
};

export default function CodeBlock({
  title = "example.py",
  code,
  activeLines = [],
  accent = "indigo",
  lineBadges = {},
  compact = false,
}: CodeBlockProps) {
  const lines = code.trimEnd().split("\n");
  const activeSet = new Set(activeLines);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0F172A] shadow-lg shadow-slate-900/10">
      {/* Editor Window Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#131D33] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span className="font-mono text-xs font-medium text-slate-400">{title}</span>
        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400">
          Python
        </span>
      </div>

      {/* Code Lines */}
      <div className={`code-scroll overflow-x-auto ${compact ? "py-2.5" : "py-3.5"}`}>
        <div className={`min-w-max font-mono ${compact ? "text-[13px] leading-6" : "text-[13.5px] leading-7"}`}>
          {lines.map((line, index) => {
            const lineNum = index + 1;
            const isActive = activeSet.has(lineNum);
            const tokens = tokenizePythonLine(line);
            const badge = lineBadges[lineNum];

            return (
              <div
                key={lineNum}
                className={`flex items-center justify-between gap-4 border-l-[3px] px-3.5 transition-all duration-200 ${
                  isActive
                    ? ACTIVE_ROW_STYLES[accent]
                    : "border-l-transparent hover:bg-white/[0.02]"
                }`}
              >
                <div className="flex items-center">
                  <span className="mr-2 w-3 select-none text-center text-[10px]">
                    {isActive ? (
                      <span className={ACTIVE_POINTER_STYLES[accent]}>▶</span>
                    ) : null}
                  </span>
                  <span
                    className={`mr-4 w-5 select-none text-right text-xs tabular-nums ${
                      isActive ? "font-semibold text-slate-200" : "text-slate-600"
                    }`}
                  >
                    {lineNum}
                  </span>
                  <code className="whitespace-pre">
                    {tokens.length === 0 ? (
                      <span>&nbsp;</span>
                    ) : (
                      tokens.map((tok, tIdx) => (
                        <span key={tIdx} className={TOKEN_CLASSES[tok.type]}>
                          {tok.value}
                        </span>
                      ))
                    )}
                  </code>
                </div>

                {badge ? (
                  <span
                    className={`animate-pop-in shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                      BADGE_STYLES[badge.tone ?? accent]
                    }`}
                  >
                    {badge.text}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
