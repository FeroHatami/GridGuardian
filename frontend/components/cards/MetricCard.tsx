import type { ReactNode } from "react";

export function MetricCard({
  label,
  value,
  detail,
  icon,
  tone = "cyan"
}: {
  label: string;
  value: string | number;
  detail: string;
  icon?: ReactNode;
  tone?: "cyan" | "green" | "amber" | "red";
}) {
  const color = {
    cyan: "text-cyan",
    green: "text-green",
    amber: "text-amber",
    red: "text-red"
  }[tone];

  return (
    <article className="panel rounded-lg p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="tiny-label">{label}</div>
        <div className={color}>{icon}</div>
      </div>
      <div className="break-words text-2xl font-bold leading-tight text-white md:text-3xl">{value}</div>
      <p className="mt-2 text-sm leading-5 text-slate-400">{detail}</p>
    </article>
  );
}
