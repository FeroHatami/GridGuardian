from fastapi import APIRouter

from utils.json_loader import load_json

router = APIRouter(tags=["architecture"])


@router.get("/architecture")
def architecture() -> dict:
    return load_json("architecture_sources.json")

