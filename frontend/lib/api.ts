import type {
  ArchitectureReport,
  BenchmarkReport,
  CommandCenterData,
  CopilotAnswer,
  DataImportRegistry,
  DataImportResult,
  EVSimulatorInput,
  EVSimulatorResult,
  GridFMReport,
  N1Report,
  NightShiftReport
} from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`GridGuardian API ${path} returned ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const GridGuardianApi = {
  health: () => fetchJson<{ status: string; service: string; version: string }>("/api/health"),
  commandCenter: () => fetchJson<CommandCenterData>("/api/command-center"),
  n1Guardian: () => fetchJson<N1Report>("/api/n1-guardian"),
  gridfmGuardian: () => fetchJson<GridFMReport>("/api/gridfm-guardian"),
  dataImports: () => fetchJson<DataImportRegistry>("/api/data/imports"),
  dataImportDetail: (importId: string) => fetchJson<DataImportResult | Record<string, unknown>>(`/api/data/imports/${importId}`),
  validateData: async (filename: string, content: string) => {
    const response = await fetch(`${API_URL}/api/data/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename, content })
    });
    if (!response.ok) throw new Error(`GridGuardian data validation returned ${response.status}`);
    return response.json();
  },
  importData: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const response = await fetch(`${API_URL}/api/data/import`, { method: "POST", body: form });
    if (!response.ok) throw new Error(`GridGuardian data import returned ${response.status}`);
    return response.json() as Promise<DataImportResult>;
  },
  startNightShift: async (import_id?: string) => {
    const response = await fetch(`${API_URL}/api/night-shift/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ import_id, step_minutes: 60 })
    });
    if (!response.ok) throw new Error(`GridGuardian Night Shift returned ${response.status}`);
    return response.json() as Promise<NightShiftReport>;
  },
  nightShiftStatus: () => fetchJson<Record<string, unknown>>("/api/night-shift/status"),
  nightShiftEvents: () => fetchJson<NightShiftReport["timeline"]>("/api/night-shift/events"),
  nightShiftReport: () => fetchJson<NightShiftReport>("/api/night-shift/report"),
  evScenarios: () => fetchJson<{ default_scenarios: EVSimulatorInput[]; imported_scenarios: DataImportRegistry["imports"]; latest_result: EVSimulatorResult }>("/api/ev-simulator/scenarios"),
  runEvScenario: async (payload: EVSimulatorInput) => {
    const response = await fetch(`${API_URL}/api/ev-simulator/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error(`GridGuardian EV Simulator returned ${response.status}`);
    return response.json() as Promise<EVSimulatorResult>;
  },
  evResult: (resultId: string) => fetchJson<EVSimulatorResult>(`/api/ev-simulator/result/${resultId}`),
  copilotExamples: () => fetchJson<string[]>("/api/copilot/examples"),
  askCopilot: async (question: string) => {
    const response = await fetch(`${API_URL}/api/copilot/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
    if (!response.ok) {
      throw new Error(`GridGuardian Copilot returned ${response.status}`);
    }
    return response.json() as Promise<CopilotAnswer>;
  },
  benchmarks: () => fetchJson<BenchmarkReport>("/api/benchmarks"),
  architecture: () => fetchJson<ArchitectureReport>("/api/architecture")
};
