from fastapi import APIRouter

from engines.operator_copilot.gridguardian_copilot_engine import (
    GridGuardianCopilotEngine,
)
from models.schemas import CopilotQuestion
from utils.json_loader import load_json

router = APIRouter(tags=["operator-copilot"])
engine = GridGuardianCopilotEngine()


@router.get("/copilot/examples")
def copilot_examples() -> list[str]:
    return load_json("copilot_examples.json")["questions"]


@router.post("/copilot/ask")
def ask_copilot(payload: CopilotQuestion) -> dict:
    return engine.answer_question(payload.question)

