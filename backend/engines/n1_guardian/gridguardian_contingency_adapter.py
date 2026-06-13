from utils.json_loader import load_json


class GridGuardianContingencyAdapter:
    """Returns a normalized N-1 contingency report."""

    def get_n1_report(self) -> dict:
        data = load_json("n1_guardian_report.json")
        return {
            **data,
            "source": "gridguardian_n1_mock_adapter",
            "adapter_status": "real_contingency_scan_pluggable",
        }

