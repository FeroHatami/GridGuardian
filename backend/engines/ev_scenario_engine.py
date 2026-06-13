import hashlib
from typing import Any

from models.schemas import EVSimulatorRunRequest
from utils.paths import EV_SCENARIOS_DIR, IMPORTS_DIR
from utils.storage import ensure_dir, read_json, utc_now, write_json


LATEST_RESULT_PATH = EV_SCENARIOS_DIR / "latest_result.json"
REGISTRY_PATH = IMPORTS_DIR / "import_registry.json"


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
                    "name": "10,000 chargers in South Zone",
                    "zone": "South Zone",
                    "charger_count": 10000,
                    "charger_power_kw": 11,
                    "utilization_pct": 65,
                    "start_hour": 18,
                    "end_hour": 22,
                },
                {
                    "name": "Fleet depot overnight ramp",
                    "zone": "Industrial Load Zone",
                    "charger_count": 1800,
                    "charger_power_kw": 22,
                    "utilization_pct": 72,
                    "start_hour": 21,
                    "end_hour": 5,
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
        added_load_mw = payload.charger_count * payload.charger_power_kw * payload.utilization_pct / 1000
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
                    "ev_load_mw": round(ev_add, 1),
                    "total_load_mw": round(point["baseline_load_mw"] + ev_add, 1),
                }
            )

        peak = max(ev_curve, key=lambda item: item["total_load_mw"])
        max_loading_before = 0.91
        pressure = added_load_mw / 165.0
        mitigation = 0.0
        if payload.smart_charging_enabled:
            mitigation += 0.16
        if payload.v2g_enabled:
            mitigation += 0.09
        max_loading_after = round(max_loading_before + pressure - mitigation, 2)
        predicted_risk = "critical" if max_loading_after >= 1.45 else "high" if max_loading_after >= 1.15 else "watch"
        result_id = self._result_id(payload, added_load_mw)
        result = {
            "result_id": result_id,
            "scenario": f"{payload.charger_count:,} chargers in {payload.zone}",
            "zone": payload.zone,
            "inputs": payload.model_dump(),
            "added_load_mw": round(added_load_mw, 1),
            "smart_shifted_load_mw": round(added_load_mw - shifted_load_mw, 1)
            if payload.smart_charging_enabled
            else 0.0,
            "v2g_support_mw": round(v2g_support_mw, 1),
            "peak_hour": peak["hour"],
            "peak_load_mw": peak["total_load_mw"],
            "predicted_risk": predicted_risk,
            "predicted_overloaded_lines": ["Line 17", "Line 10"]
            if max_loading_after > 1.0
            else ["Line 17"],
            "max_loading_before": max_loading_before,
            "max_loading_after": max_loading_after,
            "transformer_risk": "elevated" if max_loading_after > 1.0 else "watch",
            "frequency_impact_hz": round(-0.04 - added_load_mw / 1400, 3),
            "forecast": ev_curve,
            "recommended_actions": self._recommendations(payload, max_loading_after),
            "send_to_n1_payload": {
                "selected_outage": "Line 17",
                "reason": "EV charging pushes corridor loading above threshold",
            },
            "operator_report": (
                f"{payload.zone} adds {added_load_mw:.1f} MW of charging demand. "
                f"Peak loading moves from {max_loading_before:.2f} to {max_loading_after:.2f}. "
                "Run GridGuardian N-1 Guardian before approval."
            ),
            "created_at": utc_now(),
        }
        write_json(EV_SCENARIOS_DIR / f"{result_id}.json", result)
        write_json(LATEST_RESULT_PATH, result)
        return result

    def _baseline_curve(self) -> list[dict[str, Any]]:
        loads = [3120, 3010, 2920, 2850, 2810, 2890, 3120, 3480, 3920, 4210, 4380, 4460,
                 4520, 4580, 4630, 4710, 4860, 5020, 5140, 5200, 5110, 4860, 4520, 3920]
        return [{"hour": f"{hour:02d}:00", "baseline_load_mw": loads[hour]} for hour in range(24)]

    def _hour_in_window(self, hour: int, start: int, end: int) -> bool:
        if start <= end:
            return start <= hour <= end
        return hour >= start or hour <= end

    def _recommendations(self, payload: EVSimulatorRunRequest, max_loading_after: float) -> list[str]:
        recommendations = []
        if not payload.smart_charging_enabled:
            recommendations.append("Shift 30% charging to after 23:00")
        else:
            recommendations.append("Keep smart charging active through the evening peak")
        if not payload.v2g_enabled:
            recommendations.append("Activate local battery support")
        else:
            recommendations.append("Maintain V2G discharge during the 18:00-21:00 peak")
        if max_loading_after > 1.0:
            recommendations.append("Run N-1 Guardian before approval")
        recommendations.append("Generate operator report for morning planning review")
        return recommendations

    def _result_id(self, payload: EVSimulatorRunRequest, added_load_mw: float) -> str:
        digest = hashlib.sha1(f"{payload.model_dump()}:{added_load_mw}".encode("utf-8")).hexdigest()[:10]
        return f"ev_{digest}"
