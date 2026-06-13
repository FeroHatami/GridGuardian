import { AlertTriangle } from "lucide-react";

import { StatusBadge } from "@/components/ui/StatusBadge";

export function RiskCard({
  title,
  status,
  value,
  description
}: {
  title: string;
  status: string;
  value: string;
  description: string;
}) {
  return (
    <article className="panel rounded-lg p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-white">{title}</div>
          <div className="mt-1 text-sm text-slate-400">{description}</div>
        </div>
        <AlertTriangle className="text-amber" size={20} />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-2xl font-bold text-white">{value}</span>
        <StatusBadge status={status} />
      </div>
    </article>
  );
}

