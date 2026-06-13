class ExplanationEngine:
    """Small helper for operator-facing phrasing."""

    @staticmethod
    def confidence(value: float) -> float:
        return max(0.0, min(1.0, round(value, 2)))

