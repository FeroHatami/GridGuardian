"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CircuitBoard, Database, GitMerge, ShieldCheck } from "lucide-react";

import { ModuleCard } from "@/components/cards/ModuleCard";
import { PageShell } from "@/components/layout/PageShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { productPrinciples } from "@/lib/constants";
import { GridGuardianApi } from "@/lib/api";
import type { ArchitectureReport } from "@/lib/types";

function FlowList({ title, items }: { title: string; items: string[] }) {
  return (
    <article className="panel rounded-lg p-5">
      <h3 className="mb-4 font-semibold text-white">{title}</h3>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={item} className="flex items-start gap-3">
            <div className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-cyan/30 bg-cyan/10 text-xs font-bold text-cyan">
              {index + 1}
            </div>
            <p className="text-sm leading-6 text-slate-300">{item}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

export default function ArchitecturePage() {
  const [data, setData] = useState<ArchitectureReport | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    GridGuardianApi.architecture()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load architecture"));
  }, []);

  return (
    <PageShell
      eyebrow="GridGuardian Architecture"
      title="Fast screening, physics validation, human explanation"
      description="GridGuardian combines foundation-model assisted screening with N-1 contingency analysis, corrective planning, validation, and operator-facing explanations."
    >
      {!data && !error && <LoadingState />}
      {error && <ErrorState message={error} />}
      {data && (
        <div className="grid-page">
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {productPrinciples.map((principle, index) => (
              <article key={principle} className="panel rounded-lg p-4">
                <div className="mb-4 text-cyan">{[<CircuitBoard key="a" />, <ShieldCheck key="b" />, <GitMerge key="c" />, <Database key="d" />][index]}</div>
                <p className="text-sm font-semibold leading-6 text-white">{principle}</p>
              </article>
            ))}
          </section>

          {data.case_context && (
            <section className="panel rounded-lg p-5">
              <h3 className="font-semibold text-white">Demo Case Boundary</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">{data.case_context}</p>
              {data.disclaimer && <p className="mt-2 text-xs leading-5 text-slate-400">{data.disclaimer}</p>}
            </section>
          )}

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.modules.map((module, index) => (
              <ModuleCard
                key={module.name}
                name={module.name}
                status={module.status}
                description={module.description}
                icon={index % 2 === 0 ? <CircuitBoard /> : <ShieldCheck />}
              />
            ))}
          </section>

          <section className="grid gap-4 xl:grid-cols-3">
            <FlowList title="Challenge A Workflow" items={data.challenge_a_workflow} />
            <FlowList title="Challenge B Workflow" items={data.challenge_b_workflow} />
            <FlowList title="Combined Workflow" items={data.combined_workflow} />
          </section>

          <section className="panel rounded-lg p-5">
            <h3 className="mb-4 font-semibold text-white">Data Flow</h3>
            <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
              {data.data_flow.map((item, index) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-200">
                    {item}
                  </div>
                  {index < data.data_flow.length - 1 && <ArrowRight className="hidden text-slate-500 md:block" size={18} />}
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
            <article className="panel rounded-lg p-5">
              <h3 className="font-semibold text-white">Current MVP Status</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">{data.current_status}</p>
            </article>
            <FlowList title="Future Roadmap" items={data.roadmap} />
          </section>

          <section className="rounded-lg border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
            Credits and licenses are documented in <span className="text-cyan">docs/CREDITS.md</span> and <span className="text-cyan">docs/LICENSES.md</span>.
          </section>
        </div>
      )}
    </PageShell>
  );
}
