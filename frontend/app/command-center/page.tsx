"use client";

import { useEffect, useState } from "react";
import { Activity, BatteryCharging, Gauge, ShieldAlert, Users, Zap } from "lucide-react";

import { AgentCard } from "@/components/cards/AgentCard";
import { ExplanationCard } from "@/components/cards/ExplanationCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { FrequencyChart } from "@/components/charts/FrequencyChart";
import { RiskTrendChart } from "@/components/charts/RiskTrendChart";
import { GridMap } from "@/components/grid/GridMap";
import { LineStatusList } from "@/components/grid/LineStatusList";
import { NetworkGraph } from "@/components/grid/NetworkGraph";
import { PageShell } from "@/components/layout/PageShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GridGuardianApi } from "@/lib/api";
import { mw } from "@/lib/format";
import type { CommandCenterData } from "@/lib/types";

export default function CommandCenterPage() {
  const [data, setData] = useState<CommandCenterData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    GridGuardianApi.commandCenter()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load command center"));
  }, []);

  return (
    <PageShell
      eyebrow="GridGuardian Command Center"
      title="Live operator dashboard for stressed grid states"
      description="GridGuardian monitors regional agents, safety corrections, grid frequency, and overload risk in one operator-first control room."
    >
      {!data && !error && <LoadingState />}
      {error && <ErrorState message={error} />}
      {data && (
        <div className="grid-page">
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Grid Health Score" value={data.grid_health_score} detail="Composite operational health" icon={<Gauge />} tone="green" />
            <MetricCard label="Frequency Stability" value={`${data.frequency_hz.toFixed(2)} Hz`} detail={data.frequency_status} icon={<Activity />} tone="amber" />
            <MetricCard label="Generation vs Load" value={`${mw(data.total_generation_mw)} / ${mw(data.total_load_mw)}`} detail="Evening ramp imbalance" icon={<Zap />} />
            <MetricCard label="Renewable Share" value={`${data.renewable_share_pct}%`} detail="Wind, solar, storage, hydro" icon={<BatteryCharging />} tone="green" />
            <MetricCard label="AI Factory Baseload" value={mw(data.ai_factory_baseload_mw ?? 42)} detail="Tucherpark initial connection case" icon={<BatteryCharging />} tone="amber" />
            <MetricCard label="EV Peak Load" value={mw(data.ev_peak_load_mw ?? 71.5)} detail="10,000 chargers at 65% utilization" icon={<Zap />} tone="amber" />
            <MetricCard label="Combined New Stress" value={mw(data.combined_new_stress_mw ?? 113.5)} detail="AI baseload + EV evening peak" icon={<ShieldAlert />} tone="red" />
            <MetricCard label="Grid Failure Risk" value={data.grid_failure_risk} detail="Tucherpark / Munich South corridor" icon={<ShieldAlert />} tone="red" />
            <MetricCard label="Active Regional Agents" value={data.active_agents} detail="Coordinating local observations" icon={<Users />} />
            <MetricCard label="Safety Corrections" value={data.safety_corrections} detail="Unsafe proposals corrected" icon={<ShieldAlert />} tone="amber" />
            <MetricCard label="System Reward" value={data.reward_score} detail="Current agent performance" icon={<Activity />} tone="green" />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
            <NetworkGraph lines={data.line_status} />
            <LineStatusList lines={data.line_status} />
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <FrequencyChart data={data.frequency_history} />
            <RiskTrendChart data={data.risk_history} />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
            <GridMap />
            <div className="panel rounded-lg p-4">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Safety Layer Events</div>
                  <div className="tiny-label">Recent corrections and blocks</div>
                </div>
                <StatusBadge status={data.grid_failure_risk} />
              </div>
              <div className="space-y-3">
                {data.safety_events.map((event) => (
                  <div key={`${event.time}-${event.message}`} className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                    <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                      <span>{event.time}</span>
                      <StatusBadge status={event.severity} />
                    </div>
                    <p className="text-sm text-slate-200">{event.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section>
            <div className="mb-3 font-semibold text-white">Regional Agent State</div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {data.regional_agents.map((agent) => (
                <AgentCard key={agent.name} agent={agent} />
              ))}
            </div>
          </section>

          <ExplanationCard text={data.explanation} />
        </div>
      )}
    </PageShell>
  );
}
