from fastapi import APIRouter

router = APIRouter(tags=["sources"])


@router.get("/sources")
def sources() -> dict:
    return {
        "product": "GridGuardian",
        "sources": [
            {
                "name": "E.ON Energy / AI Hackathon challenge brief",
                "type": "challenge_material",
                "used_for": "Problem framing, challenge A and B scope, demo narrative",
            },
            {
                "name": "GridGuardian-branded vendor modules",
                "type": "local_reference_modules",
                "used_for": "Adapter boundaries, simulation concepts, safety-layer structure",
            },
            {
                "name": "OpenAI Agents SDK guide",
                "type": "official_documentation",
                "used_for": "Agent orchestration, tool boundaries, guardrails, operator approval pattern",
            },
        ],
        "license_docs": "/docs/LICENSES.md",
        "credits_docs": "/docs/CREDITS.md",
    }

