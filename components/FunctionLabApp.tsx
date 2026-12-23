"use client";

import { useCallback, useState } from "react";
import type { ModuleId } from "@/lib/types";
import Header from "./Header";
import HeroSection from "./HeroSection";
import Module0Basics from "./modules/Module0Basics";
import Module1DefCall from "./modules/Module1DefCall";
import Module2Params from "./modules/Module2Params";
import Module3ReturnPrint from "./modules/Module3ReturnPrint";
import Module4ListParam from "./modules/Module4ListParam";
import Module5DictParam from "./modules/Module5DictParam";
import CheatSheet from "./CheatSheet";
import QuizSection from "./QuizSection";

export default function FunctionLabApp() {
  const [completedModules, setCompletedModules] = useState<ModuleId[]>([]);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  const handleToggleComplete = useCallback((id: ModuleId) => {
    setCompletedModules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleMarkComplete = useCallback((id: ModuleId) => {
    setCompletedModules((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header completedModules={completedModules} quizScore={quizScore} />

      <main className="flex-1">
        <HeroSection />

        <div className="space-y-1">
          <Module0Basics
            completed={completedModules.includes("basics")}
            onToggleComplete={handleToggleComplete}
            onMarkComplete={handleMarkComplete}
          />
          <Module1DefCall
            completed={completedModules.includes("def-call")}
            onToggleComplete={handleToggleComplete}
            onMarkComplete={handleMarkComplete}
          />
          <Module2Params
            completed={completedModules.includes("params")}
            onToggleComplete={handleToggleComplete}
            onMarkComplete={handleMarkComplete}
          />
          <Module3ReturnPrint
            completed={completedModules.includes("return-print")}
            onToggleComplete={handleToggleComplete}
            onMarkComplete={handleMarkComplete}
          />
          <Module4ListParam
            completed={completedModules.includes("list")}
            onToggleComplete={handleToggleComplete}
            onMarkComplete={handleMarkComplete}
          />
          <Module5DictParam
            completed={completedModules.includes("dict")}
            onToggleComplete={handleToggleComplete}
            onMarkComplete={handleMarkComplete}
          />
        </div>

        <CheatSheet />

        <QuizSection
          completedModules={completedModules}
          onScoreChange={setQuizScore}
        />
      </main>

      <footer className="border-t border-slate-200/80 bg-white/80 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 font-mono text-[11px] font-bold text-white">
              f(x)
            </span>
            <p className="text-xs font-medium text-slate-600">
              <strong className="font-bold text-slate-900">Function Lab</strong>{" "}
              · 파이썬 입문자를 위한 함수 시각화 학습 웹앱
            </p>
          </div>

          <a
            href="#top"
            className="text-xs font-semibold text-slate-500 transition hover:text-indigo-600"
          >
            맨 위로 올라가기 ↑
          </a>
        </div>
      </footer>
    </div>
  );
}
