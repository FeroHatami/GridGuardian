export type Status = "stable" | "watch" | "corrected" | "stressed" | "critical" | "warning" | string;

export interface RegionalAgent {
  name: string;
  region: string;
  status: Status;
  load_mw: number;
  generation_mw: number;
  risk_score: number;
  last_action: string;
}

export interface LineStatus {
  id: string;
  from: string;
  to: string;
  loading: number;
  status: Status;
}

export interface TimePoint {
  time: string;
  frequency?: number;
  risk?: number;
}

export interface CommandCenterData {
  grid_health_score: number;
  frequency_hz: number;
  frequency_status: string;
  total_generation_mw: number;
  total_load_mw: number;
  renewable_share_pct: number;
  ai_factory_baseload_mw?: number;
  ai_factory_expansion_mw?: number;
  flexible_ai_training_mw?: number;
  ev_peak_load_mw?: number;
  combined_new_stress_mw?: number;
  grid_failure_risk: string;
  active_agents: number;
  safety_corrections: number;
  reward_score: number;
  regional_agents: RegionalAgent[];
  line_status: LineStatus[];
  generation_mix: { name: string; value: number }[];
  frequency_history: TimePoint[];
  risk_history: TimePoint[];
  safety_events: { time: string; severity: string; message: string }[];
  explanation: string;
}

export interface N1Report {
  selected_outage: string;
  top_contingencies: { line: string; max_loading: number; risk: string; affected_area: string }[];
  worst_overloaded_line: string;
  before_loading: number;
  after_loading: number;
  risk_reduction_pct: number;
  recommended_action: string;
  solver_status: string;
  is_fully_safe: boolean;
  safety_status: string;
  stage_two_action?: string;
  stage_two_loading?: number;
  stage_two_risk_reduction_pct?: number;
  stage_two_solver_status?: string;
  stage_two_is_safe?: boolean;
  explanation: string;
  next_operator_action: string;
  corrective_action?: {
    action: string;
    before_loading: number;
    after_loading: number;
    risk_reduction_pct: number;
    safety_status: { status: string; improved: boolean; message: string };
  };
}

export interface GridFMReport {
  scenario_name: string;
  scenario_description: string;
  prediction_mode: string;
  predicted_risk_level: string;
  predicted_overloaded_lines: string[];
  predicted_max_loading: number;
  confidence: number;
  inference_time_ms: number;
  solver_validation: { status: string; engine: string; validated_max_loading: number };
  validated_max_loading: number;
  prediction_error_pct: number;
  recommendation: string;
  explanation: string;
  routed_to_n1_guardian: boolean;
  ev_fast_screening?: {
    selected_ev_scenario: string;
    predicted_overload_risk: string;
    predicted_overloaded_lines: string[];
    inference_time_ms: number;
    solver_validation_status: string;
    route_to_n1_guardian: boolean;
    label: string;
  };
}

export interface CopilotAnswer {
  answer: string;
  confidence: number;
  tools_used: string[];
  sources: string[];
  recommended_next_step: string;
}

export interface BenchmarkReport {
  compared_agents: {
    name: string;
    survival_time: number;
    overload_count: number;
    safety_corrections: number;
    frequency_deviation: number;
    reward: number;
    operator_interventions: number;
    case_result?: string;
  }[];
  metrics: string[];
  explanation: string;
}

export interface ArchitectureReport {
  modules: { name: string; status: string; description: string }[];
  case_context?: string;
  disclaimer?: string;
  challenge_a_workflow: string[];
  challenge_b_workflow: string[];
  combined_workflow: string[];
  data_flow: string[];
  current_status: string;
  roadmap: string[];
}

export interface DataImportItem {
  import_id: string;
  filename: string;
  schema: string;
  status: string;
  row_count: number;
  created_at: string;
}

export interface DataImportRegistry {
  imports: DataImportItem[];
}

export interface DataImportResult {
  import_id: string;
  validation: {
    status: string;
    schema: string;
    row_count: number;
    message: string;
    preview_rows: Record<string, string>[];
  };
  normalized: {
    import_id: string;
    filename: string;
    schema: string;
    scenario_name: string;
    usable_by: string[];
    preview_rows: Record<string, string>[];
    summary: string;
  };
}

export interface NightShiftReport {
  status: string;
  mode_label: string;
  shift_window: string;
  timeline: {
    time: string;
    agent: string;
    event: string;
    risk: string;
    risk_score: number;
    frequency_hz: number;
    action: string;
    result: string;
    operator_note: string;
  }[];
  frequency_history: TimePoint[];
  risk_history: TimePoint[];
  agent_decisions: { time: string; agent: string; decision: string; result: string }[];
  safety_interventions: { time: string; agent: string; intervention: string; risk: string }[];
  morning_report: string;
}

export interface EVSimulatorInput {
  zone: string;
  charger_count: number;
  charger_power_kw: number;
  utilization_pct: number;
  start_hour: number;
  end_hour: number;
  smart_charging_enabled: boolean;
  v2g_enabled: boolean;
}

export interface EVSimulatorResult {
  result_id: string;
  scenario: string;
  zone: string;
  inputs?: EVSimulatorInput;
  added_load_mw: number;
  ai_factory_baseload_mw?: number;
  ai_factory_expansion_mw?: number;
  flexible_ai_training_mw?: number;
  combined_new_stress_mw?: number;
  smart_shifted_load_mw?: number;
  v2g_support_mw?: number;
  peak_hour: string;
  peak_load_mw?: number;
  predicted_risk: string;
  predicted_overloaded_lines: string[];
  max_loading_before: number;
  unmanaged_max_loading?: number;
  smart_charging_max_loading?: number;
  max_loading_after: number;
  staged_safe_loading?: number;
  transformer_risk: string;
  frequency_impact_hz: number;
  forecast: { hour: string; baseline_load_mw: number; ev_load_mw: number; total_load_mw: number }[];
  recommended_actions: string[];
  operator_report: string;
}
