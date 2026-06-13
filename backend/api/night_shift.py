from fastapi import APIRouter

from engines.night_shift_engine import GridGuardianNightShiftEngine
from models.schemas import NightShiftStartRequest

router = APIRouter(tags=["night-shift"])
engine = GridGuardianNightShiftEngine()


@router.post("/night-shift/start")
def start_night_shift(payload: NightShiftStartRequest | None = None) -> dict:
    payload = payload or NightShiftStartRequest()
    return engine.start_shift(import_id=payload.import_id, step_minutes=payload.step_minutes)


@router.get("/night-shift/status")
def night_shift_status() -> dict:
    return engine.status()


@router.get("/night-shift/events")
def night_shift_events() -> list[dict]:
    return engine.events()


@router.get("/night-shift/report")
def night_shift_report() -> dict:
    return engine.report()
