from fastapi import APIRouter

from engines.benchmark_lab.gridguardian_benchmark_adapter import (
    GridGuardianBenchmarkAdapter,
)

router = APIRouter(tags=["agent-benchmark-lab"])
adapter = GridGuardianBenchmarkAdapter()


@router.get("/benchmarks")
def benchmarks() -> dict:
    return adapter.get_benchmark_report()

