from typing import Any

from utils.paths import NIGHT_SHIFT_DIR
from utils.storage import ensure_dir, read_json, utc_now, write_json


LATEST_REPORT_PATH = NIGHT_SHIFT_DIR / "latest_report.json"


class GridGuardianNightShiftEngine:
    def __init__(self) -> None:
        ensure_dir(NIGHT_SHIFT_DIR)

    def start_shift(self, import_id: str | None = None, step_minutes: int = 60) -> dict[str, Any]:
        hours = ["22:00", "23:00", "00:00", "01:00", "02:00", "03:00", "04:00", "05:00", "06:00"]
        base_risks = [42, 54, 66, 61, 49, 43, 38, 45, 52]
        frequencies = [50.0, 49.96, 49.91, 49.93, 49.98, 50.01, 50.02, 49.97, 49.95]
        agents = [
            "North Zone Agent",
            "South Zone Agent",
            "West Zone Agent",
            "Renewable Balancing Agent",
            "Industrial Load Agent",
            "GridGuardian Safety Layer",
        ]

        timeline = []
        decisions = []
        interventions = []
        for idx, time in enumerate(hours):
            risk_value = base_risks[idx]
            risk = "elevated" if risk_value >= 60 else "watch" if risk_value >= 45 else "stable"
            agent = agents[idx % len(agents)]
            if time == "23:00":
                event = "EV load ramp detected"
                action = "Triggered N-1 Guardian scan"
                result = "Line 17 risk increased"
                operator_note = "Monitor transformer margin and prepare redispatch."
            elif risk == "elevated":
                event = "Line loading risk increased"
                action = "Prepared corrective recommendation"
                result = "Redispatch option queued"
                operator_note = "Keep Decision Support Mode active."
            else:
                event = "Autonomous supervision step completed"
                action = "Balanced local reserve and monitored frequency"
                result = "No operator approval required"
                operator_note = "Continue monitoring overnight trend."

            item = {
                "time": time,
                "agent": agent,
                "event": event,
                "risk": risk,
                "risk_score": risk_value,
                "frequency_hz": frequencies[idx],
                "action": action,
                "result": result,
                "operator_note": operator_note,
            }
            timeline.append(item)
            decisions.append({"time": time, "agent": agent, "decision": action, "result": result})
            if risk == "elevated" or "Safety" in agent:
                interventions.append(
                    {
                        "time": time,
                        "agent": agent,
                        "intervention": "Safety correction applied before recommendation was trusted.",
                        "risk": risk,
                    }
                )

        report = {
            "status": "completed",
            "mode_label": "Autonomous simulation mode for overnight grid supervision.",
            "shift_window": "22:00-06:00",
            "started_at": utc_now(),
            "completed_at": utc_now(),
            "import_id": import_id,
            "step_minutes": step_minutes,
            "timeline": timeline,
            "frequency_history": [{"time": item["time"], "frequency": item["frequency_hz"]} for item in timeline],
            "risk_history": [{"time": item["time"], "risk": item["risk_score"]} for item in timeline],
            "agent_decisions": decisions,
            "safety_interventions": interventions,
            "morning_report": (
                "Night Shift completed the 22:00-06:00 simulation. Autonomous agents detected "
                "the EV load ramp, triggered an N-1 scan when risk increased, applied safety "
                "corrections, and left a morning handoff recommending transformer-margin review "
                "and redispatch preparation before approving higher EV charging load."
            ),
        }
        write_json(LATEST_REPORT_PATH, report)
        return report

    def report(self) -> dict[str, Any]:
        return read_json(
            LATEST_REPORT_PATH,
            {
                "status": "idle",
                "mode_label": "Autonomous simulation mode for overnight grid supervision.",
                "timeline": [],
                "frequency_history": [],
                "risk_history": [],
                "agent_decisions": [],
                "safety_interventions": [],
                "morning_report": "Night Shift has not been started yet.",
            },
        )

    def status(self) -> dict[str, Any]:
        report = self.report()
        return {
            "status": report.get("status", "idle"),
            "shift_window": report.get("shift_window", "22:00-06:00"),
            "mode_label": report.get(
                "mode_label", "Autonomous simulation mode for overnight grid supervision."
            ),
            "event_count": len(report.get("timeline", [])),
            "safety_interventions": len(report.get("safety_interventions", [])),
            "latest_risk": report.get("timeline", [{}])[-1].get("risk", "idle")
            if report.get("timeline")
            else "idle",
        }

    def events(self) -> list[dict[str, Any]]:
        return self.report().get("timeline", [])
