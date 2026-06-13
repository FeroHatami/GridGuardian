from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[1]
PROJECT_DIR = BACKEND_DIR.parent
DATA_DIR = PROJECT_DIR / "data"
DOCS_DIR = PROJECT_DIR / "docs"
IMPORTS_DIR = DATA_DIR / "imports"
NIGHT_SHIFT_DIR = DATA_DIR / "night_shift"
EV_SCENARIOS_DIR = DATA_DIR / "ev_scenarios"
