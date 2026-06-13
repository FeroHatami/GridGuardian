import type { ReactNode } from "react";

import { StatusBadge } from "@/components/ui/StatusBadge";

export function ModuleCard({
  name,
  status,
  description,
  icon
}: {
  name: string;
  status: string;
  description: string;
  icon?: ReactNode;
}) {
  return (
    <article className="panel rounded-lg p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="text-cyan">{icon}</div>
        <StatusBadge status="ok" label={status} />
      </div>
      <h3 className="font-semibold text-white">{name}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
    </article>
  );
}

