from typing import Any

from utils.paths import NIGHT_SHIFT_DIR
from utils.storage import ensure_dir, read_json, utc_now, write_json


LATEST_REPORT_PATH = NIGHT_SHIFT_DIR / "latest_report.json"


class GridGuardianNightShiftEngine:
    def __init__(self) -> None:
        ensure_dir(NIGHT_SHIFT_DIR)

    def start_shift(self, import_id: str | None = None, step_minutes: int = 60) -> dict[str, Any]:
        timeline = [
            {
                "time": "22:00",
                "agent": "GridGuardian Night Shift",
                "event": "Night Shift starts with AI Factory + EV case loaded",
                "risk": "high",
                "risk_score": 78,
                "frequency_hz": 49.92,
                "action": "Loaded Munich AI Factory Grid Stress Case for autonomous supervision",
                "result": "High-risk connection case under validation",
                "operator_note": "Keep Decision Support Mode active for the overnight test window.",
            },
            {
                "time": "22:15",
                "agent": "EV Charging Agent",
                "event": "EV Charging Agent detects tail-load above forecast",
                "risk": "high",
                "risk_score": 81,
                "frequency_hz": 49.91,
                "action": "Flagged EV charging tail after the 18:00-23:00 rollout window",
                "result": "line_17 and transformer_T3 remain above watch threshold",
                "operator_note": "Prepare smart-charging constraint before conditional approval.",
            },
            {
                "time": "22:30",
                "agent": "AI Factory Load Agent",
                "event": "AI Factory Load Agent identifies 10 MW flexible training workload",
                "risk": "high",
                "risk_score": 79,
                "frequency_hz": 49.92,
                "action": "Marked 10 MW AI training load as deferrable",
                "result": "Flexible load available for staged mitigation",
                "operator_note": "AI workload flexibility is required for the safe plan.",
            },
            {
                "time": "23:00",
                "agent": "GridGuardian Safety Layer",
                "event": "Safety layer triggers N-1 check for line_17",
                "risk": "high",
                "risk_score": 83,
                "frequency_hz": 49.9,
                "action": "Routed line_17 outage during AI Factory + EV evening peak to N-1 Guardian",
                "result": "Unmanaged contingency reaches 1.86x loading",
                "operator_note": "Do not approve the connection without staged mitigation.",
            },
            {
                "time": "23:15",
                "agent": "EV Charging Agent",
                "event": "30% EV charging shifted after 23:00",
                "risk": "elevated",
                "risk_score": 63,
                "frequency_hz": 49.95,
                "action": "Applied smart-charging shift to the Munich South rollout",
                "result": "Corridor loading reduced toward the 1.24x smart-charging case",
                "operator_note": "Keep transformer_T3 margin review open.",
            },
            {
                "time": "00:30",
                "agent": "Storage Coordination Agent",
                "event": "Storage Coordination Agent stabilizes frequency",
                "risk": "elevated",
                "risk_score": 55,
                "frequency_hz": 49.99,
                "action": "Activated local storage support for the Tucherpark / Munich South corridor",
                "result": "Frequency returned near the 50 Hz target",
                "operator_note": "Storage support remains part of the conditional approval package.",
            },
            {
                "time": "02:00",
                "agent": "AI Factory Load Agent",
                "event": "AI workload deferral reduces corridor stress",
                "risk": "watch",
                "risk_score": 42,
                "frequency_hz": 50.01,
                "action": "Deferred 10 MW flexible AI training workload",
                "result": "Staged safe plan reaches 0.94x loading",
                "operator_note": "Connection is acceptable only while flexibility constraints remain active.",
            },
            {
                "time": "05:30",
                "agent": "GridGuardian Night Shift",
                "event": "Morning report generated",
                "risk": "watch",
                "risk_score": 39,
                "frequency_hz": 50.0,
                "action": "Prepared morning handoff for operator review",
                "result": "Risk reduced from high to watch",
                "operator_note": "Approve only with smart charging, AI workload flexibility, and transformer_T3 margin review.",
            },
        ]

        decisions = [
            {"time": item["time"], "agent": item["agent"], "decision": item["action"], "result": item["result"]}
            for item in timeline
        ]
        interventions = [
            {
                "time": item["time"],
                "agent": item["agent"],
                "intervention": item["action"],
                "risk": item["risk"],
            }
            for item in timeline
            if item["risk"] in {"high", "elevated"} or "Safety" in item["agent"]
        ]

        report = {
            "status": "completed",
            "mode_label": "Autonomous supervision for the fictional Munich AI Factory + EV connection test.",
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
                "Grid risk reduced from high to watch. Conditional connection remains acceptable "
                "only with smart charging, AI workload flexibility, and transformer_T3 margin review."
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
