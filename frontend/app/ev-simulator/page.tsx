"use client";

import { useEffect, useState } from "react";
import { BatteryCharging, Car, FileText, Route, Zap } from "lucide-react";
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { ExplanationCard } from "@/components/cards/ExplanationCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { PageShell } from "@/components/layout/PageShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GridGuardianApi } from "@/lib/api";
import { loading, mw } from "@/lib/format";
import type { EVSimulatorInput, EVSimulatorResult } from "@/lib/types";

const defaultInput: EVSimulatorInput = {
  zone: "Munich South",
  charger_count: 10000,
  charger_power_kw: 11,
  utilization_pct: 65,
  start_hour: 18,
  end_hour: 23,
  smart_charging_enabled: false,
  v2g_enabled: false
};

export default function EVSimulatorPage() {
  const [form, setForm] = useState<EVSimulatorInput>(defaultInput);
  const [result, setResult] = useState<EVSimulatorResult | null>(null);
  const [loadingRun, setLoadingRun] = useState(false);
  const [error, setError] = useState("");
  const [handoffStatus, setHandoffStatus] = useState("");
  const [reportStatus, setReportStatus] = useState("");

  useEffect(() => {
    GridGuardianApi.evScenarios()
      .then((data) => setResult(data.latest_result))
      .catch(() => null);
  }, []);

  function update<K extends keyof EVSimulatorInput>(key: K, value: EVSimulatorInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function runScenario() {
    setLoadingRun(true);
    setError("");
    setHandoffStatus("");
    setReportStatus("");
    try {
      setResult(await GridGuardianApi.runEvScenario(form));
    } catch (err) {
      setError(err instanceof Error ? err.message : "EV simulation failed");
    } finally {
      setLoadingRun(false);
    }
  }

  const comparison = result
    ? [
        { name: "Base", loading: result.max_loading_before },
        { name: "Unmanaged", loading: result.unmanaged_max_loading ?? result.max_loading_after },
        { name: "Smart", loading: result.smart_charging_max_loading ?? 1.24 },
        { name: "Staged", loading: result.staged_safe_loading ?? 0.94 }
      ]
    : [];

  return (
    <PageShell
      eyebrow="GridGuardian EV Scenario Simulator"
      title="Simulate AI Factory + EV connection pressure before approval"
      description="Model the fictional IsarGrid Tucherpark AI Factory baseload together with the Munich South 10,000-charger EV rollout, then route high-risk cases into GridFM and N-1 validation."
    >
      <div className="grid-page">
        <section className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
          <article className="panel rounded-lg p-5">
            <div className="mb-4 flex items-center gap-2 text-white">
              <Car className="text-cyan" size={20} />
              <h2 className="font-semibold">Input Panel</h2>
            </div>
            <div className="grid gap-3">
              <label className="text-sm text-slate-300">
                Zone
                <input className="mt-1 min-h-11 w-full rounded-md border border-white/10 bg-black/30 px-3 text-white" value={form.zone} onChange={(e) => update("zone", e.target.value)} />
              </label>
              {[
                ["charger_count", "Charger Count"],
                ["charger_power_kw", "Charger Power kW"],
                ["utilization_pct", "Utilization %"],
                ["start_hour", "Start Hour"],
                ["end_hour", "End Hour"]
              ].map(([key, label]) => (
                <label key={key} className="text-sm text-slate-300">
                  {label}
                  <input
                    className="mt-1 min-h-11 w-full rounded-md border border-white/10 bg-black/30 px-3 text-white"
                    type="number"
                    value={String(form[key as keyof EVSimulatorInput])}
                    onChange={(e) => update(key as keyof EVSimulatorInput, Number(e.target.value) as never)}
                  />
                </label>
              ))}
              <label className="flex items-center gap-3 text-sm text-slate-300">
                <input checked={form.smart_charging_enabled} onChange={(e) => update("smart_charging_enabled", e.target.checked)} type="checkbox" />
                Smart charging enabled
              </label>
              <label className="flex items-center gap-3 text-sm text-slate-300">
                <input checked={form.v2g_enabled} onChange={(e) => update("v2g_enabled", e.target.checked)} type="checkbox" />
                V2G enabled
              </label>
              <button className="mt-2 min-h-11 rounded-md border border-green/40 bg-green/15 px-4 text-sm font-semibold text-green" onClick={runScenario} type="button">
                Run EV Scenario
              </button>
            </div>
          </article>

          <div className="grid gap-4 md:grid-cols-2">
            <MetricCard label="AI Factory Baseload" value={mw(result?.ai_factory_baseload_mw ?? 42)} detail="Tucherpark initial connection" icon={<BatteryCharging />} tone="amber" />
            <MetricCard label="EV Peak Load" value={result ? mw(result.added_load_mw) : "71.5 MW"} detail="10,000 x 11 kW x 65%" icon={<Zap />} tone="amber" />
            <MetricCard label="Combined New Stress" value={mw(result?.combined_new_stress_mw ?? 113.5)} detail="AI baseload + EV evening peak" icon={<Route />} tone="red" />
            <MetricCard label="Risk Level" value={result?.predicted_risk ?? "high"} detail="Predicted overload state" icon={<BatteryCharging />} tone="red" />
            <MetricCard label="Unmanaged Loading" value={result ? loading(result.unmanaged_max_loading ?? result.max_loading_after) : "1.58x"} detail="No staged mitigation" icon={<Route />} tone="red" />
            <MetricCard label="Staged Safe Plan" value={loading(result?.staged_safe_loading ?? 0.94)} detail="Smart EV + AI flexibility + storage" icon={<Route />} tone="green" />
          </div>
        </section>

        {loadingRun && <LoadingState label="Running EV scenario simulation" />}
        {error && <ErrorState message={error} />}

        {result && (
          <>
            <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
              <div className="panel h-80 rounded-lg p-4">
                <div className="mb-4 font-semibold text-white">24-Hour Forecast Chart</div>
                <ResponsiveContainer width="100%" height="82%">
                  <LineChart data={result.forecast}>
                    <XAxis dataKey="hour" stroke="#6f818b" tickLine={false} axisLine={false} />
                    <YAxis stroke="#6f818b" tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "#10151a", border: "1px solid #26313a", borderRadius: 8 }} />
                    <Line dataKey="baseline_load_mw" stroke="#20d3ee" strokeWidth={2} dot={false} />
                    <Line dataKey="total_load_mw" stroke="#f6b84b" strokeWidth={3} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="panel h-80 rounded-lg p-4">
                <div className="mb-4 font-semibold text-white">Connection Loading Comparison</div>
                <ResponsiveContainer width="100%" height="82%">
                  <BarChart data={comparison}>
                    <XAxis dataKey="name" stroke="#6f818b" tickLine={false} axisLine={false} />
                    <YAxis stroke="#6f818b" tickLine={false} axisLine={false} domain={[0, (dataMax: number) => Math.max(1.6, Math.ceil(dataMax * 1.1))]} />
                    <Tooltip contentStyle={{ background: "#10151a", border: "1px solid #26313a", borderRadius: 8 }} />
                    <Bar dataKey="loading" fill="#54f2a4" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="grid gap-4 xl:grid-cols-3">
              <article className="panel rounded-lg p-4">
                <div className="tiny-label mb-2">Overloaded Lines</div>
                <div className="flex flex-wrap gap-2">
                  {result.predicted_overloaded_lines.map((line) => <StatusBadge key={line} status="critical" label={line} />)}
                </div>
              </article>
              <MetricCard label="Transformer Risk" value={result.transformer_risk} detail="Estimated local margin impact" icon={<BatteryCharging />} tone="amber" />
              <MetricCard label="Frequency Impact" value={`${result.frequency_impact_hz} Hz`} detail="Estimated grid frequency movement" icon={<Zap />} tone="amber" />
            </section>

            <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
              <div className="panel rounded-lg p-4">
                <div className="mb-4 font-semibold text-white">Mitigation Recommendations</div>
                <div className="space-y-2">
                  {result.recommended_actions.map((action) => (
                    <div key={action} className="rounded-md border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-200">{action}</div>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    className="rounded-md border border-cyan/40 bg-cyan/10 px-3 py-2 text-xs font-semibold text-cyan"
                    onClick={() => setHandoffStatus(`Queued ${result.scenario} for GridGuardian N-1 Guardian validation.`)}
                    type="button"
                  >
                    Route to N-1 Guardian
                  </button>
                  <button
                    className="rounded-md border border-cyan/40 bg-cyan/10 px-3 py-2 text-xs font-semibold text-cyan"
                    onClick={() => setHandoffStatus(`Queued ${result.scenario} for GridGuardian GridFM fast screening.`)}
                    type="button"
                  >
                    Route to GridFM Guardian
                  </button>
                  <button
                    className="rounded-md border border-green/40 bg-green/10 px-3 py-2 text-xs font-semibold text-green"
                    onClick={() => setReportStatus("Operator report generated from the latest EV scenario and ready for morning planning review.")}
                    type="button"
                  >
                    Generate Operator Report
                  </button>
                </div>
                {handoffStatus && (
                  <div className="mt-3 rounded-md border border-cyan/30 bg-cyan/10 p-3 text-sm text-slate-200">
                    {handoffStatus}
                  </div>
                )}
                {reportStatus && (
                  <div className="mt-3 rounded-md border border-green/30 bg-green/10 p-3 text-sm text-slate-200">
                    {reportStatus}
                  </div>
                )}
              </div>
              <ExplanationCard title="Operator Report" text={result.operator_report} />
            </section>
          </>
        )}
      </div>
    </PageShell>
  );
}
