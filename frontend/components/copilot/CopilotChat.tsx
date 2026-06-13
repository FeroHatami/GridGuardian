"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";

import { CopilotMessage } from "@/components/copilot/CopilotMessage";
import { QuestionQuickActions } from "@/components/copilot/QuestionQuickActions";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { GridGuardianApi } from "@/lib/api";
import type { CopilotAnswer } from "@/lib/types";

export function CopilotChat() {
  const [examples, setExamples] = useState<string[]>([]);
  const [question, setQuestion] = useState("What is the most dangerous contingency?");
  const [answer, setAnswer] = useState<CopilotAnswer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    GridGuardianApi.copilotExamples()
      .then(setExamples)
      .catch(() => setError("Could not load quick questions from GridGuardian backend."));
  }, []);

  async function ask(nextQuestion = question) {
    setLoading(true);
    setError("");
    setQuestion(nextQuestion);
    try {
      const result = await GridGuardianApi.askCopilot(nextQuestion);
      setAnswer(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Copilot request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="panel rounded-lg p-4">
        <label className="tiny-label" htmlFor="copilot-question">
          Operator Question
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            id="copilot-question"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="min-h-11 flex-1 rounded-md border border-white/10 bg-black/30 px-3 text-sm text-white outline-none transition focus:border-cyan/60"
          />
          <button
            onClick={() => ask()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-green/40 bg-green/15 px-4 text-sm font-semibold text-green transition hover:bg-green/20"
            type="button"
          >
            <Send size={16} />
            Ask
          </button>
        </div>
      </div>

      {examples.length > 0 && <QuestionQuickActions questions={examples} onSelect={ask} />}
      {loading && <LoadingState label="Asking GridGuardian Operator Copilot" />}
      {error && <ErrorState message={error} />}
      {answer && <CopilotMessage answer={answer} />}
    </div>
  );
}
