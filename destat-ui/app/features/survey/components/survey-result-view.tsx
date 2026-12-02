interface Question {
  question: string;
  options: readonly string[];
}
interface Answer {
  respondent: string;
  answers: readonly number[];
}

// 문항별로 각 선택지가 몇 번 선택되었는지 집계해 막대로 보여준다
export default function SurveyResultView({
  questions,
  answers,
}: {
  questions: readonly Question[];
  answers: readonly Answer[];
}) {
  const total = answers.length;
  return (
    <div className="grid grid-cols-2 gap-6">
      {questions.map((q, i) => {
        const counts = q.options.map(
          (_, j) => answers.filter((a) => a.answers[i] === j).length,
        );
        return (
          <div key={i} className="flex flex-col gap-1">
            <h2 className="font-bold">
              Q{i + 1}. {q.question}
            </h2>
            {q.options.map((o, j) => {
              const percent = total ? (counts[j] / total) * 100 : 0;
              return (
                <div key={j} className="relative">
                  <div className="w-full bg-gray-200 h-6 rounded-full overflow-hidden">
                    <div
                      className="bg-primary/30 h-6 rounded-full transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-between px-3 text-xs font-semibold text-neutral-600">
                    <span>{o}</span>
                    <span>
                      {counts[j]} ({percent.toFixed(0)}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
