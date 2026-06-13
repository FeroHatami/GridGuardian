from engines.operator_copilot.explanation_engine import ExplanationEngine
from utils.json_loader import load_json
from utils.paths import EV_SCENARIOS_DIR, IMPORTS_DIR, NIGHT_SHIFT_DIR
from utils.storage import read_json


class GridGuardianCopilotEngine:
    """Deterministic copilot that answers from validated GridGuardian reports."""

    def __init__(self) -> None:
        self.explainer = ExplanationEngine()

    def answer_question(self, question: str) -> dict:
        normalized = question.lower().strip()
        n1 = load_json("n1_guardian_report.json")
        gridfm = load_json("gridfm_guardian_report.json")
        command = load_json("command_center_mock.json")
        benchmark = load_json("benchmark_report.json")
        ev_latest = read_json(EV_SCENARIOS_DIR / "latest_result.json", {})
        night_shift = read_json(NIGHT_SHIFT_DIR / "latest_report.json", {})
        imports = read_json(IMPORTS_DIR / "import_registry.json", {"imports": []})

        if ("approve" in normalized or "approval" in normalized) and (
            "isargrid" in normalized or "ai factory" in normalized or "connection" in normalized
        ):
            answer = (
                "GridGuardian recommends conditional approval. The AI Factory baseload plus EV evening peak "
                "creates 113.5 MW of new stress and overloads the corridor under N-1 conditions. "
                "The case becomes safe only after staged mitigation: corridor switching, smart EV charging, "
                "10 MW AI workload deferral, and local storage support. Operator should approve only with "
                "these constraints and continued Night Shift monitoring."
            )
            sources = ["command_center_mock", "ev_scenarios/latest_result", "n1_guardian_report", "night_shift/latest_report"]
            tools = ["GridGuardian Command Center", "GridGuardian EV Scenario Simulator", "GridGuardian N-1 Guardian", "GridGuardian Night Shift"]
            next_step = "Approve only as a constrained connection case with monitoring and transformer_T3 margin review."
            confidence = 0.96
        elif "combined" in normalized or ("ai factory" in normalized and "ev" in normalized and "load" in normalized):
            ai_load = ev_latest.get("ai_factory_baseload_mw", 42.0)
            ev_load = ev_latest.get("added_load_mw", 71.5)
            combined = ev_latest.get("combined_new_stress_mw", 113.5)
            answer = (
                f"The combined new stress is {combined:.1f} MW: {ai_load:.1f} MW of AI Factory baseload "
                f"plus {ev_load:.1f} MW from the Munich South EV evening peak."
            )
            sources = ["ev_scenarios/latest_result", "command_center_mock"]
            tools = ["GridGuardian EV Scenario Simulator", "GridGuardian Command Center"]
            next_step = "Use the staged safe plan before approving the connection."
            confidence = 0.95
        elif "line_17" in normalized or "line 17" in normalized:
            answer = (
                f"If line_17 fails during the AI Factory + EV evening peak, unmanaged loading reaches "
                f"{n1['before_loading']:.2f}x. Stage 1 switching and corridor rebalancing reduces it to "
                f"{n1['after_loading']:.2f}x. Stage 2 smart charging, 10 MW AI workload deferral, and local "
                f"storage support bring the case to {n1.get('stage_two_loading', 0.94):.2f}x, which is safe."
            )
            sources = ["n1_guardian_report"]
            tools = ["GridGuardian N-1 Guardian", "GridGuardian Physics Engine"]
            next_step = n1.get("next_operator_action", "Keep staged mitigation active before approval.")
            confidence = 0.96
        elif "flexible" in normalized or "make" in normalized and "safe" in normalized:
            answer = (
                "The case becomes safe through staged flexibility: switch line_9 and rebalance corridor loading, "
                "shift 30% EV charging after 23:00, defer 10 MW of flexible AI training workload, and activate "
                "local storage support. Together those actions reduce the validated loading to "
                f"{n1.get('stage_two_loading', 0.94):.2f}x."
            )
            sources = ["n1_guardian_report", "ev_scenarios/latest_result"]
            tools = ["GridGuardian N-1 Guardian", "GridGuardian EV Scenario Simulator", "GridGuardian Safety Layer"]
            next_step = "Treat the connection as conditional on those flexibility controls."
            confidence = 0.95
        elif (
            ("send" in normalized or "sent" in normalized or "route" in normalized)
            and ("n-1" in normalized or "n1" in normalized)
        ):
            answer = (
                f"Yes. The AI Factory + EV result predicts loading of {ev_latest.get('max_loading_after', 1.58):.2f}x; "
                "because it is above the safe threshold, GridGuardian should route it to N-1 Guardian for contingency validation."
            )
            sources = ["ev_scenarios/latest_result", "n1_guardian_report"]
            tools = ["GridGuardian EV Scenario Simulator", "GridGuardian N-1 Guardian"]
            next_step = "Use the EV Simulator Send to N-1 Guardian action in the demo flow."
            confidence = 0.91
        elif "10,000" in normalized or "10000" in normalized or "ev charger" in normalized or "ev scenario" in normalized:
            answer = (
                f"The latest EV scenario adds {ev_latest.get('added_load_mw', 71.5):.1f} MW in "
                f"{ev_latest.get('zone', 'Munich South')}. The AI Factory baseload adds "
                f"{ev_latest.get('ai_factory_baseload_mw', 42.0):.1f} MW, so combined new stress is "
                f"{ev_latest.get('combined_new_stress_mw', 113.5):.1f} MW. Peak loading moves from "
                f"{ev_latest.get('max_loading_before', 0.91):.2f} to "
                f"{ev_latest.get('max_loading_after', 1.58):.2f}, so GridGuardian marks the risk "
                f"as {ev_latest.get('predicted_risk', 'high')}."
            )
            sources = ["ev_scenarios/latest_result", "n1_guardian_report"]
            tools = ["GridGuardian EV Scenario Simulator", "GridGuardian N-1 Guardian"]
            next_step = "Send the combined AI Factory + EV scenario to GridGuardian N-1 Guardian before approval."
            confidence = 0.9
        elif "night shift" in normalized or "overnight" in normalized:
            answer = (
                night_shift.get("morning_report")
                or "Night Shift has not been started yet. Start autonomous simulation mode to generate an overnight report."
            )
            sources = ["night_shift/latest_report"]
            tools = ["GridGuardian Night Shift", "GridGuardian Safety Layer"]
            next_step = "Review the event timeline and safety interventions before morning handoff."
            confidence = 0.88 if night_shift.get("status") == "completed" else 0.72
        elif "imported" in normalized or "data" in normalized:
            latest = imports.get("imports", [{}])[0] if imports.get("imports") else {}
            if latest:
                answer = (
                    f"GridGuardian is using imported {latest.get('schema', 'scenario')} data from "
                    f"{latest.get('filename', 'the latest upload')}. It has "
                    f"{latest.get('row_count', 0)} rows and is available for simulation selection."
                )
            else:
                answer = "No imported dataset is registered yet. Use Data Import Center to upload CSV or JSON scenario data."
            sources = ["imports/import_registry"]
            tools = ["GridGuardian Data Import Center"]
            next_step = "Upload a supported load, generation, EV charger, or grid asset schema."
            confidence = 0.84
        elif "prevent" in normalized and "overload" in normalized:
            interventions = len(night_shift.get("safety_interventions", []))
            answer = (
                f"Night Shift recorded {interventions} safety interventions. The autonomous agents "
                "triggered N-1 scanning when risk increased and queued corrective recommendations before overload risk was trusted."
            )
            sources = ["night_shift/latest_report", "n1_guardian_report"]
            tools = ["GridGuardian Night Shift", "GridGuardian Safety Layer"]
            next_step = "Inspect the Night Shift event timeline and confirm the N-1 queue."
            confidence = 0.86
        elif "dangerous" in normalized or "contingency" in normalized:
            answer = (
                f"The most dangerous contingency is {n1['selected_outage']}. "
                f"It drives {n1['worst_overloaded_line']} to {n1['before_loading']:.2f} loading, "
                "which is above the safe operating threshold."
            )
            sources = ["n1_guardian_report"]
            tools = ["GridGuardian N-1 Guardian"]
            next_step = "Review the corrective action plan and prepare second-stage redispatch."
            confidence = 0.94
        elif "unstable" in normalized or "why" in normalized:
            answer = (
                "The grid is under stress because the Tucherpark AI Factory baseload overlaps with the "
                "Munich South EV evening peak while solar output is low after 19:00. Frequency is at "
                f"{command['frequency_hz']:.2f} Hz and the combined new stress is "
                f"{command.get('combined_new_stress_mw', 113.5):.1f} MW."
            )
            sources = ["command_center_mock", "n1_guardian_report"]
            tools = ["GridGuardian Command Center", "GridGuardian N-1 Guardian"]
            next_step = "Keep the safety layer active and test redispatch options before approving action."
            confidence = 0.9
        elif ("action" in normalized or "recommended" in normalized) and "safe" not in normalized:
            answer = (
                f"GridGuardian recommends: {n1['recommended_action']}. "
                f"This reduces loading from {n1['before_loading']:.2f} to "
                f"{n1['after_loading']:.2f}. The safe plan then adds smart EV charging, 10 MW AI workload "
                f"deferral, and local storage support to reach {n1.get('stage_two_loading', 0.94):.2f}."
            )
            sources = ["n1_guardian_report"]
            tools = ["GridGuardian Corrective Engine", "GridGuardian Physics Engine"]
            next_step = n1["next_operator_action"]
            confidence = 0.91
        elif "safe" in normalized:
            answer = (
                "Not after the first action alone. Risk is reduced, but the grid is not fully safe after stage 1. "
                f"The validated after-loading remains {n1['after_loading']:.2f}x. GridGuardian's stage-2 plan "
                f"uses smart EV charging, 10 MW AI workload deferral, and local storage support to bring the "
                f"corridor to {n1.get('stage_two_loading', 0.94):.2f}x before conditional approval."
            )
            sources = ["n1_guardian_report"]
            tools = ["GridGuardian Physics Engine", "GridGuardian N-1 Guardian"]
            next_step = n1.get("next_operator_action", "Run a second-stage corrective action study before accepting the operating state.")
            confidence = 0.96
        elif "foundation" in normalized or "predict" in normalized:
            answer = (
                f"The foundation engine predicted a {gridfm['predicted_risk_level']} risk scenario "
                f"with max loading {gridfm['predicted_max_loading']:.2f}. Solver validation found "
                f"{gridfm['validated_max_loading']:.2f}, a {gridfm['prediction_error_pct']:.1f}% error, "
                "so the case was routed to N-1 Guardian."
            )
            sources = ["gridfm_guardian_report"]
            tools = ["GridGuardian Foundation Engine", "GridGuardian Physics Engine"]
            next_step = gridfm["recommendation"]
            confidence = 0.87
        elif "agent" in normalized or "underperforming" in normalized:
            worst = max(command["regional_agents"], key=lambda item: item["risk_score"])
            answer = (
                f"{worst['name']} is the highest-risk regional agent right now. "
                f"It is marked {worst['status']} with a risk score of {worst['risk_score']}."
            )
            sources = ["command_center_mock", "benchmark_report"]
            tools = ["GridGuardian Command Center", "GridGuardian Agent Benchmark Lab"]
            next_step = "Inspect western-corridor line loading and compare the agent action against the benchmark baseline."
            confidence = 0.84
        elif "safety layer" in normalized:
            answer = (
                "The safety layer checks proposed actions before they are trusted. It blocks or corrects "
                "actions that violate operating limits, such as unsafe switching, ramp-rate excess, or "
                "requests that need additional validation."
            )
            sources = ["command_center_mock", "benchmark_report"]
            tools = ["GridGuardian Safety Layer", "GridGuardian Agent Benchmark Lab"]
            next_step = "Keep approval in Decision Support Mode until a validated action is below safe limits."
            confidence = 0.88
        else:
            answer = (
                f"GridGuardian is tracking the {command.get('active_case', 'Munich AI Factory Grid Stress Case')} "
                f"as a {command['grid_failure_risk']} connection case. "
                f"The foundation engine routed the scenario to N-1 Guardian, where {n1['selected_outage']} "
                "is the key contingency. Ask about the dangerous contingency, recommended action, or solver validation."
            )
            sources = ["command_center_mock", "n1_guardian_report", "gridfm_guardian_report"]
            tools = ["GridGuardian Command Center", "GridGuardian Operator Copilot"]
            next_step = "Ask: What action is recommended?"
            confidence = 0.76

        return {
            "answer": answer,
            "confidence": self.explainer.confidence(confidence),
            "tools_used": tools,
            "sources": sources,
            "recommended_next_step": next_step,
        }
