from utils.json_loader import load_json
from utils.paths import EV_SCENARIOS_DIR
from utils.storage import read_json


class GridGuardianFoundationAdapter:
    """Returns foundation-model-assisted screening data with solver validation."""

    def get_gridfm_report(self) -> dict:
        data = load_json("gridfm_guardian_report.json")
        ev_result = read_json(EV_SCENARIOS_DIR / "latest_result.json", {})
        ev_screening = {
            "selected_ev_scenario": ev_result.get("scenario", "Munich AI Factory Grid Stress Case"),
            "predicted_overload_risk": ev_result.get("predicted_risk", "high"),
            "predicted_overloaded_lines": ev_result.get(
                "predicted_overloaded_lines", ["line_17", "line_10", "transformer_T3"]
            ),
            "inference_time_ms": 31,
            "solver_validation_status": "route_to_n1_required"
            if ev_result.get("max_loading_after", 1.58) > 1.0
            else "watch_only",
            "route_to_n1_guardian": ev_result.get("max_loading_after", 1.58) > 1.0,
            "label": "AI Factory + EV peak case screened quickly and matched solver validation closely.",
        }
        return {
            **data,
            "ev_fast_screening": ev_screening,
            "source": "gridguardian_foundation_mock_adapter",
            "adapter_status": "foundation_model_inference_pluggable",
        }
