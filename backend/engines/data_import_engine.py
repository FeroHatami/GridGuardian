import csv
import hashlib
import json
from io import StringIO
from pathlib import Path
from typing import Any

from fastapi import UploadFile

from utils.paths import IMPORTS_DIR
from utils.storage import ensure_dir, read_json, utc_now, write_json


REGISTRY_PATH = IMPORTS_DIR / "import_registry.json"

SUPPORTED_SCHEMAS = {
    "ai_factory_load_profile": ["timestamp", "site", "load_mw", "flexible_mw"],
    "load_profile": ["timestamp", "zone", "load_mw"],
    "generation_profile": ["timestamp", "source", "generation_mw"],
    "ev_charger_scenario": [
        "zone",
        "charger_count",
        "charger_power_kw",
        "utilization_pct",
        "start_hour",
        "end_hour",
    ],
    "grid_asset_profile": ["asset_id", "type", "zone", "capacity_mw", "status"],
}


class GridGuardianDataImportEngine:
    def __init__(self) -> None:
        ensure_dir(IMPORTS_DIR)
        if not REGISTRY_PATH.exists():
            write_json(REGISTRY_PATH, {"imports": []})

    def registry(self) -> dict[str, Any]:
        return read_json(REGISTRY_PATH, {"imports": []})

    def list_imports(self) -> dict[str, Any]:
        return self.registry()

    def get_import(self, import_id: str) -> dict[str, Any]:
        for item in self.registry().get("imports", []):
            if item["import_id"] == import_id:
                normalized_path = IMPORTS_DIR / f"{import_id}_normalized.json"
                return {
                    **item,
                    "normalized": read_json(normalized_path, {}),
                }
        return {
            "import_id": import_id,
            "status": "not_found",
            "message": "No GridGuardian import exists with that id.",
        }

    async def import_upload(self, file: UploadFile) -> dict[str, Any]:
        raw = await file.read()
        content = raw.decode("utf-8-sig")
        validation = self.validate_content(file.filename or "uploaded_file", content)
        import_id = self._make_import_id(file.filename or "uploaded_file", content)
        safe_name = Path(file.filename or "uploaded_file").name
        saved_path = IMPORTS_DIR / f"{import_id}_{safe_name}"
        saved_path.write_bytes(raw)

        normalized = self._normalize(import_id, safe_name, validation)
        normalized_path = IMPORTS_DIR / f"{import_id}_normalized.json"
        write_json(normalized_path, normalized)

        registry = self.registry()
        registry["imports"] = [
            item for item in registry.get("imports", []) if item["import_id"] != import_id
        ]
        registry["imports"].insert(
            0,
            {
                "import_id": import_id,
                "filename": safe_name,
                "schema": validation["schema"],
                "status": validation["status"],
                "row_count": validation["row_count"],
                "created_at": utc_now(),
                "saved_path": str(saved_path.relative_to(IMPORTS_DIR.parent)),
                "normalized_path": str(normalized_path.relative_to(IMPORTS_DIR.parent)),
            },
        )
        write_json(REGISTRY_PATH, registry)
        return {
            "import_id": import_id,
            "validation": validation,
            "normalized": normalized,
        }

    def validate_content(self, filename: str, content: str) -> dict[str, Any]:
        suffix = Path(filename).suffix.lower()
        if suffix == ".json":
            return self._validate_json(content)
        return self._validate_csv(content)

    def _validate_json(self, content: str) -> dict[str, Any]:
        try:
            payload = json.loads(content)
        except json.JSONDecodeError as exc:
            return self._invalid(f"JSON parse error: {exc}")
        rows = payload if isinstance(payload, list) else payload.get("rows", [])
        if not isinstance(rows, list):
            return self._invalid("JSON must be a list or an object with a rows list.")
        headers = list(rows[0].keys()) if rows and isinstance(rows[0], dict) else []
        return self._match_schema(headers, rows)

    def _validate_csv(self, content: str) -> dict[str, Any]:
        reader = csv.DictReader(StringIO(content))
        headers = reader.fieldnames or []
        rows = list(reader)
        return self._match_schema(headers, rows)

    def _match_schema(self, headers: list[str], rows: list[dict[str, Any]]) -> dict[str, Any]:
        normalized_headers = [header.strip() for header in headers]
        for schema, required in SUPPORTED_SCHEMAS.items():
            missing = [field for field in required if field not in normalized_headers]
            if not missing:
                return {
                    "status": "valid",
                    "schema": schema,
                    "required_fields": required,
                    "missing_fields": [],
                    "row_count": len(rows),
                    "preview_rows": rows[:5],
                    "message": f"Validated as GridGuardian {schema.replace('_', ' ')}.",
                }
        return self._invalid(
            "Unsupported schema. Upload one of the accepted GridGuardian schemas.",
            headers=normalized_headers,
            row_count=len(rows),
        )

    def _normalize(self, import_id: str, filename: str, validation: dict[str, Any]) -> dict[str, Any]:
        schema = validation["schema"]
        preview = validation.get("preview_rows", [])
        return {
            "import_id": import_id,
            "filename": filename,
            "schema": schema,
            "scenario_name": f"Imported {schema.replace('_', ' ')}",
            "usable_by": self._usable_by(schema),
            "preview_rows": preview,
            "created_at": utc_now(),
            "summary": self._summary(schema, validation),
        }

    def _usable_by(self, schema: str) -> list[str]:
        if schema == "ev_charger_scenario":
            return ["Night Shift", "EV Scenario Simulator", "GridGuardian N-1 Guardian"]
        if schema == "ai_factory_load_profile":
            return ["Night Shift", "GridGuardian Command Center", "GridGuardian GridFM Guardian", "GridGuardian N-1 Guardian"]
        if schema in {"load_profile", "generation_profile", "grid_asset_profile"}:
            return ["Night Shift", "GridGuardian Command Center", "GridGuardian GridFM Guardian"]
        return ["GridGuardian"]

    def _summary(self, schema: str, validation: dict[str, Any]) -> str:
        return (
            f"{validation['row_count']} rows normalized as {schema.replace('_', ' ')} "
            "and registered for simulation selection."
        )

    def _invalid(self, message: str, headers: list[str] | None = None, row_count: int = 0) -> dict[str, Any]:
        return {
            "status": "invalid",
            "schema": "unknown",
            "required_fields": [],
            "missing_fields": [],
            "headers": headers or [],
            "row_count": row_count,
            "preview_rows": [],
            "message": message,
        }

    def _make_import_id(self, filename: str, content: str) -> str:
        digest = hashlib.sha1(f"{filename}:{content}".encode("utf-8")).hexdigest()[:10]
        return f"import_{digest}"
