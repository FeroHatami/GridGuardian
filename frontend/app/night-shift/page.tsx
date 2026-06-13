"use client";

import { useEffect, useState } from "react";
import { Moon, ShieldCheck, Timer, Zap } from "lucide-react";

import { ExplanationCard } from "@/components/cards/ExplanationCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { FrequencyChart } from "@/components/charts/FrequencyChart";
import { RiskTrendChart } from "@/components/charts/RiskTrendChart";
import { PageShell } from "@/components/layout/PageShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GridGuardianApi } from "@/lib/api";
import type { DataImportRegistry, NightShiftReport } from "@/lib/types";

export default function NightShiftPage() {
  const [report, setReport] = useState<NightShiftReport | null>(null);
  const [imports, setImports] = useState<DataImportRegistry>({ imports: [] });
  const [selectedImport, setSelectedImport] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function refresh() {
    GridGuardianApi.nightShiftReport().then(setReport).catch(() => null);
    GridGuardianApi.dataImports().then(setImports).catch(() => null);
  }

  useEffect(refresh, []);

  async function startShift() {
    setLoading(true);
    setError("");
    try {
      const next = await GridGuardianApi.startNightShift(selectedImport || undefined);
      setReport(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Night Shift failed");
    } finally {
      setLoading(false);
    }
  }

  const eventCount = report?.timeline.length ?? 0;
  const interventions = report?.safety_interventions.length ?? 0;

  return (
    <PageShell
      eyebrow="GridGuardian Night Shift"
      title="Autonomous overnight supervision simulation"
      description="Autonomous simulation mode for overnight grid supervision."
    >
      <div className="grid-page">
        <section className="panel rounded-lg p-5">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-white">
                <Moon className="text-cyan" size={20} />
                <h2 className="font-semibold">22:00-06:00 Simulation</h2>
              </div>
              <p className="text-sm leading-6 text-slate-300">
                Agents simulate load change, renewable output, frequency movement, line risk, safety correction, N-1 triggers, and morning handoff.
              </p>
              <select
                className="mt-4 min-h-11 rounded-md border border-white/10 bg-black/30 px-3 text-sm text-white"
                onChange={(event) => setSelectedImport(event.target.value)}
                value={selectedImport}
              >
                <option value="">Use default evening-ramp scenario</option>
                {imports.imports.map((item) => (
                  <option key={item.import_id} value={item.import_id}>
                    {item.filename} ({item.schema})
                  </option>
                ))}
              </select>
            </div>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-green/40 bg-green/15 px-4 text-sm font-semibold text-green"
              onClick={startShift}
              type="button"
            >
              <Moon size={16} />
              Start Night Shift
            </button>
          </div>
        </section>

        {loading && <LoadingState label="Running autonomous overnight simulation" />}
        {error && <ErrorState message={error} />}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Shift Status" value={report?.status ?? "idle"} detail={report?.shift_window ?? "22:00-06:00"} icon={<Timer />} tone={report?.status === "completed" ? "green" : "cyan"} />
          <MetricCard label="Timeline Events" value={eventCount} detail="Autonomous event log entries" icon={<Zap />} />
          <MetricCard label="Safety Interventions" value={interventions} detail="Corrections before trust" icon={<ShieldCheck />} tone="amber" />
          <MetricCard label="Latest Risk" value={report?.timeline.at(-1)?.risk ?? "idle"} detail="Most recent simulated state" icon={<Moon />} tone="amber" />
        </section>

        {report && (
          <>
            <section className="grid gap-4 xl:grid-cols-2">
              <FrequencyChart data={report.frequency_history} />
              <RiskTrendChart data={report.risk_history} />
            </section>

            <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="panel rounded-lg p-4">
                <div className="mb-4 font-semibold text-white">Autonomous Timeline</div>
                <div className="space-y-3">
                  {report.timeline.map((item) => (
                    <div key={`${item.time}-${item.agent}`} className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <div className="font-semibold text-white">{item.time} · {item.agent}</div>
                        <StatusBadge status={item.risk} />
                      </div>
                      <p className="text-sm text-slate-300">{item.event}</p>
                      <p className="mt-1 text-sm text-cyan">{item.action}</p>
                      <p className="mt-1 text-xs text-slate-400">{item.operator_note}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-4">
                <div className="panel rounded-lg p-4">
                  <div className="mb-4 font-semibold text-white">Agent Action Cards</div>
                  <div className="space-y-3">
                    {report.agent_decisions.slice(-5).map((item) => (
                      <div key={`${item.time}-${item.agent}`} className="rounded-md border border-white/10 bg-white/[0.03] p-3 text-sm">
                        <div className="font-semibold text-white">{item.agent}</div>
                        <div className="mt-1 text-slate-300">{item.decision}</div>
                        <div className="mt-1 text-xs text-slate-400">{item.result}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="panel rounded-lg p-4">
                  <div className="mb-4 font-semibold text-white">Safety Intervention List</div>
                  <div className="space-y-2">
                    {report.safety_interventions.map((item) => (
                      <div key={`${item.time}-${item.agent}`} className="rounded-md border border-amber/30 bg-amber/10 p-3 text-sm text-slate-200">
                        {item.time}: {item.intervention}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
            <ExplanationCard title="Morning Operator Report" text={report.morning_report} />
          </>
        )}
      </div>
    </PageShell>
  );
}

