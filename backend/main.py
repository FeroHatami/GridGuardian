from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.architecture import router as architecture_router
from api.benchmarks import router as benchmarks_router
from api.command_center import router as command_center_router
from api.data_import import router as data_import_router
from api.ev_simulator import router as ev_simulator_router
from api.gridfm_guardian import router as gridfm_guardian_router
from api.health import router as health_router
from api.n1_guardian import router as n1_guardian_router
from api.night_shift import router as night_shift_router
from api.operator_copilot import router as operator_copilot_router
from api.sources import router as sources_router


app = FastAPI(
    title="GridGuardian Backend",
    description="Backend API for the GridGuardian E.ON Energy / AI Hackathon control room.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api")
app.include_router(command_center_router, prefix="/api")
app.include_router(n1_guardian_router, prefix="/api")
app.include_router(gridfm_guardian_router, prefix="/api")
app.include_router(ev_simulator_router, prefix="/api")
app.include_router(night_shift_router, prefix="/api")
app.include_router(data_import_router, prefix="/api")
app.include_router(operator_copilot_router, prefix="/api")
app.include_router(benchmarks_router, prefix="/api")
app.include_router(architecture_router, prefix="/api")
app.include_router(sources_router, prefix="/api")


@app.get("/")
def root() -> dict[str, str]:
    return {
        "service": "GridGuardian Backend",
        "status": "ok",
        "docs": "/docs",
    }
