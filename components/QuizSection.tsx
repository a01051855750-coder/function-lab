"use client";

import { useRef, useState } from "react";
import { QUIZ_QUESTIONS } from "@/lib/quiz-data";
import type { ModuleId, QuizSubmitResponse } from "@/lib/types";
import CodeBlock from "./CodeBlock";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  RotateCcwIcon,
  TrophyIcon,
  XCircleIcon,
} from "./Icons";

interface QuizSectionProps {
  completedModules: ModuleId[];
  onScoreChange: (score: number | null) => void;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

export default function QuizSection({
  completedModules,
  onScoreChange,
}: QuizSectionProps) {
  const [studentId, setStudentId] = useState("");
  const [name, setName] = useState("");
  const [major, setMajor] = useState("");
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [comment1, setComment1] = useState("");
  const [comment2, setComment2] = useState("");

  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] =
    useState<QuizSubmitResponse | null>(null);

  // 빠른 연속 클릭으로 중복 POST 요청이 발생하지 않도록 ref 잠금을 함께 사용합니다.
  const submitLockRef = useRef(false);

  const answeredCount = QUIZ_QUESTIONS.filter((q) => Boolean(answers[q.id])).length;
  const filledInfoCount =
    (studentId.trim() ? 1 : 0) +
    (name.trim() ? 1 : 0) +
    (major.trim() ? 1 : 0);
  const filledCommentCount =
    (comment1.trim() ? 1 : 0) + (comment2.trim() ? 1 : 0);
  const totalCompletedFields =
    filledInfoCount + answeredCount + filledCommentCount;
  const totalRequiredFields = 3 + QUIZ_QUESTIONS.length + 2; // 10개 필수 항목

  const findMissingItems = (): string[] => {
    const missing: string[] = [];
    if (!studentId.trim()) missing.push("학번");
    if (!name.trim()) missing.push("이름");
    if (!major.trim()) missing.push("학과");

    for (const q of QUIZ_QUESTIONS) {
      if (!answers[q.id]) {
        missing.push(`${q.id}번 문항(${q.topicLabel})`);
      }
    }

    if (!comment1.trim()) missing.push("칭찬 코멘트 1");
    if (!comment2.trim()) missing.push("칭찬 코멘트 2");
    return missing;
  };

  const handleSelectOption = (questionId: number, optionId: string) => {
    if (submittedResult || isSubmitting) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setValidationError(null);
    setSubmitFailed(false);
  };

  const performSubmit = async () => {
    if (submitLockRef.current || isSubmitting || submittedResult) return;

    const missing = findMissingItems();
    if (missing.length > 0) {
      setValidationError(
        `아직 작성하지 않은 항목이 있습니다: ${missing.join(", ")}`
      );
      setSubmitFailed(false);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setValidationError(null);
    setSubmitFailed(false);

    try {
      const serializedAnswers: Record<string, string> = {};
      for (const q of QUIZ_QUESTIONS) {
        serializedAnswers[String(q.id)] = answers[q.id];
      }

      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: studentId.trim(),
          name: name.trim(),
          major: major.trim(),
          answers: serializedAnswers,
          comment1: comment1.trim(),
          comment2: comment2.trim(),
          completedModules,
        }),
      });

      const data = await res.json();

      // Google 스프레드시트에 실제 저장 성공(storage.status === "saved")이 확인된 경우에만 완료 처리합니다.
      if (
        !res.ok ||
        !data?.ok ||
        data?.storage?.status !== "saved"
      ) {
        setSubmitFailed(true);
        setValidationError(
          typeof data?.error === "string"
            ? data.error
            : "Google 스프레드시트 저장에 실패했습니다. 잠시 후 다시 시도해 주세요."
        );
        return;
      }

      const typed = data as QuizSubmitResponse;
      setSubmittedResult(typed);
      onScoreChange(typed.totalScore);
    } catch {
      setSubmitFailed(true);
      setValidationError(
        "서버와 통신하지 못했습니다. 네트워크와 개발 서버 상태를 확인한 뒤 다시 시도해 주세요."
      );
    } finally {
      setIsSubmitting(false);
      submitLockRef.current = false;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await performSubmit();
  };

  const handleReset = () => {
    setStudentId("");
    setName("");
    setMajor("");
    setAnswers({});
    setComment1("");
    setComment2("");
    setValidationError(null);
    setSubmitFailed(false);
    setSubmittedResult(null);
    onScoreChange(null);
  };

  return (
    <section id="quiz" className="scroll-mt-24 py-10 pb-16 sm:py-12 sm:pb-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-xl shadow-slate-900/[0.05]">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#0F172A] via-indigo-950 to-slate-900 px-6 py-6 text-white sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center rounded-full bg-indigo-500/25 px-3 py-1 font-mono text-xs font-bold text-indigo-200 ring-1 ring-indigo-400/30">
                  FINAL ASSIGNMENT · 기말과제 객관식 퀴즈
                </span>
                <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  파이썬 함수 이해도 확인 평가
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  4지선다형 5문항 (문항당 20점, 총점 100점) · 서버 자동 채점 후 Google 스프레드시트(&quot;응답&quot; 탭)에 저장됩니다.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-2.5 text-center backdrop-blur-sm">
                <p className="text-[11px] font-medium text-indigo-200">
                  {submittedResult ? "채점 결과" : "작성 현황"}
                </p>
                <p className="font-mono text-xl font-extrabold tabular-nums">
                  {submittedResult
                    ? `${submittedResult.totalScore} / ${submittedResult.maxScore}점`
                    : `${totalCompletedFields} / ${totalRequiredFields}`}
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            {/* POST-SUBMIT RESULT VIEW (Shown ONLY after real Google Sheets save succeeds) */}
            {submittedResult ? (
              <div className="animate-fade-up space-y-6">
                <div className="flex flex-col items-center rounded-3xl border border-slate-200/80 bg-slate-50/70 px-6 py-8 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-emerald-500 text-white shadow-lg shadow-indigo-500/25">
                    <TrophyIcon className="h-8 w-8" />
                  </div>
                  <p className="mt-4 text-xs font-bold tracking-wide text-emerald-600 uppercase">
                    제출 및 채점 완료
                  </p>
                  <h3 className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-5xl">
                    {submittedResult.totalScore}
                    <span className="ml-1 text-2xl font-bold text-slate-400">
                      / {submittedResult.maxScore}점
                    </span>
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-slate-600">
                    {submittedResult.student.name} ({submittedResult.student.studentId} ·{" "}
                    {submittedResult.student.major}) ·{" "}
                    <strong className="text-slate-900">
                      {submittedResult.correctCount} / {submittedResult.totalQuestions}문항 정답
                    </strong>
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-500">
                    제출 일시 (KST): {submittedResult.submittedDate}{" "}
                    {submittedResult.submittedTime}
                  </p>

                  {/* Confirmed Google Sheets Storage Status */}
                  <div className="mt-5 flex w-full max-w-2xl items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-xs leading-relaxed font-medium text-emerald-900">
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-extrabold">Google 스프레드시트 저장 완료</p>
                      <p className="mt-0.5">{submittedResult.storage.message}</p>
                    </div>
                  </div>
                </div>

                {/* Per-Question Correct / Incorrect Breakdown */}
                <div className="space-y-3">
                  <h4 className="text-base font-extrabold text-slate-900">
                    문항별 정오답 확인
                  </h4>

                  {submittedResult.results.map((result) => {
                    const question = QUIZ_QUESTIONS.find(
                      (q) => q.id === result.questionId
                    );
                    const chosenOpt = question?.options.find(
                      (o) => o.id === result.selectedOptionId
                    );
                    const letter =
                      OPTION_LETTERS[
                        ["a", "b", "c", "d"].indexOf(result.selectedOptionId)
                      ] ?? result.selectedOptionId.toUpperCase();

                    return (
                      <div
                        key={result.questionId}
                        className={`rounded-2xl border-2 p-4 sm:p-5 ${
                          result.isCorrect
                            ? "border-emerald-200 bg-emerald-50/50"
                            : "border-rose-200 bg-rose-50/50"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {result.isCorrect ? (
                              <CheckCircleIcon className="h-5 w-5 text-emerald-600" />
                            ) : (
                              <XCircleIcon className="h-5 w-5 text-rose-600" />
                            )}
                            <span className="font-mono text-xs font-extrabold text-slate-800">
                              Q{result.questionId}
                            </span>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                              {result.topicLabel}
                            </span>
                          </div>

                          <span
                            className={`rounded-full px-3 py-0.5 font-mono text-xs font-extrabold ${
                              result.isCorrect
                                ? "bg-emerald-600 text-white"
                                : "bg-rose-600 text-white"
                            }`}
                          >
                            {result.isCorrect ? "정답" : "오답"} ·{" "}
                            {result.earnedPoints}/{result.maxPoints}점
                          </span>
                        </div>

                        <p className="mt-2.5 text-xs font-semibold text-slate-700">
                          선택한 답:{" "}
                          <span className="font-mono font-bold text-slate-900">
                            {letter}. {chosenOpt?.label ?? result.selectedOptionId}
                          </span>
                        </p>

                        <p className="mt-2 rounded-xl bg-white/80 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                          {result.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
                  >
                    <RotateCcwIcon className="h-3.5 w-3.5" />
                    새 응답 작성하기
                  </button>
                </div>
              </div>
            ) : (
              /* PRE-SUBMIT ASSIGNMENT FORM */
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                {/* 1. Student Info Fields */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-slate-900">
                      1. 학생 정보 입력
                    </h3>
                    <span className="text-xs font-semibold text-slate-500">
                      모든 항목 필수 입력
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        학번 <span className="text-rose-500">*</span>
                      </span>
                      <input
                        type="text"
                        value={studentId}
                        onChange={(e) => {
                          setStudentId(e.target.value);
                          setValidationError(null);
                          setSubmitFailed(false);
                        }}
                        placeholder="예: 20261234"
                        maxLength={30}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        이름 <span className="text-rose-500">*</span>
                      </span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setValidationError(null);
                          setSubmitFailed(false);
                        }}
                        placeholder="예: 홍길동"
                        maxLength={30}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        학과 <span className="text-rose-500">*</span>
                      </span>
                      <input
                        type="text"
                        value={major}
                        onChange={(e) => {
                          setMajor(e.target.value);
                          setValidationError(null);
                          setSubmitFailed(false);
                        }}
                        placeholder="예: 컴퓨터공학과"
                        maxLength={50}
                        className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </label>
                  </div>
                </div>

                {/* 2. Five Multiple-Choice Questions (No Answers/Scores Shown) */}
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-slate-900">
                      2. 객관식 5문항 (각 20점 · 총 100점)
                    </h3>
                    <span className="rounded-full bg-indigo-50 px-3 py-1 font-mono text-xs font-bold text-indigo-700">
                      응답 완료 {answeredCount} / {QUIZ_QUESTIONS.length}
                    </span>
                  </div>

                  {QUIZ_QUESTIONS.map((question) => {
                    const selected = answers[question.id];
                    return (
                      <div
                        key={question.id}
                        className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 font-mono text-xs font-extrabold text-white">
                              {question.id}
                            </span>
                            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                              {question.topicLabel}
                            </span>
                          </div>
                          <span className="font-mono text-xs font-bold text-slate-400">
                            20점
                          </span>
                        </div>

                        <p className="text-sm font-bold leading-snug text-slate-900 sm:text-base">
                          {question.question}
                        </p>

                        <CodeBlock
                          title={`problem_0${question.id}.py`}
                          code={question.code}
                          accent="indigo"
                          compact
                        />

                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {question.options.map((opt, optIdx) => {
                            const isSelected = selected === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  handleSelectOption(question.id, opt.id)
                                }
                                className={`flex items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition ${
                                  isSelected
                                    ? "border-indigo-500 bg-indigo-50/80 text-indigo-950 ring-2 ring-indigo-500/20"
                                    : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/30"
                                }`}
                              >
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold transition ${
                                    isSelected
                                      ? "bg-indigo-600 text-white"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {OPTION_LETTERS[optIdx]}
                                </span>
                                <span
                                  className={`pt-0.5 text-sm leading-relaxed ${
                                    opt.isCode
                                      ? "font-mono font-semibold"
                                      : "font-semibold"
                                  }`}
                                >
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 3. Two Praise Comment Fields */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-6">
                  <div className="mb-4">
                    <h3 className="text-base font-extrabold text-slate-900">
                      3. 웹앱에 대한 칭찬 코멘트 (2개 필수)
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      이 학습 웹앱에서 좋았던 점이나 이해에 도움이 된 부분을 자유롭게 적어 주세요. (각 500자 이내)
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        칭찬 코멘트 1 <span className="text-rose-500">*</span>
                      </span>
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={comment1}
                        onChange={(e) => {
                          setComment1(e.target.value);
                          setValidationError(null);
                          setSubmitFailed(false);
                        }}
                        placeholder="예: return과 print 비교 애니메이션이 정말 이해하기 쉬웠어요!"
                        className="resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-slate-700">
                        칭찬 코멘트 2 <span className="text-rose-500">*</span>
                      </span>
                      <textarea
                        rows={3}
                        maxLength={500}
                        value={comment2}
                        onChange={(e) => {
                          setComment2(e.target.value);
                          setValidationError(null);
                          setSubmitFailed(false);
                        }}
                        placeholder="예: 리스트와 딕셔너리 값을 직접 바꿔보며 확인할 수 있어서 좋았어요!"
                        className="resize-none rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </label>
                  </div>
                </div>

                {/* Error & Retry Banner */}
                {validationError ? (
                  <div
                    role="alert"
                    className="animate-fade-up flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-xs leading-relaxed font-semibold text-rose-800 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <div>
                        <p className="font-extrabold">
                          {submitFailed
                            ? "제출 저장 실패 (입력 내용은 그대로 유지됩니다)"
                            : "필수 입력 확인"}
                        </p>
                        <p className="mt-0.5">{validationError}</p>
                      </div>
                    </div>

                    {submitFailed ? (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => void performSubmit()}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-rose-300"
                      >
                        <RotateCcwIcon className="h-3.5 w-3.5" />
                        다시 시도하기
                      </button>
                    ) : null}
                  </div>
                ) : null}

                {/* Submit Bar */}
                <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row">
                  <p className="text-xs font-medium text-slate-500">
                    제출 전에는 정답과 점수가 공개되지 않으며, Google 스프레드시트 저장이 성공해야 제출이 완료됩니다.
                  </p>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none sm:w-auto"
                  >
                    {isSubmitting ? "채점 및 시트 저장 중..." : "제출하고 자동 채점받기"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
