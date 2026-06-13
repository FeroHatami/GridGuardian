import { Bot } from "lucide-react";

import { CopilotChat } from "@/components/copilot/CopilotChat";
import { PageShell } from "@/components/layout/PageShell";

export default function OperatorCopilotPage() {
  return (
    <PageShell
      eyebrow="GridGuardian Operator Copilot"
      title="Explain validated grid decisions to a human operator"
      description="The Copilot answers from GridGuardian reports, cites tools and sources, and keeps every recommendation in Decision Support Mode."
    >
      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <CopilotChat />
        <aside className="panel rounded-lg p-5">
          <div className="mb-3 flex items-center gap-2 text-white">
            <Bot className="text-cyan" size={20} />
            <h2 className="font-semibold">Copilot Ground Rules</h2>
          </div>
          <div className="space-y-3 text-sm leading-6 text-slate-300">
            <p>GridGuardian is not a chatbot-first product. The Copilot explains validated system outputs for operators.</p>
            <p>Answers come from N-1 Guardian, GridFM Guardian, Command Center, Physics Engine, and Benchmark Lab data.</p>
            <p>It separates risk reduction from safe restoration and keeps the human operator accountable for approval.</p>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}

