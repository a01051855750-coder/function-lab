const SUMMARY_ITEMS = [
  {
    step: "01",
    title: "기본 개념",
    syntax: "입력 → 처리 → 출력",
    rule: "재료를 넣어 규칙대로 처리하고 결과를 내보내는 기계",
    color: "border-indigo-200 bg-indigo-50/60 text-indigo-700",
  },
  {
    step: "02",
    title: "정의와 호출",
    syntax: "def greet():\n    ...",
    rule: "def는 설계도 저장, greet()는 실제 실행",
    color: "border-indigo-200 bg-indigo-50/60 text-indigo-700",
  },
  {
    step: "03",
    title: "매개변수·인수",
    syntax: "def add(a, b):\n    return a + b",
    rule: "인수가 순서대로 매개변수 칸에 들어감",
    color: "border-sky-200 bg-sky-50/60 text-sky-700",
  },
  {
    step: "04",
    title: "return vs print",
    syntax: "return value\nprint(value)",
    rule: "print는 화면 출력만, return은 값 재사용 가능",
    color: "border-emerald-200 bg-emerald-50/60 text-emerald-700",
  },
  {
    step: "05",
    title: "리스트 매개변수",
    syntax: "def avg(scores):\n    if len(scores) == 0:\n        return 0",
    rule: "리스트 전체가 한 매개변수로 전달되며 빈 리스트를 먼저 검사",
    color: "border-violet-200 bg-violet-50/60 text-violet-700",
  },
  {
    step: "06",
    title: "딕셔너리 매개변수",
    syntax: 'score = student["score"]\nif score >= 60: ...',
    rule: "키(key)로 값(value)을 꺼내 조건 판정 후 결과 반환",
    color: "border-amber-200 bg-amber-50/60 text-amber-800",
  },
];

export default function CheatSheet() {
  return (
    <section className="py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-xs font-bold tracking-wide text-indigo-600">
                QUICK RECAP
              </p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                퀴즈 전 한눈에 핵심 정리
              </h2>
            </div>
            <p className="text-xs font-medium text-slate-500">
              여섯 가지 핵심 규칙만 기억하면 5문항 만점도 거뜬해요!
            </p>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SUMMARY_ITEMS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4"
              >
                <span
                  className={`w-fit rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${item.color}`}
                >
                  {item.step}
                </span>
                <h3 className="mt-2.5 text-sm font-bold text-slate-900">
                  {item.title}
                </h3>
                <pre className="mt-2 overflow-x-auto rounded-xl bg-[#0F172A] px-2.5 py-2 font-mono text-[11px] leading-5 text-slate-200">
                  {item.syntax}
                </pre>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {item.rule}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
