import type { CopilotAnswer } from "@/lib/types";

export function CopilotMessage({ answer }: { answer: CopilotAnswer }) {
  return (
    <article className="panel rounded-lg p-5">
      <div className="mb-3 tiny-label">GridGuardian Operator Copilot</div>
      <p className="text-sm leading-7 text-slate-200">{answer.answer}</p>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
          <div className="tiny-label">Confidence</div>
          <div className="mt-1 text-xl font-bold text-green">{Math.round(answer.confidence * 100)}%</div>
        </div>
        <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
          <div className="tiny-label">Tools Used</div>
          <div className="mt-1 text-sm text-slate-200">{answer.tools_used.join(", ")}</div>
        </div>
        <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
          <div className="tiny-label">Sources</div>
          <div className="mt-1 text-sm text-slate-200">{answer.sources.join(", ")}</div>
        </div>
      </div>
      <div className="mt-4 rounded-md border border-cyan/30 bg-cyan/10 p-3 text-sm text-slate-200">
        <span className="font-semibold text-cyan">Recommended next step: </span>
        {answer.recommended_next_step}
      </div>
    </article>
  );
}

