export function QuestionQuickActions({
  questions,
  onSelect
}: {
  questions: string[];
  onSelect: (question: string) => void;
}) {
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {questions.map((question) => (
        <button
          key={question}
          className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-3 text-left text-sm text-slate-200 transition hover:border-cyan/40 hover:bg-cyan/10"
          onClick={() => onSelect(question)}
          type="button"
        >
          {question}
        </button>
      ))}
    </div>
  );
}

