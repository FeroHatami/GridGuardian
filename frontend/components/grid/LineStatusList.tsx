import type { LineStatus } from "@/lib/types";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { loading } from "@/lib/format";

export function LineStatusList({ lines }: { lines: LineStatus[] }) {
  return (
    <div className="panel rounded-lg p-4">
      <div className="mb-4">
        <div className="font-semibold text-white">Line Loading</div>
        <div className="tiny-label">Watched transmission corridors</div>
      </div>
      <div className="space-y-3">
        {lines.map((line) => (
          <div key={line.id} className="rounded-md border border-white/10 bg-white/[0.03] p-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-white">{line.id}</div>
                <div className="mt-1 text-xs text-slate-400">
                  {line.from} {"->"} {line.to}
                </div>
              </div>
              <StatusBadge status={line.status} />
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-cyan"
                style={{ width: `${Math.min(line.loading * 55, 100)}%` }}
              />
            </div>
            <div className="mt-2 text-sm text-slate-300">{loading(line.loading)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
