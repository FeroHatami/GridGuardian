from typing import Literal

from pydantic import BaseModel, Field


class CopilotQuestion(BaseModel):
    question: str = Field(..., min_length=1, max_length=500)


class DataValidationRequest(BaseModel):
    filename: str = Field(..., min_length=1)
    content: str = Field(..., min_length=1)


class NightShiftStartRequest(BaseModel):
    import_id: str | None = None
    step_minutes: int = Field(60, ge=15, le=60)


class EVSimulatorRunRequest(BaseModel):
    zone: str = Field("Munich South", min_length=1)
    charger_count: int = Field(10000, ge=1, le=500000)
    charger_power_kw: float = Field(11.0, ge=1.0, le=500.0)
    utilization_pct: float = Field(65.0, ge=0.0, le=100.0)
    start_hour: int = Field(18, ge=0, le=23)
    end_hour: int = Field(23, ge=0, le=23)
    smart_charging_enabled: bool = False
    v2g_enabled: bool = False


class CopilotAnswer(BaseModel):
    answer: str
    confidence: float = Field(..., ge=0.0, le=1.0)
    tools_used: list[str]
    sources: list[str]
    recommended_next_step: str


class LoadingValidation(BaseModel):
    status: Literal["safe", "warning", "critical"]
    improved: bool
    before_loading: float
    after_loading: float
    message: str
