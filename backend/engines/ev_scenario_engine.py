import hashlib
from typing import Any

from models.schemas import EVSimulatorRunRequest
from utils.paths import EV_SCENARIOS_DIR, IMPORTS_DIR
from utils.storage import ensure_dir, read_json, utc_now, write_json


LATEST_RESULT_PATH = EV_SCENARIOS_DIR / "latest_result.json"
REGISTRY_PATH = IMPORTS_DIR / "import_registry.json"
AI_FACTORY_BASELOAD_MW = 42.0
AI_FACTORY_EXPANSION_MW = 65.0
FLEXIBLE_AI_TRAINING_MW = 10.0
STAGED_SAFE_LOADING = 0.94


class GridGuardianEVScenarioEngine:
    def __init__(self) -> None:
        ensure_dir(EV_SCENARIOS_DIR)

    def scenarios(self) -> dict[str, Any]:
        registry = read_json(REGISTRY_PATH, {"imports": []})
        imported_ev = [
            item
            for item in registry.get("imports", [])
            if item.get("schema") == "ev_charger_scenario" and item.get("status") == "valid"
        ]
        return {
            "default_scenarios": [
                {
                    "name": "Munich AI Factory Grid Stress Case",
                    "zone": "Munich South",
                    "charger_count": 10000,
                    "charger_power_kw": 11,
                    "utilization_pct": 65,
                    "start_hour": 18,
                    "end_hour": 23,
                    "smart_charging_enabled": False,
                    "v2g_enabled": False,
                },
                {
                    "name": "Munich AI Factory smart mitigation case",
                    "zone": "Munich South",
                    "charger_count": 10000,
                    "charger_power_kw": 11,
                    "utilization_pct": 65,
                    "start_hour": 18,
                    "end_hour": 23,
                    "smart_charging_enabled": True,
                    "v2g_enabled": False,
                },
            ],
            "imported_scenarios": imported_ev,
            "latest_result": self.latest_result(),
        }

    def latest_result(self) -> dict[str, Any]:
        return read_json(LATEST_RESULT_PATH, {})

    def get_result(self, result_id: str) -> dict[str, Any]:
        result_path = EV_SCENARIOS_DIR / f"{result_id}.json"
        if result_path.exists():
            return read_json(result_path, {})
        latest = self.latest_result()
        if latest.get("result_id") == result_id:
            return latest
        return {"result_id": result_id, "status": "not_found"}

    def run(self, payload: EVSimulatorRunRequest) -> dict[str, Any]:
        added_load_mw = payload.charger_count * payload.charger_power_kw * (payload.utilization_pct / 100) / 1000
        combined_new_stress_mw = AI_FACTORY_BASELOAD_MW + added_load_mw
        baseline_curve = self._baseline_curve()
        ev_curve = []
        shifted_load_mw = added_load_mw
        v2g_support_mw = 0.0
        if payload.smart_charging_enabled:
            shifted_load_mw *= 0.68
        if payload.v2g_enabled:
            v2g_support_mw = min(added_load_mw * 0.18, 45.0)

        for point in baseline_curve:
            hour = int(point["hour"].split(":")[0])
            in_window = self._hour_in_window(hour, payload.start_hour, payload.end_hour)
            ev_add = shifted_load_mw if in_window else 0.0
            if payload.smart_charging_enabled and hour >= 23:
                ev_add += added_load_mw * 0.18
            if payload.v2g_enabled and 18 <= hour <= 21:
                ev_add = max(0.0, ev_add - v2g_support_mw)
            ev_curve.append(
                {
                    "hour": point["hour"],
                    "baseline_load_mw": round(point["baseline_load_mw"], 1),
                    "ai_factory_load_mw": AI_FACTORY_BASELOAD_MW,
                    "ev_load_mw": round(ev_add, 1),
                    "total_load_mw": round(point["baseline_load_mw"] + ev_add, 1),
                }
            )

        peak = max(ev_curve, key=lambda item: item["total_load_mw"])
        max_loading_before = 0.92
        unmanaged_max_loading = 1.58
        smart_charging_max_loading = 1.24
        if payload.smart_charging_enabled:
            max_loading_after = smart_charging_max_loading
        else:
            max_loading_after = unmanaged_max_loading
        if payload.v2g_enabled:
            max_loading_after = round(max(1.12, max_loading_after - 0.06), 2)
        predicted_risk = "high" if max_loading_after >= 1.15 else "watch"
        result_id = self._result_id(payload, added_load_mw)
        result = {
            "result_id": result_id,
            "scenario": "Munich AI Factory Grid Stress Case",
            "customer": "IsarGrid Operations GmbH",
            "location": "Munich Tucherpark / Munich South grid corridor",
            "zone": payload.zone,
            "inputs": payload.model_dump(),
            "ai_factory_baseload_mw": AI_FACTORY_BASELOAD_MW,
            "ai_factory_expansion_mw": AI_FACTORY_EXPANSION_MW,
            "flexible_ai_training_mw": FLEXIBLE_AI_TRAINING_MW,
            "added_load_mw": round(added_load_mw, 1),
            "combined_new_stress_mw": round(combined_new_stress_mw, 1),
            "smart_shifted_load_mw": round(added_load_mw - shifted_load_mw, 1)
            if payload.smart_charging_enabled
            else 0.0,
            "v2g_support_mw": round(v2g_support_mw, 1),
            "peak_hour": peak["hour"],
            "peak_load_mw": peak["total_load_mw"],
            "predicted_risk": predicted_risk,
            "predicted_overloaded_lines": ["line_17", "line_10", "transformer_T3"],
            "max_loading_before": max_loading_before,
            "unmanaged_max_loading": unmanaged_max_loading,
            "smart_charging_max_loading": smart_charging_max_loading,
            "max_loading_after": max_loading_after,
            "staged_safe_loading": STAGED_SAFE_LOADING,
            "transformer_risk": "high margin risk",
            "frequency_impact_hz": -0.08,
            "forecast": ev_curve,
            "recommended_actions": self._recommendations(payload, max_loading_after),
            "send_to_n1_payload": {
                "selected_outage": "line_17",
                "reason": "AI Factory baseload plus EV evening peak overloads the Tucherpark / Munich South corridor.",
            },
            "operator_report": (
                "The fictional IsarGrid AI Factory case adds 42.0 MW of Tucherpark baseload "
                f"and {added_load_mw:.1f} MW of EV peak load, creating {combined_new_stress_mw:.1f} MW "
                f"of new stress. Unmanaged loading reaches {unmanaged_max_loading:.2f}x, smart charging "
                f"reduces it to {smart_charging_max_loading:.2f}x, and the staged safe plan reaches "
                f"{STAGED_SAFE_LOADING:.2f}x before conditional approval."
            ),
            "created_at": utc_now(),
        }
        write_json(EV_SCENARIOS_DIR / f"{result_id}.json", result)
        write_json(LATEST_RESULT_PATH, result)
        return result

    def _baseline_curve(self) -> list[dict[str, Any]]:
        loads = [3162, 3052, 2962, 2892, 2852, 2932, 3162, 3522, 3962, 4252, 4422, 4502,
                 4562, 4622, 4672, 4752, 4902, 5062, 5182, 5242, 5152, 4902, 4562, 3962]
        return [{"hour": f"{hour:02d}:00", "baseline_load_mw": loads[hour]} for hour in range(24)]

    def _hour_in_window(self, hour: int, start: int, end: int) -> bool:
        if start <= end:
            return start <= hour <= end
        return hour >= start or hour <= end

    def _recommendations(self, payload: EVSimulatorRunRequest, max_loading_after: float) -> list[str]:
        return [
            "Shift 30% EV charging after 23:00",
            "Defer 10 MW flexible AI training load",
            "Activate local storage",
            "Route to GridFM Guardian",
            "Route to N-1 Guardian",
        ]

    def _result_id(self, payload: EVSimulatorRunRequest, added_load_mw: float) -> str:
        is_munich_case = (
            payload.zone == "Munich South"
            and payload.charger_count == 10000
            and payload.charger_power_kw == 11
            and payload.utilization_pct == 65
            and payload.start_hour == 18
            and payload.end_hour == 23
            and round(added_load_mw, 1) == 71.5
        )
        if is_munich_case and payload.smart_charging_enabled and not payload.v2g_enabled:
            return "ev_munich_ai_factory_smart_mitigation"
        if is_munich_case and not payload.smart_charging_enabled and not payload.v2g_enabled:
            return "ev_munich_ai_factory_case"
        digest = hashlib.sha1(f"{payload.model_dump()}:{added_load_mw}".encode("utf-8")).hexdigest()[:10]
        return f"ev_{digest}"
