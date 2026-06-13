from fastapi import APIRouter

from engines.gridfm_guardian.gridguardian_foundation_adapter import (
    GridGuardianFoundationAdapter,
)

router = APIRouter(tags=["gridfm-guardian"])
adapter = GridGuardianFoundationAdapter()


@router.get("/gridfm-guardian")
def gridfm_guardian() -> dict:
    return adapter.get_gridfm_report()

