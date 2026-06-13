from utils.json_loader import load_json


class GridGuardianBenchmarkAdapter:
    """Returns agent benchmark comparison data."""

    def get_benchmark_report(self) -> dict:
        data = load_json("benchmark_report.json")
        return {
            **data,
            "source": "gridguardian_benchmark_mock_adapter",
            "adapter_status": "baseline_comparison_ready",
        }

