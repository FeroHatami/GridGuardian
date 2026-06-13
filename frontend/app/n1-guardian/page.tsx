"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, GitBranch, ShieldAlert, Zap } from "lucide-react";

import { ExplanationCard } from "@/components/cards/ExplanationCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { RiskCard } from "@/components/cards/RiskCard";
import { LoadingComparisonChart } from "@/components/charts/LoadingComparisonChart";
import { PageShell } from "@/components/layout/PageShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GridGuardianApi } from "@/lib/api";
import { loading } from "@/lib/format";
import type { N1Report } from "@/lib/types";

export default function N1GuardianPage() {
  const [data, setData] = useState<N1Report | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    GridGuardianApi.n1Guardian()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load N-1 Guardian"));
  }, []);

  return (
    <PageShell
      eyebrow="GridGuardian N-1 Guardian"
      title="Contingency screening and corrective action validation"
      description="GridGuardian screens N-1 contingencies, ranks dangerous failures, tests corrective actions, and explains the recommendation before the operator acts."
    >
      {!data && !error && <LoadingState />}
      {error && <ErrorState message={error} />}
      {data && (
        <div className="grid-page">
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Selected Outage" value={data.selected_outage} detail="Highest ranked contingency" icon={<GitBranch />} tone="red" />
            <MetricCard label="Worst Overloaded Line" value={data.worst_overloaded_line} detail="Critical post-outage corridor" icon={<AlertTriangle />} tone="red" />
            <MetricCard label="Before Loading" value={loading(data.before_loading)} detail="Maximum overloaded ratio" icon={<ShieldAlert />} tone="red" />
            <MetricCard label="After Loading" value={loading(data.after_loading)} detail="After first corrective action" icon={<CheckCircle2 />} tone="amber" />
          </section>

          {data.after_loading > 1.0 && (
            <div className="rounded-lg border border-amber/40 bg-amber/10 p-4 text-sm text-amber">
              Stage 1 reduces risk, but the grid is not fully safe until staged flexibility is applied.
            </div>
          )}

          {data.stage_two_is_safe && data.stage_two_loading && (
            <div className="rounded-lg border border-green/40 bg-green/10 p-4 text-sm text-green">
              Safe after staged plan: smart charging, 10 MW AI workload deferral, and local storage reduce loading to {loading(data.stage_two_loading)}.
            </div>
          )}

          <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
            <LoadingComparisonChart before={data.before_loading} after={data.after_loading} />
            <div className="panel rounded-lg p-4">
              <div className="mb-4">
                <div className="font-semibold text-white">Top Dangerous Contingencies</div>
                <div className="tiny-label">N-1 ranking by maximum loading</div>
              </div>
              <div className="space-y-3">
                {data.top_contingencies.map((item) => (
                  <div key={item.line} className="grid gap-3 rounded-md border border-white/10 bg-white/[0.03] p-3 md:grid-cols-[1fr_auto_auto] md:items-center">
                    <div>
                      <div className="font-semibold text-white">{item.line}</div>
                      <div className="mt-1 text-xs text-slate-400">{item.affected_area}</div>
                    </div>
                    <div className="text-lg font-bold text-white">{loading(item.max_loading)}</div>
                    <StatusBadge status={item.risk} />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-4">
            <RiskCard title="Recommended Corrective Action" status="warning" value="Stage 1" description={data.recommended_action} />
            <RiskCard title="Risk Reduction" status={data.is_fully_safe ? "stable" : "warning"} value={`${data.risk_reduction_pct}%`} description="First-step reduction in maximum loading" />
            <RiskCard title="Solver Status" status="corrected" value="Validated" description={data.solver_status.replaceAll("_", " ")} />
            {data.stage_two_action && (
              <RiskCard
                title="Stage 2 Safe Plan"
                status={data.stage_two_is_safe ? "corrected" : "warning"}
                value={data.stage_two_loading ? loading(data.stage_two_loading) : "Queued"}
                description={data.stage_two_action}
              />
            )}
          </section>

          <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
            <ExplanationCard text={data.explanation} />
            <article className="panel rounded-lg p-5">
              <div className="mb-3 flex items-center gap-2 text-white">
                <Zap size={18} className="text-green" />
                <h3 className="font-semibold">Next Operator Action</h3>
              </div>
              <p className="text-sm leading-7 text-slate-300">{data.next_operator_action}</p>
            </article>
          </section>
        </div>
      )}
    </PageShell>
  );
}
