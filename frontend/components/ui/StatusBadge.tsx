import clsx from "clsx";

import { statusColors } from "@/lib/constants";

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const key = status.toLowerCase();
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-md border px-2 py-1 text-xs font-semibold",
        statusColors[key] ?? "border-white/20 bg-white/10 text-slate-200"
      )}
    >
      {label ?? status}
    </span>
  );
}

