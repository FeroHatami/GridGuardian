class GridGuardianPhysicsAdapter:
    """Classifies loading before and after a corrective action."""

    def validate_loading(self, before: float, after: float) -> dict:
        improved = after < before
        if after <= 1.0:
            status = "safe"
            message = "Loading is below the safe threshold after the action."
        elif improved:
            status = "warning"
            message = (
                "Risk reduced, but grid is not fully safe. Further redispatch "
                "or curtailment is required."
            )
        else:
            status = "critical"
            message = "The action does not reduce the unsafe loading."

        return {
            "status": status,
            "improved": improved,
            "before_loading": before,
            "after_loading": after,
            "message": message,
        }

