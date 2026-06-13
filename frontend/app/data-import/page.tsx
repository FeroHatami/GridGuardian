"use client";

import { useEffect, useState } from "react";
import { Database, FileCheck2, Upload } from "lucide-react";

import { ExplanationCard } from "@/components/cards/ExplanationCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { PageShell } from "@/components/layout/PageShell";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GridGuardianApi } from "@/lib/api";
import type { DataImportItem, DataImportRegistry, DataImportResult } from "@/lib/types";

const sampleFiles = [
  {
    name: "munich_ai_factory_load_profile.csv",
    preview: `timestamp,site,load_mw,flexible_mw
2026-06-13 18:00,Tucherpark AI Factory,42,10
2026-06-13 19:00,Tucherpark AI Factory,44,11
2026-06-13 20:00,Tucherpark AI Factory,46,12`
  },
  {
    name: "munich_ev_rollout_profile.csv",
    preview: `zone,charger_count,charger_power_kw,utilization_pct,start_hour,end_hour
Munich South,10000,11,65,18,23`
  },
  {
    name: "munich_generation_profile.csv",
    preview: `timestamp,source,generation_mw
2026-06-13 19:00,Solar,110
2026-06-13 19:00,Wind,642`
  },
  {
    name: "munich_grid_assets.csv",
    preview: `asset_id,type,zone,capacity_mw,status
transformer_T3,transformer,Tucherpark Corridor,85,high_margin_risk
feeder_S4,feeder,Munich South,42,watch`
  }
];

const schemas = [
  "timestamp,site,load_mw,flexible_mw",
  "timestamp,zone,load_mw",
  "timestamp,source,generation_mw",
  "zone,charger_count,charger_power_kw,utilization_pct,start_hour,end_hour",
  "asset_id,type,zone,capacity_mw,status"
];

export default function DataImportPage() {
  const [registry, setRegistry] = useState<DataImportRegistry>({ imports: [] });
  const [result, setResult] = useState<DataImportResult | null>(null);
  const [selected, setSelected] = useState<DataImportItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [simulationMessage, setSimulationMessage] = useState("");

  function refresh() {
    GridGuardianApi.dataImports()
      .then(setRegistry)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load imports"));
  }

  useEffect(refresh, []);

  async function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const imported = await GridGuardianApi.importData(file);
      setResult(imported);
      setSimulationMessage(`${imported.normalized.filename} is normalized and ready for simulation workflows.`);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageShell
      eyebrow="GridGuardian Data Import Center"
      title="Bring operator data into simulation-ready scenarios"
      description="Upload or inspect the fictional Munich AI Factory and EV rollout planning files, then register normalized scenarios for Night Shift, GridFM, EV Simulator, and N-1 workflows."
    >
      <div className="grid-page">
        <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <article className="panel rounded-lg p-5">
            <div className="mb-4 flex items-center gap-2 text-white">
              <Upload className="text-cyan" size={20} />
              <h2 className="font-semibold">Upload Scenario File</h2>
            </div>
            <label className="block rounded-lg border border-dashed border-cyan/40 bg-cyan/10 p-6 text-center text-sm text-slate-200">
              <input accept=".csv,.json" className="hidden" onChange={onFileChange} type="file" />
              Choose CSV or JSON for GridGuardian validation
            </label>
            <p className="mt-4 text-sm leading-6 text-slate-400">
              Built-in Munich case sample files:
            </p>
            <div className="mt-3 grid gap-3">
              {sampleFiles.map((file) => (
                <div key={file.name} className="rounded-md border border-white/10 bg-black/30 p-3">
                  <div className="mb-2 text-xs font-semibold text-cyan">{file.name}</div>
                  <pre className="overflow-x-auto text-xs text-slate-300">{file.preview}</pre>
                </div>
              ))}
            </div>
          </article>

          <article className="panel rounded-lg p-5">
            <div className="mb-4 flex items-center gap-2 text-white">
              <FileCheck2 className="text-green" size={20} />
              <h2 className="font-semibold">Accepted Schemas</h2>
            </div>
            <div className="space-y-2">
              {schemas.map((schema) => (
                <div key={schema} className="rounded-md border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-200">
                  {schema}
                </div>
              ))}
            </div>
          </article>
        </section>

        {loading && <LoadingState label="Validating and normalizing import" />}
        {error && <ErrorState message={error} />}

        {result && (
          <section className="grid gap-4 lg:grid-cols-3">
            <MetricCard label="Validation Result" value={result.validation.status} detail={result.validation.message} icon={<FileCheck2 />} tone={result.validation.status === "valid" ? "green" : "red"} />
            <MetricCard label="Detected Schema" value={result.validation.schema} detail={`${result.validation.row_count} rows`} icon={<Database />} />
            <MetricCard label="Simulation Use" value={result.normalized.usable_by.length} detail={result.normalized.usable_by.join(", ")} icon={<Upload />} tone="green" />
          </section>
        )}

        <section className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="panel rounded-lg p-4">
            <div className="mb-4 font-semibold text-white">Imported File List</div>
            <div className="space-y-3">
              {registry.imports.length === 0 && <p className="text-sm text-slate-400">No imports yet. Upload a file to register a scenario.</p>}
              {registry.imports.map((item) => (
                <button
                  key={item.import_id}
                  className="w-full rounded-md border border-white/10 bg-white/[0.03] p-3 text-left transition hover:border-cyan/40"
                  onClick={() => {
                    setSelected(item);
                    setSimulationMessage(`${item.filename} selected for GridGuardian simulation workflows.`);
                  }}
                  type="button"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-semibold text-white">{item.filename}</div>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{item.schema} · {item.row_count} rows</div>
                </button>
              ))}
            </div>
          </div>

          <div className="panel rounded-lg p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="font-semibold text-white">Normalized Preview</div>
                <div className="tiny-label">Latest upload or selected import</div>
              </div>
              <button
                className="rounded-md border border-green/40 bg-green/10 px-3 py-2 text-xs font-semibold text-green transition disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!result && !selected}
                onClick={() => {
                  const activeName = result?.normalized.filename ?? selected?.filename;
                  setSimulationMessage(
                    activeName
                      ? `${activeName} is active for Night Shift, GridFM screening, and simulation workflows.`
                      : "Upload or select an import before using it in simulation."
                  );
                }}
                type="button"
              >
                Use in Simulation
              </button>
            </div>
            <pre className="max-h-[340px] overflow-auto rounded-md border border-white/10 bg-black/40 p-3 text-xs text-slate-300">
              {JSON.stringify(result?.normalized ?? selected ?? { message: "Upload or select an import to preview normalized data." }, null, 2)}
            </pre>
            {simulationMessage && (
              <div className="mt-3 rounded-md border border-green/30 bg-green/10 p-3 text-sm text-slate-200">
                {simulationMessage}
              </div>
            )}
          </div>
        </section>

        <ExplanationCard text="Data Import Center creates normalized scenario JSON in GridGuardian storage. Imported load, generation, EV charger, and asset profiles become available to simulation workflows without changing the existing MVP pages." />
      </div>
    </PageShell>
  );
}
