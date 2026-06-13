from fastapi import APIRouter, File, UploadFile

from engines.data_import_engine import GridGuardianDataImportEngine
from models.schemas import DataValidationRequest

router = APIRouter(tags=["data-import"])
engine = GridGuardianDataImportEngine()


@router.post("/data/import")
async def import_data(file: UploadFile = File(...)) -> dict:
    return await engine.import_upload(file)


@router.get("/data/imports")
def imports() -> dict:
    return engine.list_imports()


@router.get("/data/imports/{import_id}")
def import_detail(import_id: str) -> dict:
    return engine.get_import(import_id)


@router.post("/data/validate")
def validate_data(payload: DataValidationRequest) -> dict:
    return engine.validate_content(payload.filename, payload.content)
