"use client";

import { useEffect, useState } from "react";
import { BrainCircuit, Clock3, Gauge, Route, ShieldCheck, Target } from "lucide-react";

import { ExplanationCard } from "@/components/cards/ExplanationCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { PredictionValidationChart } from "@/components/charts/PredictionValidationChart";
import { PageShell } from "@/components/layout/PageShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GridGuardianApi } from "@/lib/api";
import { loading, pct } from "@/lib/format";
import type { GridFMReport } from "@/lib/types";

export default function GridFMGuardianPage() {
  const [data, setData] = useState<GridFMReport | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    GridGuardianApi.gridfmGuardian()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load GridFM Guardian"));
  }, []);

  return (
    <PageShell
      eyebrow="GridGuardian GridFM Guardian"
      title="Foundation-model assisted screening, solver validated"
      description="The foundation engine accelerates screening. It does not replace solver validation for critical grid decisions."
    >
      {!data && !error && <LoadingState />}
      {error && <ErrorState message={error} />}
      {data && (
        <div className="grid-page">
          <section className="panel rounded-lg p-5">
            <div className="mb-2 flex items-center gap-2 text-cyan">
              <BrainCircuit size={20} />
              <span className="tiny-label">Scenario</span>
            </div>
            <h2 className="text-2xl font-bold text-white">{data.scenario_name}</h2>
            <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-300">{data.scenario_description}</p>
          </section>

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard label="Predicted Risk Level" value={data.predicted_risk_level} detail={data.prediction_mode} icon={<Target />} tone="red" />
            <MetricCard label="Predicted Max Loading" value={loading(data.predicted_max_loading)} detail={`Lines ${data.predicted_overloaded_lines.join(", ")}`} icon={<Gauge />} tone="amber" />
            <MetricCard label="Inference Time" value={`${data.inference_time_ms} ms`} detail="Fast what-if screening" icon={<Clock3 />} />
            <MetricCard label="Confidence" value={pct(data.confidence)} detail="Foundation screen confidence" icon={<ShieldCheck />} tone="green" />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
            <PredictionValidationChart predicted={data.predicted_max_loading} validated={data.validated_max_loading} />
            <div className="panel rounded-lg p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-white">Solver Validation</div>
                  <div className="tiny-label">Physics check for critical decisions</div>
                </div>
                <StatusBadge status={data.solver_validation.status} label={data.solver_validation.status.replaceAll("_", " ")} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                  <div className="tiny-label">Validated Max Loading</div>
                  <div className="mt-1 text-2xl font-bold text-white">{loading(data.validated_max_loading)}</div>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                  <div className="tiny-label">Prediction Error</div>
                  <div className="mt-1 text-2xl font-bold text-white">{data.prediction_error_pct}%</div>
                </div>
              </div>
              <div className="mt-4 rounded-md border border-cyan/30 bg-cyan/10 p-3 text-sm text-slate-200">
                {data.recommendation}
              </div>
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-[1fr_0.8fr]">
            <ExplanationCard text={data.explanation} />
            <article className="panel rounded-lg p-5">
              <div className="mb-3 flex items-center gap-2 text-white">
                <Route size={18} className="text-green" />
                <h3 className="font-semibold">Route-To-N-1 Status</h3>
              </div>
              <div className="text-3xl font-bold text-green">{data.routed_to_n1_guardian ? "Routed" : "Held"}</div>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                High-risk cases move from fast foundation screening into GridGuardian N-1 Guardian for corrective action planning and validation.
              </p>
            </article>
          </section>

          {data.ev_fast_screening && (
            <section className="panel rounded-lg p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <div className="tiny-label">EV What-If Fast Screening</div>
                  <h2 className="mt-1 text-xl font-bold text-white">{data.ev_fast_screening.selected_ev_scenario}</h2>
                </div>
                <StatusBadge status={data.ev_fast_screening.predicted_overload_risk} />
              </div>
              <p className="mb-4 text-sm leading-6 text-slate-300">{data.ev_fast_screening.label}</p>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                  <div className="tiny-label">Predicted Risk</div>
                  <div className="mt-1 text-lg font-bold text-white">{data.ev_fast_screening.predicted_overload_risk}</div>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                  <div className="tiny-label">Overloaded Lines</div>
                  <div className="mt-1 text-sm text-slate-200">{data.ev_fast_screening.predicted_overloaded_lines.join(", ")}</div>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                  <div className="tiny-label">Inference Time</div>
                  <div className="mt-1 text-lg font-bold text-white">{data.ev_fast_screening.inference_time_ms} ms</div>
                </div>
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
                  <div className="tiny-label">Solver Validation</div>
                  <div className="mt-1 text-sm text-slate-200">{data.ev_fast_screening.solver_validation_status.replaceAll("_", " ")}</div>
                </div>
                <div className="rounded-md border border-cyan/30 bg-cyan/10 p-3">
                  <div className="tiny-label">Route To N-1</div>
                  <div className="mt-1 text-lg font-bold text-cyan">{data.ev_fast_screening.route_to_n1_guardian ? "Ready" : "Watch"}</div>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </PageShell>
  );
}
