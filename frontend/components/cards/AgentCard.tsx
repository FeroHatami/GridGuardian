import type { RegionalAgent } from "@/lib/types";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { mw } from "@/lib/format";

export function AgentCard({ agent }: { agent: RegionalAgent }) {
  return (
    <article className="panel rounded-lg p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-white">{agent.name}</div>
          <div className="mt-1 text-xs text-slate-400">{agent.region}</div>
        </div>
        <StatusBadge status={agent.status} />
      </div>
      <div className="grid grid-cols-3 gap-2 text-sm">
        <div>
          <div className="tiny-label">Load</div>
          <div className="text-slate-100">{mw(agent.load_mw)}</div>
        </div>
        <div>
          <div className="tiny-label">Gen</div>
          <div className="text-slate-100">{mw(agent.generation_mw)}</div>
        </div>
        <div>
          <div className="tiny-label">Risk</div>
          <div className="text-slate-100">{agent.risk_score}</div>
        </div>
      </div>
      <p className="mt-3 text-sm leading-5 text-slate-400">{agent.last_action}</p>
    </article>
  );
}

