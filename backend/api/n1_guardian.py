from fastapi import APIRouter

from engines.n1_guardian.gridguardian_contingency_adapter import (
    GridGuardianContingencyAdapter,
)
from engines.n1_guardian.gridguardian_corrective_adapter import (
    GridGuardianCorrectiveAdapter,
)

router = APIRouter(tags=["n1-guardian"])
contingency_adapter = GridGuardianContingencyAdapter()
corrective_adapter = GridGuardianCorrectiveAdapter()


@router.get("/n1-guardian")
def n1_guardian() -> dict:
    report = contingency_adapter.get_n1_report()
    report["corrective_action"] = corrective_adapter.get_corrective_action()
    return report

