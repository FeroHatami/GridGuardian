"use client";

import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Gauge, ShieldCheck, Timer, UserCheck } from "lucide-react";

import { ExplanationCard } from "@/components/cards/ExplanationCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { BenchmarkChart } from "@/components/charts/BenchmarkChart";
import { PageShell } from "@/components/layout/PageShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { GridGuardianApi } from "@/lib/api";
import type { BenchmarkReport } from "@/lib/types";

export default function AgentBenchmarkLabPage() {
  const [data, setData] = useState<BenchmarkReport | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    GridGuardianApi.benchmarks()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load benchmarks"));
  }, []);

  const best = data?.compared_agents.find((agent) => agent.name.toLowerCase() === "gridguardian agent");

  return (
    <PageShell
      eyebrow="GridGuardian Agent Benchmark Lab"
      title="Evaluate agents before trusting recommendations"
      description="GridGuardian evaluates agent behavior against baseline strategies before trusting recommendations."
    >
      {!data && !error && <LoadingState />}
      {error && <ErrorState message={error} />}
      {data && best && (
        <div className="grid-page">
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
            <MetricCard label="Survival Time" value={best.survival_time} detail="Full episode survived" icon={<Timer />} tone="green" />
            <MetricCard label="Overload Count" value={best.overload_count} detail="Lowest unsafe line events" icon={<AlertTriangle />} tone="green" />
            <MetricCard label="Safety Corrections" value={best.safety_corrections} detail="Corrections before trust" icon={<ShieldCheck />} />
            <MetricCard label="Frequency Deviation" value={best.frequency_deviation.toFixed(2)} detail="Hz average deviation" icon={<Gauge />} tone="green" />
            <MetricCard label="Reward" value={best.reward} detail="Best scored policy" icon={<Activity />} tone="green" />
            <MetricCard label="Operator Interventions" value={best.operator_interventions} detail="Human workload proxy" icon={<UserCheck />} tone="green" />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
            <BenchmarkChart data={data.compared_agents} />
            <div className="panel rounded-lg p-4">
              <div className="mb-4">
                <div className="font-semibold text-white">Comparison Table</div>
                <div className="tiny-label">Agent behavior under the same scenario</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="text-xs text-slate-400">
                    <tr>
                      <th className="py-2">Agent</th>
                      <th>Survival</th>
                      <th>Overloads</th>
                      <th>Corrections</th>
                      <th>Deviation</th>
                      <th>Reward</th>
                      <th>Case Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {data.compared_agents.map((agent) => (
                      <tr key={agent.name} className="text-slate-200">
                        <td className="py-3 font-semibold text-white">{agent.name}</td>
                        <td>{agent.survival_time}</td>
                        <td>{agent.overload_count}</td>
                        <td>{agent.safety_corrections}</td>
                        <td>{agent.frequency_deviation}</td>
                        <td>{agent.reward}</td>
                        <td className="max-w-[12rem] text-slate-300">{agent.case_result}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <ExplanationCard text={data.explanation} />
        </div>
      )}
    </PageShell>
  );
}
