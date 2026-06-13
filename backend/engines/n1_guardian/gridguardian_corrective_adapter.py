from engines.physics.gridguardian_physics_adapter import GridGuardianPhysicsAdapter
from utils.json_loader import load_json


class GridGuardianCorrectiveAdapter:
    """Summarizes the recommended corrective action and validation state."""

    def __init__(self) -> None:
        self.physics = GridGuardianPhysicsAdapter()

    def get_corrective_action(self) -> dict:
        report = load_json("n1_guardian_report.json")
        validation = self.physics.validate_loading(
            report["before_loading"],
            report["after_loading"],
        )
        return {
            "action": report["recommended_action"],
            "before_loading": report["before_loading"],
            "after_loading": report["after_loading"],
            "risk_reduction_pct": report["risk_reduction_pct"],
            "safety_status": validation,
        }

