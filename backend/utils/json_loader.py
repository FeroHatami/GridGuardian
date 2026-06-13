import json
from functools import lru_cache
from typing import Any

from utils.paths import DATA_DIR


@lru_cache(maxsize=32)
def load_json(filename: str) -> dict[str, Any]:
    path = DATA_DIR / filename
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)

