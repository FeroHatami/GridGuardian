from fastapi import APIRouter

from engines.ev_scenario_engine import GridGuardianEVScenarioEngine
from models.schemas import EVSimulatorRunRequest

router = APIRouter(tags=["ev-simulator"])
engine = GridGuardianEVScenarioEngine()


@router.post("/ev-simulator/run")
def run_ev_scenario(payload: EVSimulatorRunRequest) -> dict:
    return engine.run(payload)


@router.get("/ev-simulator/scenarios")
def ev_scenarios() -> dict:
    return engine.scenarios()


@router.get("/ev-simulator/result/{result_id}")
def ev_result(result_id: str) -> dict:
    return engine.get_result(result_id)
